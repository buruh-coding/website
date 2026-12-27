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
let previewUrl;

if (copy && output) setupCopy(copy, () => output.value, status);

function clearResult() {
	if (previewUrl) {
		URL.revokeObjectURL(previewUrl);
		previewUrl = undefined;
	}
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
	return runWorker(new Worker(new URL("./regex-worker.js", import.meta.url), { type: "module" }), values, signal, 1000, "Expression took too long. Try a simpler pattern.");
}

function runWorker(worker, values, signal, duration, timeoutMessage) {
	return new Promise((resolve, reject) => {
		const timeout = setTimeout(() => finish(() => reject(new Error(timeoutMessage))), duration);
		const abort = () => finish(() => reject(new Error("Cancelled.")));
		const finish = (callback) => {
			clearTimeout(timeout);
			worker.terminate();
			signal.removeEventListener("abort", abort);
			callback();
		};
		signal.addEventListener("abort", abort, { once: true });
		worker.onmessage = ({ data }) => finish(() => data.error ? reject(new Error(data.error)) : resolve(data));
		worker.onerror = () => finish(() => reject(new Error("The tool worker could not run.")));
		worker.postMessage(values);
	});
}

function renderPreview(preview) {
	const heading = document.createElement("h2");
	heading.textContent = "Preview";
	visual.append(heading);
	if (preview.type === "markdown") {
		const content = document.createElement("div");
		content.className = "markdown-preview";
		content.innerHTML = preview.value;
		visual.append(content);
	} else if (preview.type === "svg") {
		previewUrl = URL.createObjectURL(new Blob([preview.value], { type: "image/svg+xml" }));
		const image = document.createElement("img");
		image.className = "svg-preview";
		image.alt = "Sanitized SVG preview";
		image.src = previewUrl;
		visual.append(image);
	} else if (preview.type === "gradient") {
		const sample = document.createElement("div");
		sample.className = "gradient-preview";
		sample.style.backgroundImage = preview.value;
		visual.append(sample);
	} else if (preview.type === "shadow") {
		const stage = document.createElement("div");
		stage.className = "shadow-stage";
		const sample = document.createElement("div");
		sample.className = "shadow-preview";
		sample.style.boxShadow = preview.value;
		stage.append(sample);
		visual.append(stage);
	}
	visual.hidden = false;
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
			const canvas = document.createElement("canvas");
			await QRCode.toCanvas(canvas, values.input, { errorCorrectionLevel: "H", width: 512, margin: 4 });
			const logo = new Image();
			logo.src = "/favicon.svg";
			try {
				await logo.decode();
			} catch {
				throw new Error("The Buruh Coding logo could not be loaded.");
			}
			const context = canvas.getContext("2d");
			if (!context) throw new Error("Could not create the QR code image.");
			const logoSize = 64;
			const padding = 6;
			const position = (canvas.width - logoSize) / 2;
			context.fillStyle = "#fff";
			context.fillRect(position - padding, position - padding, logoSize + padding * 2, logoSize + padding * 2);
			context.drawImage(logo, position, position, logoSize, logoSize);
			return { image: canvas.toDataURL("image/png") };
		}
		case "jsonpath-explorer":
		case "json-schema-validator": {
			return runWorker(new Worker(new URL("./query-worker.js", import.meta.url), { type: "module" }), { ...values, slug }, signal, 3000, "Query took too long. Try a simpler input.");
		}
		case "http-status-lookup":
		case "html-entity-converter":
		case "lorem-ipsum-generator":
		case "mime-type-lookup":
		case "list-sorter":
		case "time-zone-planner": {
			const tools = await import("../utils/reference-tools.js");
			if (slug === "http-status-lookup") return { text: tools.lookupHttpStatus(values.input) };
			if (slug === "html-entity-converter") return { text: tools.convertHtmlEntities(values.input, values.mode) };
			if (slug === "lorem-ipsum-generator") return { text: tools.generateLorem(values.mode, values.count) };
			if (slug === "mime-type-lookup") return { text: tools.lookupMime(values.input) };
			if (slug === "list-sorter") return { text: tools.sortList(values.input, values) };
			return { text: tools.planTimeZones(values.input, values.zones) };
		}
		case "css-gradient-generator":
		case "box-shadow-generator": {
			const tools = await import("../utils/visual-tools.js");
			if (slug === "css-gradient-generator") {
				const value = tools.makeGradient(values.start, values.end, values.angle);
				return { text: `background: ${value};`, preview: { type: "gradient", value } };
			}
			const value = tools.makeShadow(values.x, values.y, values.blur, values.spread, values.color, values.inset);
			return { text: `box-shadow: ${value};`, preview: { type: "shadow", value } };
		}
		case "markdown-preview":
		case "svg-previewer": {
			const tools = await import("./previews.js");
			const value = slug === "markdown-preview" ? tools.markdownHtml(values.input) : tools.sanitizedSvg(values.input);
			return { text: value, preview: { type: slug === "markdown-preview" ? "markdown" : "svg", value } };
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
			if (result.preview) renderPreview(result.preview);
		}
		status.textContent = "Done.";
	} catch (error) {
		if (current !== requestId) return;
		status.textContent = `Could not complete the request: ${error instanceof Error ? error.message : String(error)}`;
	}
});
