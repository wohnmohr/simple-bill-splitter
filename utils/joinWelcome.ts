/**
 * Groups this device joined from a link and hasn't welcomed the person into
 * yet. Kept on this device only, by local group id.
 */
const KEY = "splitbiller-join-welcome";

function read(): string[] {
	try {
		const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
	} catch {
		return [];
	}
}

function write(ids: string[]): void {
	try {
		if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids));
		else localStorage.removeItem(KEY);
	} catch {
		/* storage unavailable: no welcome card */
	}
}

export const awaitWelcome = (groupId: string) => write([...read().filter((id) => id !== groupId), groupId]);
export const needsWelcome = (groupId: string) => read().includes(groupId);
export const endWelcome = (groupId: string) => write(read().filter((id) => id !== groupId));
/** True while any of these groups still has its welcome to show (groups since deleted don't count). */
export const welcomePending = (groupIds: string[]) => read().some((id) => groupIds.includes(id));
