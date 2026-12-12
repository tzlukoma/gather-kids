import type { RegistrationCycle } from '../../src/lib/types';

export function pickActiveRegistrationCycle(
  cycles: RegistrationCycle[]
): RegistrationCycle | null {
  const activeCycles = cycles.filter((cycle) => cycle.is_active);
  if (activeCycles.length === 0) return null;
  return activeCycles.sort(
    (a, b) =>
      new Date(String((b as RegistrationCycle & { updated_at?: string }).updated_at ?? 0)).getTime() -
      new Date(String((a as RegistrationCycle & { updated_at?: string }).updated_at ?? 0)).getTime()
  )[0];
}

export function registrationCycleLabel(
  cycle: Pick<RegistrationCycle, 'name'> | null | undefined,
  fallback: string
): string {
  return cycle?.name?.trim() || fallback;
}

export const REGISTRATION_CYCLE_FALLBACK_LABEL = 'this year';

export function registrationCycleDisplayLabel(
  cycle: Pick<RegistrationCycle, 'name'> | null | undefined
): string {
  return registrationCycleLabel(cycle, REGISTRATION_CYCLE_FALLBACK_LABEL);
}

export function pickPriorRegistrationCycle(
  cycles: RegistrationCycle[],
  currentCycleId: string
): RegistrationCycle | null {
  const current = cycles.find((c) => c.cycle_id === currentCycleId);
  if (!current?.start_date) return null;
  const currentStart = new Date(current.start_date).getTime();
  const prior = cycles
    .filter((c) => c.cycle_id !== currentCycleId && c.start_date)
    .filter((c) => new Date(String(c.start_date)).getTime() < currentStart)
    .sort((a, b) => new Date(String(b.start_date)).getTime() - new Date(String(a.start_date)).getTime());
  return prior[0] ?? null;
}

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
  if (preferredCycleId && cycleIds.includes(preferredCycleId)) {
    return preferredCycleId;
  }
  if (activeCycleId && cycleIds.includes(activeCycleId)) {
    return activeCycleId;
  }
  return sortCycleIdsByStartDate(cycleIds, cycleStartDates)[0];
}
