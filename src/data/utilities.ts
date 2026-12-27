type Option = { value: string; label: string };
type Field = {
	name: string;
	label: string;
	type: "text" | "number" | "textarea" | "select";
	value?: string;
	placeholder?: string;
	required?: boolean;
	options?: Option[];
};
type Utility = {
	slug: string;
	note: string;
	fields: Field[];
	action: string;
};

export const utilities: Utility[] = [
	{
		slug: "timestamp-converter",
		note: "Enter Unix seconds, Unix milliseconds, or an ISO 8601 date with a timezone offset. Output includes UTC and the selected IANA timezone.",
		fields: [
			{ name: "mode", label: "Input format", type: "select", options: [{ value: "seconds", label: "Unix seconds" }, { value: "milliseconds", label: "Unix milliseconds" }, { value: "date", label: "ISO 8601 date with offset" }] },
			{ name: "input", label: "Timestamp or date", type: "text", value: "0", required: true },
			{ name: "zone", label: "Output timezone (IANA)", type: "text", value: "UTC", required: true },
		], action: "Convert timestamp",
	},
	{
		slug: "base64-converter", note: "Text is encoded as UTF-8. Base64 is an encoding, not encryption.",
		fields: [
			{ name: "mode", label: "Action", type: "select", options: [{ value: "encode", label: "Encode text" }, { value: "decode", label: "Decode Base64" }] },
			{ name: "input", label: "Input", type: "textarea", required: true },
		], action: "Convert",
	},
	{
		slug: "url-converter", note: "Encode or decode a URL component, or inspect an absolute URL. Input stays in your browser.",
		fields: [
			{ name: "mode", label: "Action", type: "select", options: [{ value: "encode", label: "Encode component" }, { value: "decode", label: "Decode component" }, { value: "inspect", label: "Inspect URL" }] },
			{ name: "input", label: "Input", type: "textarea", required: true },
		], action: "Convert",
	},
	{
		slug: "regex-tester", note: "Uses JavaScript regex syntax. The g flag finds multiple matches; slow expressions time out after one second.",
		fields: [
			{ name: "pattern", label: "Pattern", type: "text", required: true },
			{ name: "flags", label: "Flags", type: "text", value: "g", placeholder: "gim" },
			{ name: "input", label: "Test text", type: "textarea" },
		], action: "Test expression",
	},
	{
		slug: "text-diff", note: "Compares lines side by side. Each input is limited to 50,000 characters and 1,000 lines.",
		fields: [{ name: "before", label: "Original text", type: "textarea" }, { name: "after", label: "Changed text", type: "textarea" }], action: "Compare text",
	},
	{
		slug: "json-yaml-converter", note: "Converts JSON-compatible data only. Numbers use JavaScript precision; duplicate keys, unsafe integers, non-finite numbers, and cyclic values are rejected.",
		fields: [
			{ name: "mode", label: "Direction", type: "select", options: [{ value: "json-yaml", label: "JSON to YAML" }, { value: "yaml-json", label: "YAML to JSON" }] },
			{ name: "input", label: "Input", type: "textarea", required: true },
		], action: "Convert",
	},
	{
		slug: "case-converter", note: "Splits words at spaces, punctuation, and common camelCase boundaries.",
		fields: [
			{ name: "mode", label: "Output style", type: "select", options: [{ value: "camel", label: "camelCase" }, { value: "pascal", label: "PascalCase" }, { value: "snake", label: "snake_case" }, { value: "kebab", label: "kebab-case" }, { value: "constant", label: "CONSTANT_CASE" }] },
			{ name: "input", label: "Text", type: "textarea", required: true },
		], action: "Convert case",
	},
	{
		slug: "text-counter", note: "Characters are Unicode code points; bytes are measured in UTF-8. An empty input has zero lines.",
		fields: [{ name: "input", label: "Text", type: "textarea" }], action: "Count",
	},
	{
		slug: "csv-json-converter", note: "CSV to JSON treats cells as strings and skips empty lines. JSON to CSV accepts flat objects with the same keys; null becomes an empty cell. CSV formulas are not escaped for spreadsheets.",
		fields: [
			{ name: "mode", label: "Direction", type: "select", options: [{ value: "csv-json", label: "CSV to JSON" }, { value: "json-csv", label: "JSON to CSV" }] },
			{ name: "input", label: "Input", type: "textarea", required: true },
		], action: "Convert",
	},
	{
		slug: "slug-generator", note: "Lowercases text, removes Latin diacritics, and joins letters and numbers with hyphens.",
		fields: [{ name: "input", label: "Title", type: "textarea", required: true }], action: "Generate slug",
	},
	{
		slug: "color-converter", note: "Use #RGB, #RRGGBB, rgb(255, 0, 0), or hsl(0, 100%, 50%). Alpha is not supported.",
		fields: [{ name: "input", label: "Color", type: "text", value: "#fff047", required: true }], action: "Convert color",
	},
	{
		slug: "contrast-checker", note: "Enter opaque colors as #RGB, #RRGGBB, rgb(), or hsl(). WCAG thresholds are evaluated before the ratio is rounded.",
		fields: [{ name: "foreground", label: "Text color", type: "text", value: "#ffffff", required: true }, { name: "background", label: "Background color", type: "text", value: "#0f1d31", required: true }], action: "Check contrast",
	},
	{
		slug: "qr-code-generator", note: "The QR code is generated locally. Longer text may not fit; scan the result before using it.",
		fields: [{ name: "input", label: "Text or URL", type: "textarea", required: true }], action: "Generate QR code",
	},
	{
		slug: "css-unit-converter", note: "rem uses the root font size; em uses the relevant element or parent font size. Enter both bases in pixels.",
		fields: [
			{ name: "input", label: "Value", type: "number", value: "16", required: true },
			{ name: "unit", label: "Input unit", type: "select", options: [{ value: "px", label: "px" }, { value: "rem", label: "rem" }, { value: "em", label: "em" }] },
			{ name: "root", label: "Root font size (px)", type: "number", value: "16", required: true },
			{ name: "element", label: "Relevant font size (px)", type: "number", value: "16", required: true },
		], action: "Convert units",
	},
];
