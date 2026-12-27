import { applyEdits, format } from "jsonc-parser";

export function formatJson(input) {
	JSON.parse(input);
	return applyEdits(input, format(input, undefined, { insertSpaces: true, tabSize: 2 }));
}
