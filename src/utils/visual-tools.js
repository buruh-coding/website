function hex(input) {
	const value = input.trim();
	if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) throw new Error("Use a #RGB or #RRGGBB color.");
	return value.toLowerCase();
}

function number(input, label) {
	if (input.trim() === "" || !Number.isFinite(Number(input)) || Math.abs(Number(input)) > 10000) {
		throw new Error(`${label} must be a finite number between -10000 and 10000.`);
	}
	return Number(input);
}

export function makeGradient(start, end, angle) {
	return `linear-gradient(${number(angle, "Angle")}deg, ${hex(start)}, ${hex(end)})`;
}

export function makeShadow(x, y, blur, spread, color, inset) {
	const radius = number(blur, "Blur radius");
	if (radius < 0) throw new Error("Blur radius cannot be negative.");
	if (!["yes", "no"].includes(inset)) throw new Error("Unsupported shadow position.");
	return `${inset === "yes" ? "inset " : ""}${number(x, "Horizontal offset")}px ${number(y, "Vertical offset")}px ${radius}px ${number(spread, "Spread radius")}px ${hex(color)}`;
}
