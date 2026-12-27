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
		slug: "qr-code-generator", note: "The QR code is generated locally with the Buruh Coding logo. Longer text may not fit; scan the result before using it.",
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
	{
		slug: "jsonpath-explorer", note: "Supports RFC 9535 JSONPath, including filters. JavaScript expressions are not supported; queries time out after three seconds. Numbers use JavaScript precision; unsafe integers are rejected.",
		fields: [
			{ name: "input", label: "JSON data", type: "textarea", value: '{"items":[{"name":"Buruh Coding"},{"name":"Toolbox"}]}', required: true },
			{ name: "path", label: "JSONPath", type: "text", value: "$.items[*].name", required: true },
		], action: "Find matches",
	},
	{
		slug: "json-schema-validator", note: "Supports JSON Schema draft-07 (default), 2019-09, and 2020-12 with common formats. Remote references are not fetched. Validation times out after three seconds. Numbers use JavaScript precision; unsafe integers are rejected.",
		fields: [
			{ name: "schema", label: "JSON Schema", type: "textarea", value: '{"type":"object","properties":{"name":{"type":"string"}},"required":["name"]}', required: true },
			{ name: "input", label: "JSON data", type: "textarea", value: '{"name":"Buruh Coding"}', required: true },
		], action: "Validate",
	},
	{
		slug: "http-status-lookup", note: "Look up common standard HTTP status codes; availability and behavior can vary between servers.",
		fields: [{ name: "input", label: "HTTP status code", type: "text", value: "404", required: true }], action: "Look up",
	},
	{
		slug: "html-entity-converter", note: "Encode text as HTML entities or decode HTML entities back into text.",
		fields: [
			{ name: "mode", label: "Action", type: "select", options: [{ value: "encode", label: "Encode" }, { value: "decode", label: "Decode" }] },
			{ name: "input", label: "Text", type: "textarea", required: true },
		], action: "Convert",
	},
	{
		slug: "markdown-preview", note: "Raw HTML is shown as text; images are replaced by their alt text. The resulting HTML is sanitized.",
		fields: [{ name: "input", label: "Markdown", type: "textarea", value: "# Hello, Buruh Coding!\n\nMake things **together**.", required: true }], action: "Preview Markdown",
	},
	{
		slug: "css-gradient-generator", note: "Create a two-color linear gradient. Use #RGB or #RRGGBB colors and an angle in degrees.",
		fields: [
			{ name: "start", label: "Start color", type: "text", value: "#0f1d31", required: true },
			{ name: "end", label: "End color", type: "text", value: "#fff047", required: true },
			{ name: "angle", label: "Angle (degrees)", type: "number", value: "90", required: true },
		], action: "Generate gradient",
	},
	{
		slug: "box-shadow-generator", note: "Enter shadow dimensions in pixels and a #RGB or #RRGGBB color.",
		fields: [
			{ name: "x", label: "Horizontal offset (px)", type: "number", value: "4", required: true },
			{ name: "y", label: "Vertical offset (px)", type: "number", value: "4", required: true },
			{ name: "blur", label: "Blur radius (px)", type: "number", value: "12", required: true },
			{ name: "spread", label: "Spread radius (px)", type: "number", value: "0", required: true },
			{ name: "color", label: "Shadow color", type: "text", value: "#000000", required: true },
			{ name: "inset", label: "Shadow position", type: "select", options: [{ value: "no", label: "Outside" }, { value: "yes", label: "Inset" }] },
		], action: "Generate shadow",
	},
	{
		slug: "svg-previewer", note: "Previews a sanitized SVG subset. Scripts, styles, animation, external resources, and embedded HTML are removed.",
		fields: [{ name: "input", label: "SVG markup", type: "textarea", value: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="45" fill="#fff047"/></svg>', required: true }], action: "Preview SVG",
	},
	{
		slug: "lorem-ipsum-generator", note: "Generate up to 3,000 words or 20 paragraphs of local placeholder text.",
		fields: [
			{ name: "mode", label: "Generate", type: "select", options: [{ value: "paragraphs", label: "Paragraphs" }, { value: "words", label: "Words" }] },
			{ name: "count", label: "Number of words or paragraphs", type: "number", value: "3", required: true },
		], action: "Generate text",
	},
	{
		slug: "mime-type-lookup", note: "Search the local MIME database by extension, filename, or MIME type. Multiple MIME types can share an extension.",
		fields: [{ name: "input", label: "Extension, filename, or MIME type", type: "text", value: "json", required: true }], action: "Look up",
	},
	{
		slug: "list-sorter", note: "Sort lines lexically, optionally trimming and deduplicating. Empty lines are retained unless removed.",
		fields: [
			{ name: "input", label: "Lines", type: "textarea" },
			{ name: "order", label: "Order", type: "select", options: [{ value: "asc", label: "Ascending" }, { value: "desc", label: "Descending" }, { value: "original", label: "Original order" }] },
			{ name: "trim", label: "Trim whitespace", type: "select", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] },
			{ name: "unique", label: "Remove duplicates", type: "select", options: [{ value: "yes", label: "Yes" }, { value: "no", label: "No" }] },
			{ name: "ignoreCase", label: "Ignore case when sorting and deduplicating", type: "select", options: [{ value: "no", label: "No" }, { value: "yes", label: "Yes" }] },
			{ name: "removeEmpty", label: "Remove empty lines", type: "select", options: [{ value: "no", label: "No" }, { value: "yes", label: "Yes" }] },
		], action: "Process list",
	},
	{
		slug: "time-zone-planner", note: "Enter an ISO 8601 date with Z or an explicit offset and up to 20 comma-separated IANA time zones. Daylight saving time is included.",
		fields: [
			{ name: "input", label: "Date and time with offset", type: "text", value: "2026-01-15T12:00:00Z", required: true },
			{ name: "zones", label: "IANA time zones", type: "textarea", value: "Asia/Jakarta, Europe/London, America/New_York", required: true },
		], action: "Compare time zones",
	},
];
