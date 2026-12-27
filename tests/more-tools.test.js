import test from "node:test";
import assert from "node:assert/strict";
import { exploreJsonPath, validateJsonSchema } from "../src/utils/query-tools.js";
import { convertHtmlEntities, generateLorem, lookupHttpStatus, lookupMime, planTimeZones, sortList } from "../src/utils/reference-tools.js";
import { makeGradient, makeShadow } from "../src/utils/visual-tools.js";

test("JSONPath returns paths and values, including falsy roots, without evaluating scripts", () => {
	assert.deepEqual(JSON.parse(exploreJsonPath('{"items":[{"x":1},{"x":2}]}', "$.items[*].x")), [
		{ path: "$['items'][0]['x']", value: 1 }, { path: "$['items'][1]['x']", value: 2 },
	]);
	for (const value of ["null", "false", "0", '""']) {
		assert.deepEqual(JSON.parse(exploreJsonPath(value, "$")), [{ path: "$", value: JSON.parse(value) }]);
	}
	assert.deepEqual(JSON.parse(exploreJsonPath('{"a":[1,2,3]}', "$.a[0,2]")).map((match) => match.value), [1, 3]);
	assert.deepEqual(JSON.parse(exploreJsonPath('{"a":[1,2,3]}', "$.a[0:2]")).map((match) => match.value), [1, 2]);
	assert.deepEqual(JSON.parse(exploreJsonPath('{"a":{"x":1}}', "$..x")).map((match) => match.value), [1]);
	assert.deepEqual(JSON.parse(exploreJsonPath('{"items":[1,2,3]}', "$.items[?@ > 1]")).map((match) => match.value), [2, 3]);
	assert.throws(() => exploreJsonPath('{"items":[1]}', "$.items[?(@.constructor.constructor('return 1')())]"));
	assert.throws(() => exploreJsonPath("{}", "items"), /start with/);
	assert.throws(() => exploreJsonPath("9007199254740993", "$"), /unsafe integers/);
});

test("JSON Schema validation reports invalid data, formats, and unsupported drafts", () => {
	assert.match(validateJsonSchema('{"type":"string","format":"email"}', '"bad"'), /Invalid/);
	assert.match(validateJsonSchema('{"type":"integer"}', "3"), /^Valid/);
	assert.match(validateJsonSchema('{"$schema":"https://json-schema.org/draft/2020-12/schema","type":"string"}', '"ok"'), /^Valid/);
	assert.match(validateJsonSchema('{"$schema":"https://json-schema.org/draft/2019-09/schema","type":"integer"}', "3"), /^Valid/);
	assert.throws(() => validateJsonSchema('{"$ref":"https://example.test/remote.json"}', "{}"), /resolve reference/);
	assert.throws(() => validateJsonSchema('{"$schema":"https://example.test/schema"}', "{}"), /Unsupported/);
	assert.throws(() => validateJsonSchema('{"$async":true,"type":"integer"}', '"invalid"'), /Asynchronous/);
	assert.throws(() => validateJsonSchema('{"type":"string","format":"unknown-format"}', '"value"'), /unknown format/);
	assert.throws(() => validateJsonSchema('{"const":9007199254740993}', "9007199254740992"), /unsafe integers/);
});

test("HTTP lookup and HTML entity conversion report valid and invalid input", () => {
	assert.match(lookupHttpStatus("404"), /404 Not Found/);
	assert.throws(() => lookupHttpStatus("999"), /not in/);
	const encoded = convertHtmlEntities('<p title="x">Café & friends</p>', "encode");
	assert.equal(convertHtmlEntities(encoded, "decode"), '<p title="x">Café & friends</p>');
});

test("MIME lookup accepts filenames, extensions, and types", () => {
	assert.match(lookupMime("file.json"), /application\/json/);
	assert.match(lookupMime(".png"), /image\/png/);
	assert.match(lookupMime("text/html; charset=utf-8"), /html/);
	assert.throws(() => lookupMime("no-such-extension-xyz"), /not found/);
});

test("placeholder generator enforces count and produces requested words or paragraphs", () => {
	assert.equal(generateLorem("words", "13").split(/\s+/).length, 13);
	assert.equal(generateLorem("paragraphs", "2").split("\n\n").length, 2);
	assert.throws(() => generateLorem("words", "3001"));
	assert.throws(() => generateLorem("paragraphs", "1.5"));
});

test("list sorter applies trim, deduplication, case and empty-line options", () => {
	const options = { order: "asc", trim: "yes", unique: "yes", ignoreCase: "yes", removeEmpty: "yes" };
	assert.equal(sortList(" Banana \napple\nAPPLE\n\nbanana", options), "apple\nBanana");
	assert.equal(sortList("b\na\nb", { ...options, order: "original", unique: "no" }), "b\na\nb");
});

test("time-zone planner handles daylight saving and invalid zones", () => {
	assert.match(planTimeZones("2026-07-01T12:00:00Z", "UTC, America/New_York"), /08:00:00/);
	assert.throws(() => planTimeZones("2026-07-01T12:00:00Z", "not-a-zone"), /timezone/);
	assert.throws(() => planTimeZones("2026-07-01T12:00:00", "UTC"), /offset/);
});

test("visual CSS generators reject invalid values and build safe declarations", () => {
	assert.equal(makeGradient("#fff", "#000000", "45"), "linear-gradient(45deg, #fff, #000000)");
	assert.equal(makeShadow("-2", "3", "4", "0", "#abc", "yes"), "inset -2px 3px 4px 0px #abc");
	assert.throws(() => makeGradient("red); color:red", "#fff", "90"));
	assert.throws(() => makeShadow("0", "0", "-1", "0", "#000", "no"), /negative/);
});
