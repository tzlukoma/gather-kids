import { createContext, useContext } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fn } from 'storybook/test';
import type { DashboardData, Scenario } from '../dashboard/fixtures';

export const DashboardScenario = createContext<Scenario>('Populated');
const key = (scenario: Scenario) => ['storybook-dashboard', scenario] as const;
async function mockRequest(path: string, options?: RequestInit) {
  if (!navigator.serviceWorker.controller) throw new Error('Storybook requires an active mock service worker');
  const response = await fetch(path, options);
  if (!response.ok) throw new Error('Synthetic dashboard failure');
  return response.json();
}
function useDashboardData() {
  const scenario = useContext(DashboardScenario);
  return useQuery<DashboardData>({ queryKey: key(scenario),
    queryFn: ({ signal }) => mockRequest(`/__storybook__/dashboard?scenario=${scenario}`, { signal }),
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
export const acknowledge = fn((id: string) => mockRequest('/__storybook__/dashboard/acknowledge', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ incident_id: id }),
}));
export function useAcknowledgeIncident() {
  const scenario = useContext(DashboardScenario);
  const client = useQueryClient();
  return useMutation({ mutationFn: acknowledge, onSuccess: (_result, id) => {
    client.setQueryData<DashboardData>(key(scenario), data => data && ({ ...data,
      incidents: data.incidents.filter(incident => incident.incident_id !== id),
    }));
  } });
}
