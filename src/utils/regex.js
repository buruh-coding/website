export function findMatches(pattern, flags, input) {
	const regex = new RegExp(pattern, flags);
	const matches = [];
	let match;
	while ((match = regex.exec(input)) !== null) {
		matches.push({ index: match.index, value: match[0] });
		if (matches.length >= 1000 || !regex.global) break;
		if (match[0] === "") {
			const codePoint = input.codePointAt(regex.lastIndex);
			regex.lastIndex += (regex.unicode || regex.unicodeSets) && codePoint > 0xffff ? 2 : 1;
		}
	}
	return { matches, truncated: matches.length >= 1000 };
}
