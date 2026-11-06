const STORAGE_KEY = "demo-project:profile-views";

export type ProfileViewCounts = Record<number, number>;

export function readProfileViewCounts(): ProfileViewCounts {
  try {
    const rawValue = window.sessionStorage.getItem(STORAGE_KEY);
    if (!rawValue) return {};

    const parsed: unknown = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([, value]) => typeof value === "number" && Number.isFinite(value) && value >= 0,
      ),
    ) as ProfileViewCounts;
  } catch {
    return {};
  }
}

export function incrementProfileView(userId: number): ProfileViewCounts {
  const counts = readProfileViewCounts();
  const nextCounts = { ...counts, [userId]: (counts[userId] ?? 0) + 1 };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextCounts));
  } catch {
    // The in-memory page state still reflects the view if storage is unavailable.
  }

  return nextCounts;
}

export function removeProfileViews(userIds: number[]): void {
  if (userIds.length === 0) return;

  const counts = readProfileViewCounts();
  for (const userId of userIds) delete counts[userId];

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
  } catch {
    // Ignore storage failures; deletion of the user itself has already succeeded.
  }
}
