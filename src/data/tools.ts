type Tool = {
	slug: string;
	name: string;
	description: string;
	tags: string[];
	creator: string;
	hue: number;
};

export const tools = [
	{
		slug: "json-prettifier",
		hue: 223.5,
		name: "JSON Prettifier",
		description: "Turn messy JSON into something a little easier on the eyes.",
		tags: ["JSON", "Format"],
		creator: "Buruh Coding community",
	},
	{
		slug: "uuid-generator",
		hue: 355.5,
		name: "UUID Generator",
		description: "Need a unique ID? Generate version 4 UUIDs in your browser.",
		tags: ["Generator", "UUID"],
		creator: "Buruh Coding community",
	},
	{
		slug: "cron-formatter",
		hue: 127.5,
		name: "Cron Explainer",
		description: "Make sense of a five-field cron expression in plain English.",
		tags: ["Cron", "Time"],
		creator: "Buruh Coding community",
	},
	{
		slug: "timestamp-converter", name: "Timestamp Converter", hue: 259.5,
		description: "Convert Unix timestamps and dates across time zones.", tags: ["Time", "Converter"], creator: "Buruh Coding community",
	},
	{
		slug: "base64-converter", name: "Base64 Encoder / Decoder", hue: 31.5,
		description: "Encode and decode UTF-8 text with Base64.", tags: ["Text", "Encoding"], creator: "Buruh Coding community",
	},
	{
		slug: "base64-image", name: "Base64 Image Encoder / Decoder", hue: 163.5,
		description: "Convert images to Base64 or decode them for preview and download.", tags: ["Image", "Base64"], creator: "Buruh Coding community",
	},
	{
		slug: "url-converter", name: "URL Encoder / Decoder", hue: 295.5,
		description: "Encode URL components, decode them, or inspect a URL.", tags: ["URL", "Encoding"], creator: "Buruh Coding community",
	},
	{
		slug: "regex-tester", name: "Regex Tester", hue: 67.5,
		description: "Test a JavaScript regular expression and highlight matches.", tags: ["Text", "Regex"], creator: "Buruh Coding community",
	},
	{
		slug: "text-diff", name: "Text Diff", hue: 199.5,
		description: "Compare two pieces of text side by side.", tags: ["Text", "Diff"], creator: "Buruh Coding community",
	},
	{
		slug: "json-yaml-converter", name: "JSON / YAML Converter", hue: 331.5,
		description: "Convert JSON and YAML data between formats.", tags: ["JSON", "YAML"], creator: "Buruh Coding community",
	},
	{
		slug: "case-converter", name: "Case Converter", hue: 103.5,
		description: "Convert text into common programming naming styles.", tags: ["Text", "Format"], creator: "Buruh Coding community",
	},
	{
		slug: "text-counter", name: "Text Counter", hue: 235.5,
		description: "Count characters, words, lines, and UTF-8 bytes.", tags: ["Text", "Counter"], creator: "Buruh Coding community",
	},
	{
		slug: "csv-json-converter", name: "CSV / JSON Converter", hue: 7.5,
		description: "Convert tabular CSV and JSON data.", tags: ["CSV", "JSON"], creator: "Buruh Coding community",
	},
	{
		slug: "slug-generator", name: "Slug Generator", hue: 139.5,
		description: "Turn a title into a URL-friendly slug.", tags: ["Text", "URL"], creator: "Buruh Coding community",
	},
	{
		slug: "color-converter", name: "Color Converter", hue: 271.5,
		description: "Convert colors between HEX, RGB, and HSL.", tags: ["Color", "CSS"], creator: "Buruh Coding community",
	},
	{
		slug: "contrast-checker", name: "Contrast Checker", hue: 43.5,
		description: "Check text and background contrast against WCAG levels.", tags: ["Color", "Accessibility"], creator: "Buruh Coding community",
	},
	{
		slug: "qr-code-generator", name: "QR Code Generator", hue: 175.5,
		description: "Generate and download a QR code from text or a link.", tags: ["Generator", "QR"], creator: "Buruh Coding community",
	},
	{
		slug: "css-unit-converter", name: "CSS Unit Converter", hue: 307.5,
		description: "Convert px, rem, and em using explicit base sizes.", tags: ["CSS", "Converter"], creator: "Buruh Coding community",
	},
	{
		slug: "jsonpath-explorer", name: "JSONPath Explorer", hue: 79.5,
		description: "Find values and their paths in JSON data.", tags: ["JSON", "Query"], creator: "Buruh Coding community",
	},
	{
		slug: "json-schema-validator", name: "JSON Schema Validator", hue: 211.5,
		description: "Validate JSON data against a JSON Schema.", tags: ["JSON", "Validation"], creator: "Buruh Coding community",
	},
	{
		slug: "http-status-lookup", name: "HTTP Status Lookup", hue: 343.5,
		description: "Look up common HTTP status codes and their meanings.", tags: ["HTTP", "Reference"], creator: "Buruh Coding community",
	},
	{
		slug: "html-entity-converter", name: "HTML Entity Encoder / Decoder", hue: 115.5,
		description: "Encode or decode HTML character entities.", tags: ["HTML", "Text"], creator: "Buruh Coding community",
	},
	{
		slug: "markdown-preview", name: "Markdown Preview", hue: 247.5,
		description: "Preview Markdown and copy its sanitized HTML.", tags: ["Markdown", "Preview"], creator: "Buruh Coding community",
	},
	{
		slug: "css-gradient-generator", name: "CSS Gradient Generator", hue: 19.5,
		description: "Create a linear gradient and copy its CSS.", tags: ["CSS", "Generator"], creator: "Buruh Coding community",
	},
	{
		slug: "box-shadow-generator", name: "Box Shadow Generator", hue: 151.5,
		description: "Preview a CSS box shadow and copy its CSS.", tags: ["CSS", "Generator"], creator: "Buruh Coding community",
	},
	{
		slug: "svg-previewer", name: "SVG Previewer", hue: 283.5,
		description: "Preview a sanitized SVG locally in your browser.", tags: ["SVG", "Preview"], creator: "Buruh Coding community",
	},
	{
		slug: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", hue: 55.5,
		description: "Generate placeholder words or paragraphs.", tags: ["Text", "Generator"], creator: "Buruh Coding community",
	},
	{
		slug: "mime-type-lookup", name: "MIME Type Lookup", hue: 187.5,
		description: "Find MIME types by file extension or vice versa.", tags: ["MIME", "Reference"], creator: "Buruh Coding community",
	},
	{
		slug: "list-sorter", name: "List Sorter", hue: 319.5,
		description: "Sort, trim, and deduplicate lines of text.", tags: ["Text", "List"], creator: "Buruh Coding community",
	},
	{
		slug: "time-zone-planner", name: "Time Zone Planner", hue: 91.5,
		description: "Compare a date and time across IANA time zones.", tags: ["Time", "Planner"], creator: "Buruh Coding community",
	},
] satisfies Tool[];
