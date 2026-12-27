import { findMatches } from "../utils/regex.js";

self.onmessage = ({ data }) => {
	try {
		self.postMessage(findMatches(data.pattern, data.flags, data.input));
	} catch (error) {
		self.postMessage({ error: error instanceof Error ? error.message : String(error) });
	}
};
