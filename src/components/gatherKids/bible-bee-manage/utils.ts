// Shared helper to normalize mixed-type active flags across Bible Bee management tabs
export function isActiveValue(v: unknown): boolean {
	return v === true || v === 1 || String(v) === '1' || String(v) === 'true';
}
