import test from "node:test";
import assert from "node:assert/strict";
import { formatJson } from "../src/utils/format-json.js";
import { explainCron } from "../src/utils/explain-cron.js";

test("formats JSON without changing large numbers, strings, or duplicate keys", () => {
	assert.equal(
		formatJson('{"value":9007199254740993,"value":"{ x }"}'),
		'{\n  "value": 9007199254740993,\n  "value": "{ x }"\n}',
	);
});

test("rejects malformed or non-JSON input", () => {
	for (const input of ['{"value":}', '{"value":1,}', '// comment\n{}', ""]) {
		assert.throws(() => formatJson(input), SyntaxError);
	}
});

test("explains common five-field cron expressions", () => {
	assert.equal(explainCron("*/15 * * * *"), "Every 15 minutes.");
	assert.equal(explainCron("0 9 * * 1-5"), "At 09:00, Monday through Friday.");
	assert.equal(explainCron("0 0 * * 7"), "At 00:00, only on Sunday.");
});

test("explicitly explains OR matching when both day fields are restricted", () => {
	assert.equal(
		explainCron("0 0 1 * 1"),
		"Either: At 00:00, on day 1 of the month; or: At 00:00, only on Monday.",
	);
});

test("rejects out-of-range and unsupported cron expressions", () => {
	for (const input of ["60 * * * *", "0 0 32 * *", "* * * *", "* * * * * *", "0 0 * * MON", "@daily"]) {
		assert.throws(() => explainCron(input));
	}
});
