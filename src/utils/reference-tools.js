import { encode, decode } from "he";
import mime from "mime-db";
import { convertTimestamp } from "./developer-tools.js";

const httpStatuses = {
	100: ["Continue", "The server received the headers and is ready for the request body."],
	101: ["Switching Protocols", "The server is switching protocols as requested."],
	102: ["Processing", "The server has accepted the request and is still processing it."],
	103: ["Early Hints", "The server is sending preliminary headers before the final response."],
	200: ["OK", "The request succeeded."],
	201: ["Created", "The request succeeded and created a resource."],
	202: ["Accepted", "The request was accepted for processing but is not complete."],
	203: ["Non-Authoritative Information", "A transforming proxy modified the origin server's response."],
	204: ["No Content", "The request succeeded with no response body."],
	205: ["Reset Content", "The client should reset the view that sent the request."],
	206: ["Partial Content", "The server returned a requested range of the resource."],
	207: ["Multi-Status", "The response body contains status information for multiple resources."],
	208: ["Already Reported", "The members of a binding were already included in a previous response."],
	226: ["IM Used", "The response contains the result of one or more instance manipulations."],
	300: ["Multiple Choices", "Multiple representations are available for the resource."],
	301: ["Moved Permanently", "The resource has a permanent new URL."],
	302: ["Found", "The resource is temporarily available at another URL."],
	303: ["See Other", "Retrieve the result from another URL using GET."],
	304: ["Not Modified", "The cached representation is still valid."],
	305: ["Use Proxy", "The resource was requested through a proxy; this status is deprecated."],
	307: ["Temporary Redirect", "Retry at another URL using the same method."],
	308: ["Permanent Redirect", "Use the new URL and preserve the request method."],
	400: ["Bad Request", "The server could not process a malformed or invalid request."],
	401: ["Unauthorized", "Valid authentication credentials are required."],
	402: ["Payment Required", "This status is reserved for future use."],
	403: ["Forbidden", "The server understood the request but refuses access."],
	404: ["Not Found", "The server could not find the requested resource."],
	405: ["Method Not Allowed", "The resource does not support the request method."],
	406: ["Not Acceptable", "No representation matches the request's accept headers."],
	407: ["Proxy Authentication Required", "Authentication with a proxy is required."],
	408: ["Request Timeout", "The server timed out waiting for the request."],
	409: ["Conflict", "The request conflicts with the current resource state."],
	410: ["Gone", "The resource is no longer available and is likely permanently removed."],
	411: ["Length Required", "The server requires a Content-Length header."],
	412: ["Precondition Failed", "A request precondition evaluated to false."],
	413: ["Content Too Large", "The request body exceeds the server's limit."],
	414: ["URI Too Long", "The request URI exceeds the server's limit."],
	415: ["Unsupported Media Type", "The server does not support the request's content type."],
	416: ["Range Not Satisfiable", "The requested byte range cannot be served."],
	417: ["Expectation Failed", "The server could not meet an expectation in the request."],
	418: ["I'm a teapot", "The server declines the request with the teapot status code."],
	421: ["Misdirected Request", "The request was sent to a server unable to produce a response for its target."],
	422: ["Unprocessable Content", "The request syntax is valid but its instructions cannot be processed."],
	423: ["Locked", "The requested resource is locked."],
	424: ["Failed Dependency", "The request depends on another action that failed."],
	425: ["Too Early", "The server is unwilling to risk processing a potentially replayed request."],
	426: ["Upgrade Required", "The client must switch to a different protocol."],
	428: ["Precondition Required", "The server requires a conditional request."],
	429: ["Too Many Requests", "The client has exceeded a rate limit."],
	431: ["Request Header Fields Too Large", "The request headers exceed the server's limit."],
	451: ["Unavailable For Legal Reasons", "The server cannot provide the resource for legal reasons."],
	500: ["Internal Server Error", "The server encountered an unexpected condition."],
	501: ["Not Implemented", "The server does not support the requested functionality."],
	502: ["Bad Gateway", "A gateway received an invalid response from an upstream server."],
	503: ["Service Unavailable", "The server is temporarily unable to handle the request."],
	504: ["Gateway Timeout", "A gateway did not receive a timely upstream response."],
	505: ["HTTP Version Not Supported", "The server does not support the HTTP version used."],
	506: ["Variant Also Negotiates", "Content negotiation resulted in a circular reference."],
	507: ["Insufficient Storage", "The server cannot store the representation needed to complete the request."],
	508: ["Loop Detected", "The server detected an infinite loop while processing the request."],
	510: ["Not Extended", "Further extensions to the request are required; this status is deprecated."],
	511: ["Network Authentication Required", "The client must authenticate to gain network access."],
};

export function lookupHttpStatus(input) {
	const code = input.trim();
	if (!/^\d{3}$/.test(code)) throw new Error("Enter a three-digit HTTP status code.");
	const status = httpStatuses[code];
	if (!status) throw new Error("This status code is not in the local reference.");
	return `${code} ${status[0]}\n${status[1]}`;
}

export function convertHtmlEntities(input, mode) {
	if (mode === "encode") return encode(input, { useNamedReferences: true });
	if (mode === "decode") return decode(input);
	throw new Error("Unsupported action.");
}

export function lookupMime(input) {
	const query = input.trim().toLowerCase();
	if (!query) throw new Error("Enter an extension, filename, or MIME type.");
	if (query.includes("/")) {
		const type = query.split(";")[0].trim();
		const entry = mime[type];
		if (!entry) throw new Error("MIME type not found in the local database.");
		return `${type}\nExtensions: ${entry.extensions?.join(", ") || "none listed"}${entry.charset ? `\nCharset: ${entry.charset}` : ""}`;
	}
	const extension = query.replace(/^\./, "").split(".").at(-1);
	const matches = Object.entries(mime).filter(([, entry]) => entry.extensions?.includes(extension)).map(([type]) => type);
	if (!matches.length) throw new Error("Extension not found in the local database.");
	return `Extension: .${extension}\n${matches.join("\n")}`;
}

const loremWords = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure dolor reprehenderit voluptate velit esse cillum fugiat nulla pariatur".split(" ");

export function generateLorem(mode, input) {
	const count = Number(input);
	const limit = mode === "words" ? 3000 : mode === "paragraphs" ? 20 : 0;
	if (!Number.isInteger(count) || count < 1 || count > limit) throw new Error(`Enter a whole number between 1 and ${limit || 20}.`);
	const paragraph = (words, offset) => {
		const output = Array.from({ length: words }, (_, index) => loremWords[(index + offset) % loremWords.length]);
		return output.map((word, index) => {
			const start = index % 12 === 0;
			const end = index % 12 === 11 || index === output.length - 1;
			return `${start ? word[0].toUpperCase() + word.slice(1) : word}${end ? "." : ""}`;
		}).join(" ");
	};
	if (mode === "words") return paragraph(count, 0);
	return Array.from({ length: count }, (_, index) => paragraph(48, index * 7)).join("\n\n");
}

export function sortList(input, { order, trim, unique, ignoreCase, removeEmpty }) {
	if (!["asc", "desc", "original"].includes(order) || [trim, unique, ignoreCase, removeEmpty].some((value) => !["yes", "no"].includes(value))) {
		throw new Error("Unsupported list option.");
	}
	let lines = input === "" ? [] : input.split(/\r\n|\r|\n/);
	if (trim === "yes") lines = lines.map((line) => line.trim());
	if (removeEmpty === "yes") lines = lines.filter((line) => line !== "");
	const key = (line) => ignoreCase === "yes" ? line.toLowerCase() : line;
	if (unique === "yes") {
		const seen = new Set();
		lines = lines.filter((line) => {
			const value = key(line);
			if (seen.has(value)) return false;
			seen.add(value);
			return true;
		});
	}
	if (order !== "original") lines.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0) * (order === "desc" ? -1 : 1));
	return lines.join("\n");
}

export function planTimeZones(input, zoneInput) {
	const zones = zoneInput.split(/[,\n]/).map((zone) => zone.trim()).filter(Boolean);
	if (!zones.length || zones.length > 20) throw new Error("Enter between 1 and 20 IANA time zones.");
	return zones.map((zone) => convertTimestamp(input.trim(), "date", zone).split("\n")[1]).join("\n");
}
