import { paths, query as queryJsonPath } from "jsonpath-rfc9535";
import Ajv from "ajv";
import Ajv2019 from "ajv/dist/2019.js";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

function parseJson(input) {
	return JSON.parse(input, (_key, value) => {
		if (typeof value === "number" && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
			throw new Error("Non-finite numbers and unsafe integers are not supported.");
		}
		return value;
	});
}

export function exploreJsonPath(input, path) {
	if (input.length > 1000000 || path.length > 1000) throw new Error("JSON is limited to 1,000,000 characters and the query to 1,000.");
	const json = parseJson(input);
	const query = path.trim();
	if (!query.startsWith("$")) throw new Error("JSONPath must start with $.");
	const locations = paths(json, query);
	const values = queryJsonPath(json, query);
	return JSON.stringify(locations.map((location, index) => ({ path: location, value: values[index] })), null, 2);
}

export function validateJsonSchema(schemaInput, input) {
	if (schemaInput.length > 200000 || input.length > 1000000) throw new Error("Schema is limited to 200,000 characters and JSON to 1,000,000.");
	const schema = parseJson(schemaInput);
	const data = parseJson(input);
	const draft = schema && typeof schema === "object" ? schema.$schema : undefined;
	let Constructor = Ajv;
	if (draft && /^https?:\/\/json-schema\.org\/draft\/2020-12\/schema#?$/.test(draft)) Constructor = Ajv2020;
	else if (draft && /^https?:\/\/json-schema\.org\/draft\/2019-09\/schema#?$/.test(draft)) Constructor = Ajv2019;
	else if (draft && !/^https?:\/\/json-schema\.org\/draft-07\/schema#?$/.test(draft)) throw new Error("Unsupported JSON Schema draft.");
	const validator = new Constructor({ allErrors: true, strict: false, strictSchema: true, validateFormats: true });
	addFormats(validator);
	const validate = validator.compile(schema);
	if (validate.$async) throw new Error("Asynchronous schemas are not supported.");
	if (validate(data)) return "Valid: the JSON matches the schema.";
	return `Invalid:\n${validate.errors.map((error) => `${error.instancePath || "/"}: ${error.message}`).join("\n")}`;
}
