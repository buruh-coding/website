function parseColor(input) {
	const value = input.trim();
	const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
	if (hex) {
		const digits = hex[1].length === 3 ? [...hex[1]].map((digit) => digit + digit).join("") : hex[1];
		return [0, 2, 4].map((offset) => parseInt(digits.slice(offset, offset + 2), 16));
	}
	const rgb = value.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
	if (rgb) {
		const channels = rgb.slice(1).map(Number);
		if (channels.some((channel) => channel > 255)) throw new Error("RGB channels must be between 0 and 255.");
		return channels;
	}
	const hsl = value.match(/^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i);
	if (hsl) {
		const components = hsl.slice(1).map(Number);
		if (components.some((component) => !Number.isFinite(component))) throw new Error("HSL values must be finite.");
		const hue = ((components[0] % 360) + 360) % 360;
		const saturation = components[1] / 100;
		const lightness = components[2] / 100;
		if (saturation > 1 || lightness > 1) throw new Error("HSL saturation and lightness must be between 0% and 100%.");
		const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
		const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
		const m = lightness - chroma / 2;
		const channels = hue < 60 ? [chroma, x, 0] : hue < 120 ? [x, chroma, 0] : hue < 180 ? [0, chroma, x] : hue < 240 ? [0, x, chroma] : hue < 300 ? [x, 0, chroma] : [chroma, 0, x];
		return channels.map((channel) => Math.round((channel + m) * 255));
	}
	throw new Error("Use #RGB, #RRGGBB, rgb(r, g, b), or hsl(h, s%, l%).");
}

function toHsl(channels) {
	const [r, g, b] = channels.map((channel) => channel / 255);
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const delta = max - min;
	const lightness = (max + min) / 2;
	const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
	let hue = 0;
	if (delta) {
		if (max === r) hue = ((g - b) / delta) % 6;
		else if (max === g) hue = (b - r) / delta + 2;
		else hue = (r - g) / delta + 4;
		hue = (hue * 60 + 360) % 360;
	}
	const rounded = (number) => Math.round(number * 10) / 10;
	return [rounded(hue), rounded(saturation * 100), rounded(lightness * 100)];
}

export function convertColor(input) {
	const rgb = parseColor(input);
	const hex = `#${rgb.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
	const [h, s, l] = toHsl(rgb);
	return `HEX: ${hex}\nRGB: rgb(${rgb.join(", ")})\nHSL: hsl(${h}, ${s}%, ${l}%)`;
}

export function checkContrast(foreground, background) {
	const luminance = (input) => {
		const values = parseColor(input).map((channel) => {
			const value = channel / 255;
			return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
	};
	const values = [luminance(foreground), luminance(background)];
	const ratio = (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
	const result = (threshold) => ratio >= threshold ? "Pass" : "Fail";
	return `Contrast ratio: ${ratio.toFixed(2)}:1\nWCAG AA normal text (4.5:1): ${result(4.5)}\nWCAG AA large text (3:1): ${result(3)}\nWCAG AAA normal text (7:1): ${result(7)}\nWCAG AAA large text (4.5:1): ${result(4.5)}`;
}

export function convertCssUnits(input, unit, root, element) {
	if ([input, root, element].some((value) => value.trim() === "" || !Number.isFinite(Number(value)))) throw new Error("Enter finite numeric values.");
	const amount = Number(input);
	const rootSize = Number(root);
	const elementSize = Number(element);
	if (rootSize <= 0 || elementSize <= 0) throw new Error("Font sizes must be greater than zero.");
	const factors = { px: 1, rem: rootSize, em: elementSize };
	if (!Object.hasOwn(factors, unit)) throw new Error("Unsupported unit.");
	const px = amount * factors[unit];
	const results = [px, px / rootSize, px / elementSize];
	if (results.some((value) => !Number.isFinite(value))) throw new Error("Values are outside the supported numeric range.");
	const format = (value) => Number(value.toPrecision(12)).toString();
	return `${format(results[0])} px\n${format(results[1])} rem\n${format(results[2])} em`;
}
