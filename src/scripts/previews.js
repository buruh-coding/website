import DOMPurify from "dompurify";
import { Marked } from "marked";

const escapeHtml = (input) => input.replace(/[&<>"']/g, (char) => ({
	"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export function markdownHtml(input) {
	const parser = new Marked({
		renderer: {
			html({ text }) { return escapeHtml(text); },
			image({ text }) { return escapeHtml(text); },
		},
	});
	const html = parser.parse(input);
	return DOMPurify.sanitize(html, {
		USE_PROFILES: { html: true },
		FORBID_TAGS: ["img", "iframe", "style", "link", "form", "input", "button", "video", "audio", "source"],
		FORBID_ATTR: ["style"],
	});
}

export function sanitizedSvg(input) {
	if (/<!DOCTYPE/i.test(input)) throw new Error("SVG document types are not supported.");
	const document = new DOMParser().parseFromString(input, "image/svg+xml");
	const root = document.documentElement;
	if (root.localName !== "svg" || root.namespaceURI !== "http://www.w3.org/2000/svg" || document.querySelector("parsererror")) {
		throw new Error("Enter valid SVG markup with an SVG root element.");
	}
	const forbidden = new Set(["script", "style", "foreignobject", "image", "feimage", "a", "animate", "animatemotion", "animatetransform", "set"]);
	for (const element of [...root.querySelectorAll("*")]) {
		if (forbidden.has(element.localName.toLowerCase())) element.remove();
	}
	for (const element of [root, ...root.querySelectorAll("*")]) {
		for (const attribute of [...element.attributes]) {
			const name = attribute.name.toLowerCase();
			const value = attribute.value.trim();
			const localReference = /^#[\w:.-]+$/.test(value);
			const localUrl = /^url\(\s*['"]?#[\w:.-]+['"]?\s*\)$/i.test(value);
			if (name.startsWith("on") || ["style", "src", "srcset", "xml:base"].includes(name) ||
				(name.endsWith("href") && !localReference) || (/url\s*\(/i.test(value) && !localUrl)) {
				element.removeAttributeNode(attribute);
			}
		}
	}
	const serialized = new XMLSerializer().serializeToString(root);
	return DOMPurify.sanitize(serialized, {
		USE_PROFILES: { svg: true, svgFilters: true },
		FORBID_TAGS: [...forbidden],
		FORBID_ATTR: ["style"],
	});
}
