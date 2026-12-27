import { setupCopy } from "./copy";

const form = document.querySelector("#utility-form");
const status = document.querySelector("#utility-status");
const output = document.querySelector("#utility-output");
const copy = document.querySelector("#utility-copy");
const visual = document.querySelector("#utility-visual");
const qrResult = document.querySelector("#qr-result");
const qrImage = document.querySelector("#qr-image");
const qrDownload = document.querySelector("#qr-download");
let controller;
let requestId = 0;

if (copy && output) setupCopy(copy, () => output.value, status);

function clearResult() {
	if (output) output.value = "";
	if (copy) copy.disabled = true;
	if (visual) {
		visual.hidden = true;
		visual.replaceChildren();
	}
	if (qrResult) qrResult.hidden = true;
	if (qrImage) qrImage.removeAttribute("src");
	if (qrDownload) qrDownload.removeAttribute("href");
}

function invalidate() {
	requestId++;
	controller?.abort();
	clearResult();
	status.textContent = "";
}

form.addEventListener("input", invalidate);
form.addEventListener("change", invalidate);

function testRegex(values, signal) {
	if (values.pattern.length > 1000 || values.input.length > 50000) throw new Error("Pattern must be at most 1,000 characters and text at most 50,000 characters.");
	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL("./regex-worker.js", import.meta.url), { type: "module" });
		const timeout = setTimeout(() => finish(() => reject(new Error("Expression took too long. Try a simpler pattern."))), 1000);
		const abort = () => finish(() => reject(new Error("Cancelled.")));
		const finish = (callback) => {
			clearTimeout(timeout);
			worker.terminate();
			signal.removeEventListener("abort", abort);
			callback();
		};
		signal.addEventListener("abort", abort, { once: true });
		worker.onmessage = ({ data }) => finish(() => data.error ? reject(new Error(data.error)) : resolve(data));
		worker.onerror = () => finish(() => reject(new Error("The regex worker could not run.")));
		worker.postMessage(values);
	});
}

function renderRegex(input, matches) {
	const heading = document.createElement("h2");
	heading.textContent = "Highlighted matches";
	const preview = document.createElement("pre");
	preview.className = "regex-preview";
	let position = 0;
	for (const match of matches) {
		preview.append(document.createTextNode(input.slice(position, match.index)));
		const mark = document.createElement("mark");
		mark.textContent = match.value || "∅";
		if (!match.value) mark.title = "Empty match";
		preview.append(mark);
		position = match.index + match.value.length;
	}
	preview.append(document.createTextNode(input.slice(position)));
	visual.append(heading, preview);
	visual.hidden = false;
}

function renderDiff(rows) {
	const heading = document.createElement("h2");
	heading.textContent = "Side-by-side comparison";
	const grid = document.createElement("div");
	grid.className = "diff-grid";
	for (const title of ["Original", "Changed"]) {
		const header = document.createElement("strong");
		header.textContent = title;
		grid.append(header);
	}
	for (const row of rows) {
		for (const [value, kind] of [[row.left, row.leftKind], [row.right, row.rightKind]]) {
			const cell = document.createElement("pre");
			cell.className = `diff-cell ${kind}`;
			cell.textContent = value || " ";
			grid.append(cell);
		}
	}
	visual.append(heading, grid);
	visual.hidden = false;
}

async function runUtility(slug, values, signal) {
	switch (slug) {
		case "timestamp-converter":
		case "base64-converter":
		case "url-converter":
		case "text-diff": {
			const tools = await import("../utils/developer-tools.js");
			if (slug === "timestamp-converter") return { text: tools.convertTimestamp(values.input, values.mode, values.zone) };
			if (slug === "base64-converter") return { text: tools.convertBase64(values.input, values.mode) };
			if (slug === "url-converter") return { text: tools.convertUrl(values.input, values.mode) };
			const rows = tools.compareText(values.before, values.after);
			const text = rows.map((row) => row.leftKind || row.rightKind
				? [row.leftKind ? `- ${row.left}` : "", row.rightKind ? `+ ${row.right}` : ""].filter(Boolean).join("\n")
				: `  ${row.left}`).join("\n");
			const newlineNote = values.before !== values.after && values.before.endsWith("\n") !== values.after.endsWith("\n") ? "\nNote: final newline differs." : "";
			return { text: `${text}${newlineNote}` || "No differences.", rows };
		}
		case "regex-tester": {
			const result = await testRegex(values, signal);
			return { text: `${result.matches.length} match(es)${result.truncated ? " (limit reached)" : ""}.\n${result.matches.map((match, index) => `${index + 1}. Index ${match.index}: ${JSON.stringify(match.value)}`).join("\n")}`, matches: result.matches };
		}
		case "json-yaml-converter":
		case "case-converter":
		case "text-counter":
		case "csv-json-converter":
		case "slug-generator": {
			const tools = await import("../utils/text-data-tools.js");
			if (slug === "json-yaml-converter") return { text: tools.convertJsonYaml(values.input, values.mode) };
			if (slug === "case-converter") return { text: tools.convertCase(values.input, values.mode) };
			if (slug === "text-counter") return { text: tools.countText(values.input) };
			if (slug === "csv-json-converter") return { text: tools.convertCsvJson(values.input, values.mode) };
			return { text: tools.makeSlug(values.input) };
		}
		case "color-converter":
		case "contrast-checker":
		case "css-unit-converter": {
			const tools = await import("../utils/frontend-tools.js");
			if (slug === "color-converter") return { text: tools.convertColor(values.input) };
			if (slug === "contrast-checker") return { text: tools.checkContrast(values.foreground, values.background) };
			return { text: tools.convertCssUnits(values.input, values.unit, values.root, values.element) };
		}
		case "qr-code-generator": {
			const { default: QRCode } = await import("qrcode");
			return { image: await QRCode.toDataURL(values.input, { errorCorrectionLevel: "M", width: 512, margin: 4 }) };
		}
		default: throw new Error("Unknown tool.");
	}
}

form.addEventListener("submit", async (event) => {
	event.preventDefault();
	controller?.abort();
	controller = new AbortController();
	const current = ++requestId;
	clearResult();
	status.textContent = "Working…";
	const values = Object.fromEntries(new FormData(form).entries());
	try {
		const result = await runUtility(form.dataset.utility, values, controller.signal);
		if (current !== requestId) return;
		if (result.image) {
			qrImage.src = result.image;
			qrDownload.href = result.image;
			qrResult.hidden = false;
		} else {
			output.value = result.text;
			copy.disabled = !result.text;
			if (result.rows) renderDiff(result.rows);
			if (result.matches) renderRegex(values.input, result.matches);
		}
		status.textContent = "Done.";
	} catch (error) {
		if (current !== requestId) return;
		status.textContent = `Could not complete the request: ${error instanceof Error ? error.message : String(error)}`;
	}
});
