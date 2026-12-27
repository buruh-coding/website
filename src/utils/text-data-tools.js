import Papa from "papaparse";
import { isMap, isScalar, isSeq, parseDocument, stringify } from "yaml";

function assertJsonValue(value, seen = new Set()) {
	if (typeof value === "number" && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
		throw new Error("Non-finite numbers and unsafe integers cannot be converted without losing data.");
	}
	if (value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number") return;
	if (typeof value !== "object") throw new Error("Only JSON-compatible values are supported.");
	if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) {
		throw new Error("Only JSON-compatible objects are supported.");
	}
	if (seen.has(value)) throw new Error("Cyclic values cannot be converted to JSON.");
	seen.add(value);
	for (const item of Object.values(value)) assertJsonValue(item, seen);
	seen.delete(value);
}

function parseYaml(input) {
	const document = parseDocument(input, { uniqueKeys: true });
	if (document.errors.length) throw new Error(document.errors[0].message);
	if (document.warnings.length) throw new Error(document.warnings[0].message);
	const checkKeys = (node) => {
		if (isMap(node)) {
			for (const item of node.items) {
				if (!isScalar(item.key) || typeof item.key.value !== "string") throw new Error("YAML mapping keys must be strings.");
				checkKeys(item.value);
			}
		} else if (isSeq(node)) {
			for (const item of node.items) checkKeys(item);
		}
	};
	checkKeys(document.contents);
	const value = document.toJS({ maxAliasCount: 100 });
	assertJsonValue(value);
	return value;
}

function parseJson(input) {
	JSON.parse(input);
	return parseYaml(input);
}

export function convertJsonYaml(input, mode) {
	if (mode === "json-yaml") return stringify(parseJson(input));
	if (mode === "yaml-json") return JSON.stringify(parseYaml(input), null, 2);
	throw new Error("Unsupported direction.");
}

function words(input) {
	return input
		.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
		.replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
		.match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function convertCase(input, mode) {
	const parts = words(input).map((part) => part.toLowerCase());
	const capitalize = (word) => {
		const [first, ...rest] = [...word];
		return first.toUpperCase() + rest.join("");
	};
	if (mode === "camel") return parts.map((part, index) => index ? capitalize(part) : part).join("");
	if (mode === "pascal") return parts.map(capitalize).join("");
	if (mode === "snake") return parts.join("_");
	if (mode === "kebab") return parts.join("-");
	if (mode === "constant") return parts.join("_").toUpperCase();
	throw new Error("Unsupported case style.");
}

export function countText(input) {
	const segmenter = new Intl.Segmenter(undefined, { granularity: "word" });
	const wordCount = [...segmenter.segment(input)].filter((segment) => segment.isWordLike).length;
	const lineCount = input === "" ? 0 : input.split(/\r\n|\r|\n/).length;
	return `Characters (Unicode code points): ${Array.from(input).length}\nWords: ${wordCount}\nLines: ${lineCount}\nUTF-8 bytes: ${new TextEncoder().encode(input).length}`;
}

export function convertCsvJson(input, mode) {
	if (mode === "csv-json") {
		const parsed = Papa.parse(input, { delimiter: ",", skipEmptyLines: true });
		if (parsed.errors.length) throw new Error(parsed.errors[0].message);
		const [headers, ...rows] = parsed.data;
		if (!headers?.length || headers.some((header) => !header.trim()) || new Set(headers).size !== headers.length) {
			throw new Error("CSV needs a header row with unique, non-empty column names.");
		}
		const result = rows.map((row, index) => {
			if (row.length !== headers.length) throw new Error(`Row ${index + 2} has ${row.length} columns; expected ${headers.length}.`);
			const record = Object.create(null);
			headers.forEach((header, i) => { record[header] = row[i]; });
			return record;
		});
		return JSON.stringify(result, null, 2);
	}
	if (mode === "json-csv") {
		const records = parseJson(input);
		if (!Array.isArray(records) || records.length === 0 || !records.every((record) => record && typeof record === "object" && !Array.isArray(record))) {
			throw new Error("Enter a non-empty array of flat objects.");
		}
		const headers = Object.keys(records[0]);
		if (!headers.length || headers.some((header) => !header.trim())) throw new Error("Objects must have non-empty column names.");
		for (const record of records) {
			if (Object.keys(record).length !== headers.length || headers.some((header) => !Object.hasOwn(record, header))) {
				throw new Error("Every object must have the same keys.");
			}
			if (headers.some((header) => record[header] !== null && typeof record[header] === "object")) {
				throw new Error("Nested objects and arrays are not supported.");
			}
		}
		return Papa.unparse({ fields: headers, data: records.map((record) => headers.map((header) => record[header])) });
	}
	throw new Error("Unsupported direction.");
}

export function makeSlug(input) {
	return input.normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").toLowerCase()
		.replace(/[^\p{L}\p{N}\p{M}]+/gu, "-").replace(/^-+|-+$/g, "");
}
