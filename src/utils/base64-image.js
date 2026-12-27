export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function identifyImage(bytes) {
	if (!(bytes instanceof Uint8Array) || bytes.length === 0) throw new Error("Choose a non-empty image.");
	if (bytes.length > MAX_IMAGE_BYTES) throw new Error("Images must be at most 10 MiB.");
	const starts = (signature) => signature.every((value, index) => bytes[index] === value);
	if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { type: "image/png", extension: "png" };
	if (starts([0xff, 0xd8, 0xff])) return { type: "image/jpeg", extension: "jpg" };
	if (starts([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) || starts([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])) return { type: "image/gif", extension: "gif" };
	if (starts([0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
		return { type: "image/webp", extension: "webp" };
	}
	let text;
	try {
		text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
	} catch {
		throw new Error("Unsupported image. Use PNG, JPEG, GIF, WebP, or UTF-8 SVG.");
	}
	if (/<!DOCTYPE/i.test(text)) throw new Error("SVG document types are not supported.");
	if (/^(?:\s|<\?xml\s[\s\S]*?\?>|<!--[\s\S]*?-->)*<svg(?:\s|\/?>)/i.test(text)) {
		return { type: "image/svg+xml", extension: "svg" };
	}
	throw new Error("Unsupported image. Use PNG, JPEG, GIF, WebP, or UTF-8 SVG.");
}

export function encodeImage(bytes) {
	const { type, extension } = identifyImage(bytes);
	const chunks = [];
	for (let offset = 0; offset < bytes.length; offset += 8192) {
		chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
	}
	const base64 = btoa(chunks.join(""));
	return { bytes, type, extension, base64, dataUrl: `data:${type};base64,${base64}` };
}

export function decodeImage(input) {
	if (input.length > 4 * Math.ceil(MAX_IMAGE_BYTES / 3) + 1024 * 1024) throw new Error("Base64 input is too large; images must be at most 10 MiB.");
	let value = input.trim();
	let declaredType;
	if (/^data:/i.test(value)) {
		const match = value.match(/^data:([^;,]*)(?:;charset=[a-z0-9._-]+)?;base64,([\s\S]*)$/i);
		if (!match) throw new Error("Enter a Base64 data URL or a raw Base64 string.");
		declaredType = match[1].toLowerCase().replace(/^image\/jpg$/, "image/jpeg");
		value = match[2];
	}
	value = value.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
	if (!/^[a-z0-9+/]+={0,2}$/i.test(value) || value.length % 4 === 1 || (value.includes("=") && value.length % 4 !== 0)) {
		throw new Error("Enter valid Base64 image data.");
	}
	if (value.length > 4 * Math.ceil(MAX_IMAGE_BYTES / 3)) throw new Error("Images must be at most 10 MiB.");
	value = value.padEnd(Math.ceil(value.length / 4) * 4, "=");
	let binary;
	try {
		binary = atob(value);
	} catch {
		throw new Error("Enter valid Base64 image data.");
	}
	const result = encodeImage(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
	if (declaredType && declaredType !== result.type) throw new Error(`Data URL type ${declaredType} does not match the detected ${result.type} image.`);
	return result;
}
