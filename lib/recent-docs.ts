export const RECENT_DOCS_EVENT = "recent-docs:update";
const STORAGE_KEY = "collab-writer.recent-docs";
const MAX_RECENT = 12;

export type RecentDoc = {
  id: string;
  title: string;
  updatedAt: number;
};

function safeParse(value: string | null): RecentDoc[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as RecentDoc[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        typeof item === "object" &&
        typeof item?.id === "string" &&
        typeof item?.title === "string" &&
        typeof item?.updatedAt === "number",
    );
  } catch {
    return [];
  }
}

function writeRecentDocs(entries: RecentDoc[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(entries.slice(0, MAX_RECENT)),
  );
  window.dispatchEvent(new Event(RECENT_DOCS_EVENT));
}

export function getRecentDocs(): RecentDoc[] {
  if (typeof window === "undefined") return [];
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return safeParse(stored);
}

export function upsertRecentDoc(partial: Pick<RecentDoc, "id" | "title">) {
  if (typeof window === "undefined") return;
  const existing = getRecentDocs();
  const filtered = existing.filter((entry) => entry.id !== partial.id);
  const next: RecentDoc = {
    ...partial,
    updatedAt: Date.now(),
  };
  const entries = [next, ...filtered];
  writeRecentDocs(entries);
}

