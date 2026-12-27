import test from "node:test";
import assert from "node:assert/strict";
import { compareText, convertBase64, convertTimestamp, convertUrl } from "../src/utils/developer-tools.js";
import { convertCase, convertCsvJson, convertJsonYaml, countText, makeSlug } from "../src/utils/text-data-tools.js";
import { checkContrast, convertColor, convertCssUnits } from "../src/utils/frontend-tools.js";
import { findMatches } from "../src/utils/regex.js";

test("converts timestamps in both directions with explicit zones and millisecond precision", () => {
	assert.match(convertTimestamp("1.001", "seconds", "UTC"), /Unix milliseconds: 1001/);
	assert.match(convertTimestamp("-0.001", "seconds", "UTC"), /1969-12-31T23:59:59.999Z/);
	assert.match(convertTimestamp("8639999999999999", "milliseconds", "UTC"), /Unix seconds: 8639999999999\.999/);
	assert.match(convertTimestamp("2024-01-01T07:00:00+07:00", "date", "UTC"), /2024-01-01T00:00:00.000Z/);
	assert.throws(() => convertTimestamp("2023-02-29T00:00:00Z", "date", "UTC"));
	assert.throws(() => convertTimestamp("1.0001", "seconds", "UTC"));
	assert.throws(() => convertTimestamp("0", "seconds", "not-a-zone"));
});

test("Base64 round-trips UTF-8 and rejects invalid text", () => {
	const encoded = convertBase64("Halo 👋", "encode");
	assert.equal(convertBase64(encoded, "decode"), "Halo 👋");
	assert.throws(() => convertBase64("not base64!", "decode"));
	assert.throws(() => convertBase64("/w==", "decode"), /UTF-8/);
});

test("URL component conversion and inspection preserve repeated query parameters", () => {
	assert.equal(convertUrl("a & b", "encode"), "a%20%26%20b");
	assert.equal(convertUrl("a%20%26%20b", "decode"), "a & b");
	assert.deepEqual(JSON.parse(convertUrl("https://example.com/?a=1&a=2", "inspect")).query, [["a", "1"], ["a", "2"]]);
	assert.throws(() => convertUrl("%ZZ", "decode"));
});

test("diff aligns changes and enforces input limits", () => {
	const rows = compareText("same\nold\n", "same\nnew\n");
	assert.deepEqual(rows[1], { left: "old", right: "new", leftKind: "removed", rightKind: "added" });
	assert.throws(() => compareText("a".repeat(50001), ""));
});

test("regex matching handles global, single, and empty Unicode matches", () => {
	assert.equal(findMatches("a", "g", "aba").matches.length, 2);
	assert.equal(findMatches("a", "", "aba").matches.length, 1);
	assert.deepEqual(findMatches("(?:)", "gu", "👋").matches.map((match) => match.index), [0, 2]);
	assert.throws(() => findMatches("(", "g", ""));
});

test("JSON and YAML conversion rejects ambiguous or unsafe data", () => {
	assert.match(convertJsonYaml('{"greeting":"hello","count":2}', "json-yaml"), /count: 2/);
	assert.deepEqual(JSON.parse(convertJsonYaml("items:\n  - one\n  - two", "yaml-json")), { items: ["one", "two"] });
	assert.throws(() => convertJsonYaml('{"x":1,"x":2}', "json-yaml"));
	assert.throws(() => convertJsonYaml("x: 9007199254740993", "yaml-json"), /unsafe integers/);
	assert.throws(() => convertJsonYaml("1: value", "yaml-json"), /keys must be strings/);
	assert.throws(() => convertJsonYaml("a: &a [*a]", "yaml-json"), /Cyclic/);
});

test("case and slug conversion handle acronyms and Unicode", () => {
	assert.equal(convertCase("JSONParser value", "snake"), "json_parser_value");
	assert.equal(convertCase("hello-world", "camel"), "helloWorld");
	assert.equal(makeSlug("Café & Jakarta!"), "cafe-jakarta");
	assert.equal(makeSlug("हिन्दी"), "हिन्दी");
});

test("text counter distinguishes Unicode code points and UTF-8 bytes", () => {
	assert.equal(countText("Hi 👋\n"), "Characters (Unicode code points): 5\nWords: 1\nLines: 2\nUTF-8 bytes: 8");
	assert.match(countText(""), /Lines: 0/);
});

test("CSV and JSON conversion handles quotes and rejects malformed rows", () => {
	const json = convertCsvJson('name,note\nAda,"hello, world"', "csv-json");
	assert.deepEqual(JSON.parse(json), [{ name: "Ada", note: "hello, world" }]);
	assert.equal(convertCsvJson(json, "json-csv"), 'name,note\r\nAda,"hello, world"');
	assert.throws(() => convertCsvJson("a,a\n1,2", "csv-json"), /unique/);
	assert.throws(() => convertCsvJson("a,b\n1", "csv-json"), /columns/);
	assert.throws(() => convertCsvJson('[{"a":1},{"b":2}]', "json-csv"), /same keys/);
	assert.throws(() => convertCsvJson('[{"a":{"b":1}}]', "json-csv"), /Nested/);
});

test("color conversion and contrast thresholds use real channel values", () => {
	assert.equal(convertColor("hsl(0, 100%, 50%)"), "HEX: #ff0000\nRGB: rgb(255, 0, 0)\nHSL: hsl(0, 100%, 50%)");
	assert.match(checkContrast("#fff", "#000"), /Contrast ratio: 21.00:1/);
	assert.match(checkContrast("#777", "#fff"), /WCAG AA normal text \(4.5:1\): Fail/);
	assert.throws(() => convertColor("rgb(256, 0, 0)"));
	assert.throws(() => convertColor(`hsl(${"9".repeat(400)}, 50%, 50%)`), /finite/);
});

test("CSS units use separate root and element font sizes", () => {
	assert.equal(convertCssUnits("2", "em", "16", "20"), "40 px\n2.5 rem\n2 em");
	assert.throws(() => convertCssUnits("1", "rem", "0", "16"));
});
