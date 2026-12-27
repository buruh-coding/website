import { exploreJsonPath, validateJsonSchema } from "../utils/query-tools.js";

self.onmessage = ({ data }) => {
	try {
		let text;
		if (data.slug === "jsonpath-explorer") text = exploreJsonPath(data.input, data.path);
		else if (data.slug === "json-schema-validator") text = validateJsonSchema(data.schema, data.input);
		else throw new Error("Unknown query tool.");
		self.postMessage({ text });
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};
