import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decodeImage, encodeImage, MAX_IMAGE_BYTES } from "../src/utils/base64-image.js";

test("image Base64 round-trips original PNG bytes as a data URL and raw Base64", () => {
	const bytes = new Uint8Array(readFileSync(new URL("../public/favicon.png", import.meta.url)));
	const encoded = encodeImage(bytes);
	assert.equal(encoded.type, "image/png");
	assert.match(encoded.dataUrl, /^data:image\/png;base64,/);
	assert.deepEqual(decodeImage(encoded.dataUrl).bytes, bytes);
	const urlSafe = encoded.base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	assert.deepEqual(decodeImage(` \n${urlSafe}\n`).bytes, bytes);
});

test("SVG encoding preserves UTF-8 bytes and supports charset data URLs", () => {
	const bytes = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><text>Halo 👋</text></svg>');
	const encoded = encodeImage(bytes);
	assert.equal(encoded.type, "image/svg+xml");
	assert.deepEqual(decodeImage(`data:image/svg+xml;charset=utf-8;base64,${encoded.base64}`).bytes, bytes);
});

test("rejects malformed, mislabeled, unsupported, or oversized input", () => {
	const png = encodeImage(new Uint8Array(readFileSync(new URL("../public/favicon.png", import.meta.url))));
	assert.throws(() => decodeImage("not base64!"), /valid Base64/);
	assert.throws(() => decodeImage(`data:image/jpeg;base64,${png.base64}`), /does not match/);
	assert.throws(() => decodeImage("data:text/plain,hello"), /Base64 data URL/);
	assert.throws(() => encodeImage(new TextEncoder().encode("not an image")), /Unsupported image/);
	assert.throws(() => encodeImage(new TextEncoder().encode('<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg"/>')), /document types/);
	assert.throws(() => encodeImage(new Uint8Array(MAX_IMAGE_BYTES + 1)), /10 MiB/);
});
