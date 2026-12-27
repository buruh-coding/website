import { setupCopy } from "./copy";
import { decodeImage, encodeImage, MAX_IMAGE_BYTES } from "../utils/base64-image.js";
import { sanitizedSvg } from "./previews.js";

const encodeForm = document.querySelector("#image-encode-form");
const fileInput = document.querySelector("#image-file");
const format = document.querySelector("#image-format");
const encoded = document.querySelector("#image-encoded");
const encodeStatus = document.querySelector("#image-encode-status");
const encodeResult = document.querySelector("#image-encode-result");
const encodePreview = document.querySelector("#image-encode-preview");
const decodeForm = document.querySelector("#image-decode-form");
const base64Input = document.querySelector("#image-base64");
const decodeStatus = document.querySelector("#image-decode-status");
const decodeResult = document.querySelector("#image-decode-result");
const decodeInfo = document.querySelector("#image-decode-info");
const decodePreview = document.querySelector("#image-decode-preview");
const download = document.querySelector("#image-download");
let encodeVersion = 0;
let decodeVersion = 0;
let encodedImage;
let encodePreviewUrl;
let decodePreviewUrl;
let downloadUrl;

setupCopy(document.querySelector("#image-encode-copy"), () => encoded.value, encodeStatus);

function clearEncode() {
	encodeVersion++;
	if (encodePreviewUrl) URL.revokeObjectURL(encodePreviewUrl);
	encodePreviewUrl = undefined;
	encodedImage = undefined;
	encoded.value = "";
	encodePreview.removeAttribute("src");
	encodeResult.hidden = true;
	encodeStatus.textContent = "";
}

function clearDecode() {
	decodeVersion++;
	if (decodePreviewUrl) URL.revokeObjectURL(decodePreviewUrl);
	if (downloadUrl) URL.revokeObjectURL(downloadUrl);
	decodePreviewUrl = undefined;
	downloadUrl = undefined;
	decodePreview.removeAttribute("src");
	download.removeAttribute("href");
	decodeResult.hidden = true;
	decodeStatus.textContent = "";
}

async function previewUrl(image) {
	const content = image.type === "image/svg+xml"
		? sanitizedSvg(new TextDecoder("utf-8", { fatal: true }).decode(image.bytes))
		: image.bytes;
	const url = URL.createObjectURL(new Blob([content], { type: image.type }));
	try {
		const probe = new Image();
		probe.src = url;
		await probe.decode();
		return url;
	} catch {
		URL.revokeObjectURL(url);
		throw new Error("The image could not be decoded. Check that the image data is complete.");
	}
}

fileInput.addEventListener("change", clearEncode);
base64Input.addEventListener("input", clearDecode);
format.addEventListener("change", () => {
	if (encodedImage) {
		encoded.value = format.value === "base64" ? encodedImage.base64 : encodedImage.dataUrl;
		encodeStatus.textContent = "Output format updated.";
	}
});

encodeForm.addEventListener("submit", async (event) => {
	event.preventDefault();
	clearEncode();
	const version = encodeVersion;
	try {
		const file = fileInput.files?.[0];
		if (!file) throw new Error("Choose an image file.");
		if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be at most 10 MiB.");
		const image = encodeImage(new Uint8Array(await file.arrayBuffer()));
		const url = await previewUrl(image);
		if (version !== encodeVersion) {
			URL.revokeObjectURL(url);
			return;
		}
		encodedImage = image;
		encodePreviewUrl = url;
		encodePreview.src = url;
		encoded.value = format.value === "base64" ? image.base64 : image.dataUrl;
		encodeResult.hidden = false;
		encodeStatus.textContent = "Image encoded.";
	} catch (error) {
		if (version === encodeVersion) encodeStatus.textContent = `Could not encode image: ${error instanceof Error ? error.message : String(error)}`;
	}
});

decodeForm.addEventListener("submit", async (event) => {
	event.preventDefault();
	clearDecode();
	const version = decodeVersion;
	try {
		const image = decodeImage(base64Input.value);
		const url = await previewUrl(image);
		if (version !== decodeVersion) {
			URL.revokeObjectURL(url);
			return;
		}
		decodePreviewUrl = url;
		downloadUrl = URL.createObjectURL(new Blob([image.bytes], { type: image.type }));
		decodePreview.src = url;
		download.href = downloadUrl;
		download.download = `decoded-image.${image.extension}`;
		decodeInfo.textContent = `${image.type} · ${image.bytes.length.toLocaleString()} bytes`;
		decodeResult.hidden = false;
		decodeStatus.textContent = "Image decoded.";
	} catch (error) {
		if (version === decodeVersion) decodeStatus.textContent = `Could not decode image: ${error instanceof Error ? error.message : String(error)}`;
	}
});
