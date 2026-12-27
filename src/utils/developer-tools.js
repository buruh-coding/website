import { diffLines } from "diff";

export function convertTimestamp(input, mode, zone) {
	let milliseconds;
	if (mode === "date") {
		const match = input.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:\d{2})$/i);
		if (!match) throw new Error("Use an ISO date with Z or an explicit offset, for example 2024-01-01T12:00:00Z.");
		const [, year, month, day, hour, minute, second = "0"] = match;
		const numericYear = Number(year);
		const leapYear = numericYear % 4 === 0 && (numericYear % 100 !== 0 || numericYear % 400 === 0);
		const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][Number(month) - 1];
		if (Number(month) < 1 || Number(month) > 12 || Number(day) < 1 || Number(day) > daysInMonth || Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) {
			throw new Error("Invalid calendar date or time.");
		}
		milliseconds = Date.parse(input);
	} else if (mode === "seconds" || mode === "milliseconds") {
		const value = input.trim();
		if (!/^-?\d+(?:\.\d+)?$/.test(value) || value.length > 30) throw new Error("Enter a numeric timestamp.");
		const negative = value.startsWith("-");
		const [whole, fraction = ""] = (negative ? value.slice(1) : value).split(".");
		const precision = mode === "seconds" ? 3 : 0;
		if (/[^0]/.test(fraction.slice(precision))) throw new Error("Timestamps must resolve to whole milliseconds.");
		const units = BigInt(whole) * (mode === "seconds" ? 1000n : 1n) + BigInt(fraction.slice(0, precision).padEnd(precision, "0") || "0");
		milliseconds = Number(negative ? -units : units);
	} else {
		throw new Error("Unsupported input format.");
	}
	if (!Number.isFinite(milliseconds) || Math.abs(milliseconds) > 8640000000000000) throw new Error("Timestamp is outside the supported date range.");
	const date = new Date(milliseconds);
	let local;
	try {
		local = new Intl.DateTimeFormat("en-GB", { timeZone: zone, dateStyle: "full", timeStyle: "long" }).format(date);
	} catch (error) {
		if (error instanceof RangeError) throw new Error("Enter a valid IANA timezone, such as Asia/Jakarta.");
		throw error;
	}
	const absoluteMs = BigInt(Math.abs(milliseconds));
	const fraction = (absoluteMs % 1000n).toString().padStart(3, "0").replace(/0+$/, "");
	const seconds = `${milliseconds < 0 ? "-" : ""}${absoluteMs / 1000n}${fraction ? `.${fraction}` : ""}`;
	return `UTC: ${date.toISOString()}\n${zone}: ${local}\nUnix seconds: ${seconds}\nUnix milliseconds: ${milliseconds}`;
}

export function convertBase64(input, mode) {
	if (mode === "encode") {
		const bytes = new TextEncoder().encode(input);
		let binary = "";
		for (const byte of bytes) binary += String.fromCharCode(byte);
		return btoa(binary);
	}
	if (mode !== "decode") throw new Error("Unsupported action.");
	const value = input.replace(/\s/g, "");
	if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) throw new Error("Enter valid padded Base64.");
	const binary = atob(value);
	try {
		return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
	} catch {
		throw new Error("The decoded bytes are not valid UTF-8 text.");
	}
}

export function convertUrl(input, mode) {
	if (mode === "encode") return encodeURIComponent(input);
	if (mode === "decode") return decodeURIComponent(input);
	if (mode !== "inspect") throw new Error("Unsupported action.");
	const url = new URL(input);
	return JSON.stringify({
		href: url.href, origin: url.origin, protocol: url.protocol, hostname: url.hostname,
		port: url.port, pathname: url.pathname, query: [...url.searchParams.entries()], hash: url.hash,
	}, null, 2);
}

function lines(value) {
	const result = value.split("\n");
	if (result.at(-1) === "") result.pop();
	return result.map((line) => line.endsWith("\r") ? line.slice(0, -1) : line);
}

export function compareText(before, after) {
	if ([before, after].some((value) => value.length > 50000 || value.split("\n").length > 1000)) {
		throw new Error("Each input must be at most 50,000 characters and 1,000 lines.");
	}
	const changes = diffLines(before, after);
	const rows = [];
	let removed = [];
	let added = [];
	const flush = () => {
		for (let i = 0; i < Math.max(removed.length, added.length); i++) {
			rows.push({ left: removed[i] ?? "", right: added[i] ?? "", leftKind: i < removed.length ? "removed" : "", rightKind: i < added.length ? "added" : "" });
		}
		removed = [];
		added = [];
	};
	for (const change of changes) {
		const current = lines(change.value);
		if (change.removed) removed.push(...current);
		else if (change.added) added.push(...current);
		else {
			flush();
			for (const line of current) rows.push({ left: line, right: line, leftKind: "", rightKind: "" });
		}
	}
	flush();
	return rows;
}
