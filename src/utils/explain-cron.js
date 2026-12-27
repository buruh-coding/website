import { CronExpressionParser } from "cron-parser";
import cronstrue from "cronstrue";

export function explainCron(input) {
	const fields = input.trim().split(/\s+/);
	if (fields.length !== 5 || fields.some((field) => !/^[\d*,/-]+$/.test(field))) {
		throw new Error("Enter five numeric fields using *, commas, ranges, or steps.");
	}

	const expression = fields.join(" ");
	const parsed = CronExpressionParser.parse(expression);
	const describe = (value) => cronstrue.toString(value, {
		throwExceptionOnParseError: true,
		use24HourTimeFormat: true,
	});

	if (!parsed.fields.dayOfMonth.isWildcard && !parsed.fields.dayOfWeek.isWildcard) {
		const monthDay = [...fields];
		const weekDay = [...fields];
		monthDay[4] = "*";
		weekDay[2] = "*";
		return `Either: ${describe(monthDay.join(" "))}; or: ${describe(weekDay.join(" "))}.`;
	}
	return `${describe(expression)}.`;
}
