import { createContext, useContext } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fn } from 'storybook/test';
import {
  activeCheckInEvents,
  eventNameLookup,
  FALLBACK_CHECK_IN_EVENTS,
} from '@/lib/check-in-events';
import type { DashboardData, Scenario } from '../dashboard/fixtures';
import type {
  DoorFixtureData,
  FeatureScenario,
  IncidentsFixtureData,
} from '../features/fixtures';
import type {
  BibleBeeFixtureData,
  BibleBeeScenario,
  GuardianFixtureData,
} from '../features/guardian-biblebee-fixtures';
import {
  syntheticAdminEssayPrompts,
  syntheticAdminScriptures,
  syntheticDivisions,
  type EventsFixtureData,
  type MinistriesFixtureData,
} from '../features/staff-and-reg-fixtures';
import {
  syntheticBibleBeeProgressRows,
  type SyntheticAuthUser,
  type SyntheticLeaderDetail,
} from '../features/remaining-legacy-fixtures';
import type { HouseholdListItem } from './dal';
import type { BrandingSettings, LeaderProfile } from '../../src/lib/types';
import { syntheticChildren } from '../features/fixtures';
import { serviceDay } from '../fixtures';

// Keep DashboardScenario export name for compatibility with existing dashboard preview
export const DashboardScenario = createContext<Scenario>('Populated');
export const FeatureScenarioContext = createContext<FeatureScenario>('Populated');
export const BibleBeeScenarioContext = createContext<BibleBeeScenario>('Populated');
export const UseEventsEndpointContext = createContext<boolean>(false);
export const UseMinistriesEndpointContext = createContext<boolean>(false);

const dashboardKey = (scenario: Scenario) => ['storybook-dashboard', scenario] as const;
const doorKey = (scenario: FeatureScenario) => ['storybook-door', scenario] as const;
const incidentsKey = (scenario: FeatureScenario) => ['storybook-incidents', scenario] as const;
const guardianKey = (scenario: FeatureScenario) => ['storybook-guardian', scenario] as const;
const bibleBeeKey = (scenario: BibleBeeScenario) => ['storybook-bible-bee', scenario] as const;
const eventsKey = (scenario: FeatureScenario) => ['storybook-events', scenario] as const;
const ministriesKey = (scenario: FeatureScenario) => ['storybook-ministries', scenario] as const;

async function mockRequest(path: string, options?: RequestInit) {
  if (!navigator.serviceWorker.controller) {
    throw new Error('Storybook requires an active mock service worker');
  }
  const response = await fetch(path, options);
  if (!response.ok) throw new Error('Synthetic mock failure');
  return response.json();
}

// --- Dashboard hooks ---
function useDashboardData() {
  const scenario = useContext(DashboardScenario);
  return useQuery<DashboardData>({
    queryKey: dashboardKey(scenario),
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/dashboard?scenario=${scenario}`, { signal }),
  });
}

export function useUnacknowledgedIncidents() {
  const query = useDashboardData();
  return { ...query, data: query.data?.incidents };
}

export function useCheckedInCount(_date: string) {
  const query = useDashboardData();
  return { ...query, data: query.data?.checkedInCount };
}

export function useRegistrationStats() {
  const query = useDashboardData();
  return { ...query, data: query.data?.registration };
}

export const acknowledge = fn((id: string) =>
  mockRequest('/__storybook__/dashboard/acknowledge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ incident_id: id }),
  })
);

export function useAcknowledgeIncident() {
  const dashScenario = useContext(DashboardScenario);
  const featScenario = useContext(FeatureScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: acknowledge,
    onSuccess: (_result, id) => {
      client.setQueryData<DashboardData>(
        dashboardKey(dashScenario),
        (data) =>
          data && {
            ...data,
            incidents: data.incidents.filter((incident) => incident.incident_id !== id),
          }
      );
      client.setQueryData<IncidentsFixtureData>(
        incidentsKey(featScenario),
        (data) =>
          data && {
            ...data,
            incidents: data.incidents.map((incident) =>
              incident.incident_id === id
                ? { ...incident, admin_acknowledged_at: '2026-12-06T16:00:00Z' }
                : incident
            ),
          }
      );
    },
  });
}

// --- Door Check-In hooks ---
function useDoorData() {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<DoorFixtureData>({
    queryKey: doorKey(scenario),
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/door?scenario=${scenario}`, { signal }),
  });
}

export function useChildrenForActiveCycle() {
  const query = useDoorData();
  return { ...query, data: query.data?.children };
}

export function useAttendance(_date: string) {
  const query = useDoorData();
  return { ...query, data: query.data?.attendance };
}

export function useGuardians() {
  const query = useDoorData();
  return { ...query, data: query.data?.guardians };
}

export function useHouseholds() {
  const query = useDoorData();
  return { ...query, data: query.data?.households };
}

export function useEmergencyContacts() {
  const query = useDoorData();
  return { ...query, data: query.data?.emergencyContacts };
}

export function useIncidents(_date?: string) {
  const query = useDoorData();
  return { ...query, data: query.data?.incidents };
}

function useEventsBundle(enabled: boolean) {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<EventsFixtureData>({
    queryKey: eventsKey(scenario),
    enabled,
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/events?scenario=${scenario}`, { signal }),
  });
}

export function useCheckInEvents() {
  const scenario = useContext(FeatureScenarioContext);
  const useEventsEndpoint = useContext(UseEventsEndpointContext);
  const doorQuery = useQuery<DoorFixtureData>({
    queryKey: doorKey(scenario),
    enabled: !useEventsEndpoint,
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/door?scenario=${scenario}`, { signal }),
  });
  const eventsQuery = useEventsBundle(useEventsEndpoint);
  const query = useEventsEndpoint ? eventsQuery : doorQuery;
  const persisted = query.isSuccess && Array.isArray(query.data?.events);
  const allEvents = persisted ? query.data!.events : FALLBACK_CHECK_IN_EVENTS;
  return {
    events: activeCheckInEvents(allEvents),
    allEvents,
    isPersisted: persisted,
    nameOf: eventNameLookup(allEvents),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}

export const checkInAction = fn((args: { childId: string; eventId: string; userId: string }) =>
  mockRequest('/__storybook__/door/check-in', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
);

export function useCheckInMutation() {
  const scenario = useContext(FeatureScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: checkInAction,
    onSuccess: (_res, { childId, eventId, userId }) => {
      client.setQueryData<DoorFixtureData>(doorKey(scenario), (data) =>
        data
          ? {
              ...data,
              attendance: [
                ...data.attendance,
                {
                  attendance_id: `att_sb_${childId}`,
                  event_id: eventId,
                  child_id: childId,
                  date: serviceDay,
                  check_in_at: '2026-12-06T16:00:00Z',
                  checked_in_by: userId,
                },
              ],
            }
          : data
      );
    },
  });
}

export const checkOutAction = fn(
  (args: {
    attendanceId: string;
    verifier: { method: 'PIN' | 'other'; value: string; pickedUpBy?: string };
  }) =>
    mockRequest('/__storybook__/door/check-out', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    })
);

export function useCheckOutMutation() {
  const scenario = useContext(FeatureScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: checkOutAction,
    onSuccess: (_res, { attendanceId }) => {
      client.setQueryData<DoorFixtureData>(doorKey(scenario), (data) =>
        data
          ? {
              ...data,
              attendance: data.attendance.map((a) =>
                a.attendance_id === attendanceId
                  ? { ...a, check_out_at: '2026-12-06T16:00:00Z' }
                  : a
              ),
            }
          : data
      );
    },
  });
}

export const transferAction = fn((args: { attendanceId: string; toEventId: string }) =>
  mockRequest('/__storybook__/door/transfer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
);

export function useTransferCheckInMutation() {
  const scenario = useContext(FeatureScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: transferAction,
    onSuccess: (_res, { attendanceId, toEventId }) => {
      client.setQueryData<DoorFixtureData>(doorKey(scenario), (data) =>
        data
          ? {
              ...data,
              attendance: data.attendance.map((a) =>
                a.attendance_id === attendanceId ? { ...a, event_id: toEventId } : a
              ),
            }
          : data
      );
    },
  });
}

export function useUpdateChildPhotoMutation() {
  return useMutation({
    mutationFn: fn(async () => ({ ok: true })),
  });
}

// --- Incidents hooks ---
function useIncidentsBundle() {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<IncidentsFixtureData>({
    queryKey: incidentsKey(scenario),
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/incidents?scenario=${scenario}`, { signal }),
  });
}

export function useIncidentsForUser(_user: unknown) {
  const query = useIncidentsBundle();
  return { ...query, data: query.data?.incidents };
}

function useMinistriesBundle(enabled: boolean) {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<MinistriesFixtureData>({
    queryKey: ministriesKey(scenario),
    enabled,
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/ministries?scenario=${scenario}`, { signal }),
  });
}

export function useMinistries(_isActive?: boolean) {
  const scenario = useContext(FeatureScenarioContext);
  const useMinistriesEndpoint = useContext(UseMinistriesEndpointContext);
  const incidentsQuery = useQuery<IncidentsFixtureData>({
    queryKey: incidentsKey(scenario),
    enabled: !useMinistriesEndpoint,
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/incidents?scenario=${scenario}`, { signal }),
  });
  const ministriesQuery = useMinistriesBundle(useMinistriesEndpoint);
  const query = useMinistriesEndpoint ? ministriesQuery : incidentsQuery;
  return { ...query, data: query.data?.ministries };
}

export function useRegistrationCycles(_isActive?: boolean) {
  const query = useIncidentsBundle();
  return { ...query, data: query.data?.cycles };
}

export function useIncidentMinistryScope(_cycleId?: string) {
  const query = useIncidentsBundle();
  return { ...query, data: query.data?.ministryEnrollments };
}

export function useCheckedInChildren(_date?: string) {
  const query = useIncidentsBundle();
  return {
    ...query,
    data: query.data
      ? query.data.children.filter((c) => query.data!.checkedInChildIds.includes(c.child_id))
      : undefined,
  };
}

// --- Guardian Household hooks ---
function useGuardianBundle() {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<GuardianFixtureData>({
    queryKey: guardianKey(scenario),
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/guardian?scenario=${scenario}`, { signal }),
  });
}

export function useHouseholdProfile(_householdId?: string) {
  const query = useGuardianBundle();
  return { ...query, data: query.data?.profile };
}

export function useHousehold(_householdId?: string) {
  const query = useGuardianBundle();
  return { ...query, data: query.data?.profile.household };
}

export function useHouseholdAttendance(_householdId?: string, _date?: string) {
  const query = useGuardianBundle();
  return { ...query, data: query.data?.attendance };
}

// Household editing & user-association mutations (no-op stubs returning synthetic ok)
function useNoopMutation<TArgs = unknown>() {
  return useMutation({
    mutationFn: fn(async (_args: TArgs) => ({ ok: true })),
  });
}

export const useRemoveGuardian = () => useNoopMutation();
export const useSoftDeleteChild = () => useNoopMutation();
export const useReactivateChild = () => useNoopMutation();
export const useAddGuardian = () => useNoopMutation();
export const useUpdateGuardian = () => useNoopMutation();
export const useUpdateEmergencyContact = () => useNoopMutation();
export const useAddChild = () => useNoopMutation();
export const useUpdateChild = () => useNoopMutation();
export const useUpdateHousehold = () => useNoopMutation();
export const useAddChildEnrollment = () => useNoopMutation();
export const useRemoveChildEnrollment = () => useNoopMutation();
export const useUpdateChildEnrollmentFields = () => useNoopMutation();

export function useHouseholdUser(_householdId?: string) {
  return {
    data: {
      user_id: 'user_synthetic_guardian',
      email: 'guardian.synthetic@example.test',
      name: 'Taylor Synthetic',
    },
    isLoading: false,
    error: null,
  };
}

export function useAvailableUsers() {
  return {
    data: [
      {
        user_id: 'user_synthetic_guardian',
        email: 'guardian.synthetic@example.test',
        name: 'Taylor Synthetic',
      },
    ],
    isLoading: false,
    error: null,
  };
}

export const useUpdateHouseholdUser = () => useNoopMutation();

// --- Bible Bee Household hooks ---
function useBibleBeeBundle() {
  const scenario = useContext(BibleBeeScenarioContext);
  return useQuery<BibleBeeFixtureData>({
    queryKey: bibleBeeKey(scenario),
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/bible-bee?scenario=${scenario}`, { signal }),
  });
}

export function useChild(_childId?: string) {
  const query = useBibleBeeBundle();
  return { ...query, data: query.data?.child };
}

export function useBibleBeeCycles() {
  const query = useBibleBeeBundle();
  return { ...query, data: query.data?.cycles };
}

export function useChildEnrollments(_childId?: string) {
  const query = useBibleBeeBundle();
  return { ...query, data: query.data?.enrollments };
}

export function useStudentAssignmentsQuery(_childId?: string, _cycleId?: string) {
  const query = useBibleBeeBundle();
  return {
    ...query,
    data: query.data
      ? {
          scriptures: query.data.scriptures,
          essays: query.data.essays,
        }
      : undefined,
  };
}

export function useBibleBeeStats(_childId?: string, _cycleId?: string) {
  const query = useBibleBeeBundle();
  const bundle = query.data;
  if (!bundle) {
    return { ...query, data: undefined };
  }

  const { scriptures, essays, divisionName, requiredScriptures } = bundle;
  const essayAssigned = essays.length > 0;
  const essaySummary =
    essays.length > 0 && scriptures.length === 0
      ? {
          count: essays.length,
          submitted: essays.filter((e) => e.status === 'submitted').length,
          pending: essays.filter((e) => e.status !== 'submitted').length,
        }
      : null;

  if (scriptures.length === 0 && essays.length === 0) {
    return {
      ...query,
      data: {
        bbStats: null,
        essaySummary: null,
        divisionEssayPrompts: [],
      },
    };
  }

  const completed = scriptures
    .filter((s) => s.status === 'completed')
    .reduce((sum, s) => sum + (s.counts_for || 1), 0);
  const required = requiredScriptures || scriptures.length;
  const percentDone = required > 0 ? Math.min(100, Math.round((completed / required) * 100)) : 0;
  const bonus = Math.max(0, completed - required);

  return {
    ...query,
    data: {
      bbStats: {
        requiredScriptures: required,
        completedScriptures: completed,
        percentDone,
        bonus,
        division: {
          name: divisionName,
          min_grade: essayAssigned ? 7 : 3,
          max_grade: essayAssigned ? 12 : 6,
        },
        essayAssigned,
      },
      essaySummary,
      divisionEssayPrompts: essays.map((e) => e.essayPrompt).filter(Boolean),
    },
  };
}

export const toggleScriptureAction = fn((args: { id: string; complete: boolean }) =>
  mockRequest('/__storybook__/bible-bee/toggle', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
);

export function useToggleScriptureMutation(_childId?: string, _cycleId?: string) {
  const scenario = useContext(BibleBeeScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: toggleScriptureAction,
    onSuccess: (_res, { id, complete }) => {
      client.setQueryData<BibleBeeFixtureData>(bibleBeeKey(scenario), (data) =>
        data
          ? {
              ...data,
              scriptures: data.scriptures.map((s) =>
                s.id === id
                  ? {
                      ...s,
                      status: complete ? 'completed' : 'not_started',
                      completedAt: complete ? '2026-12-06T16:00:00Z' : undefined,
                    }
                  : s
              ),
            }
          : data
      );
    },
  });
}

export const submitEssayAction = fn((args: { bibleBeeCycleId: string }) =>
  mockRequest('/__storybook__/bible-bee/submit-essay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
);

export function useSubmitEssayMutation(_childId?: string, _cycleId?: string) {
  const scenario = useContext(BibleBeeScenarioContext);
  const client = useQueryClient();
  return useMutation({
    mutationFn: submitEssayAction,
    onSuccess: () => {
      client.setQueryData<BibleBeeFixtureData>(bibleBeeKey(scenario), (data) =>
        data
          ? {
              ...data,
              essays: data.essays.map((e) => ({
                ...e,
                status: 'submitted',
                submitted_at: '2026-12-06T16:00:00Z',
              })),
            }
          : data
      );
    },
  });
}

// --- Events Admin hooks ---
export function useEventUsage() {
  const query = useEventsBundle(true);
  return { ...query, data: query.data?.usage };
}

export const useCreateCheckInEvent = () => useNoopMutation();
export const useRenameCheckInEvent = () => useNoopMutation();
export const useSetCheckInEventArchived = () => useNoopMutation();
export const useDeleteCheckInEvent = () => useNoopMutation();

// --- Ministries Admin hooks ---
export function useMinistryGroups() {
  const query = useMinistriesBundle(true);
  return { ...query, data: query.data?.groups };
}

export function useMinistriesInGroup(_groupId?: string) {
  const query = useMinistriesBundle(true);
  return { ...query, data: query.data?.ministries?.slice(0, 2) ?? [] };
}

export function useGroupsForMinistry(_ministryId?: string) {
  const query = useMinistriesBundle(true);
  return { ...query, data: query.data?.groups?.slice(0, 1) ?? [] };
}

export const useCreateMinistry = () => useNoopMutation();
export const useUpdateMinistry = () => useNoopMutation();
export const useDeleteMinistry = () => useNoopMutation();
export const useCreateMinistryGroup = () => useNoopMutation();
export const useUpdateMinistryGroup = () => useNoopMutation();
export const useDeleteMinistryGroup = () => useNoopMutation();

// --- Bible Bee Manage Admin hooks ---
export function useDivisionsForCycle(cycleId?: string) {
  return {
    data: cycleId ? syntheticDivisions : [],
    isLoading: false,
    error: null,
    refetch: fn(),
  };
}

export function useEssayPromptsForCycle(cycleId?: string) {
  return {
    data: cycleId ? syntheticAdminEssayPrompts : [],
    isLoading: false,
    error: null,
    refetch: fn(),
  };
}

export function useScripturesForCycle(cycleId?: string) {
  return {
    data: cycleId ? syntheticAdminScriptures : [],
    isLoading: false,
    error: null,
    refetch: fn(),
  };
}

export function useChildren() {
  return {
    data: syntheticChildren,
    isLoading: false,
    error: null,
  };
}

// --- Registrations Directory hooks ---
export function useHouseholdList(_cycleId?: string) {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<HouseholdListItem[]>({
    queryKey: ['storybook-registrations', scenario],
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/registrations?scenario=${scenario}`, { signal }),
  });
}

// --- Leaders Directory & Profile hooks ---
function useLeadersBundle() {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<{ leaders: LeaderProfile[]; detail: SyntheticLeaderDetail | null }>({
    queryKey: ['storybook-leaders', scenario],
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/leaders?scenario=${scenario}`, { signal }),
  });
}

export function useLeaders() {
  const query = useLeadersBundle();
  return { ...query, data: query.data?.leaders };
}

export function useLeader(_leaderId?: string) {
  const query = useLeadersBundle();
  return { ...query, data: query.data?.detail ?? undefined };
}

export function useLeaderSearch(term: string) {
  const query = useLeadersBundle();
  const normalized = term.trim().toLowerCase();
  const filtered = (query.data?.leaders ?? []).filter((leader) =>
    `${leader.first_name} ${leader.last_name} ${leader.email ?? ''}`
      .toLowerCase()
      .includes(normalized)
  );
  return { ...query, data: normalized ? filtered : [] };
}

export const useUpdateLeaderStatusMutation = () => useNoopMutation();
export const useSaveLeaderMembershipsMutation = () => useNoopMutation();
export const useSaveLeaderProfileMutation = () => useNoopMutation();

// --- Users Management hooks ---
export function useUsers() {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<SyntheticAuthUser[]>({
    queryKey: ['storybook-users', scenario],
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/users?scenario=${scenario}`, { signal }),
  });
}

export const useCreateUser = () => useNoopMutation();
export const useUpdateUser = () => useNoopMutation();

// --- Branding Settings hooks ---
export function useBrandingSettings(_orgId?: string) {
  const scenario = useContext(FeatureScenarioContext);
  return useQuery<BrandingSettings>({
    queryKey: ['storybook-branding', scenario],
    queryFn: ({ signal }) =>
      mockRequest(`/__storybook__/branding?scenario=${scenario}`, { signal }),
  });
}

export const useSaveBrandingSettings = () => useNoopMutation();

// --- Bible Bee Admin Progress hooks ---
export function useBibleBeeProgressForCycle(cycleId?: string) {
  const scenario = useContext(BibleBeeScenarioContext);
  return {
    data: !cycleId || scenario === 'Empty' ? [] : syntheticBibleBeeProgressRows,
    isLoading: scenario === 'Loading',
    error: null,
  };
}

export function useCanLeaderManageBibleBee(_leaderId?: string) {
  return {
    data: true,
    isLoading: false,
    error: null,
  };
}
