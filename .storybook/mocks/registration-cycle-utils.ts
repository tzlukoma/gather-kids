/** Pure cycle sorting helpers mirrored for Storybook isolation. */
export function sortCycleIdsByStartDate(
  cycleIds: string[],
  cycleStartDates: Record<string, string>
): string[] {
  return [...cycleIds].sort((a, b) => {
    const aTime = cycleStartDates[a] ? new Date(cycleStartDates[a]).getTime() : 0;
    const bTime = cycleStartDates[b] ? new Date(cycleStartDates[b]).getTime() : 0;
    return bTime - aTime;
  });
}

export function pickExpandedCycleId(
  cycleIds: string[],
  cycleStartDates: Record<string, string>,
  activeCycleId?: string | null,
  preferredCycleId?: string | null
): string | undefined {
  if (preferredCycleId && cycleIds.includes(preferredCycleId)) return preferredCycleId;
  if (activeCycleId && cycleIds.includes(activeCycleId)) return activeCycleId;
  return sortCycleIdsByStartDate(cycleIds, cycleStartDates)[0];
}
