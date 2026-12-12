import type { Incident } from '../../src/lib/types';
export const scenarios = ['Populated', 'Loading', 'Empty', 'Error'] as const;
export type Scenario = typeof scenarios[number];
export interface DashboardData {
  checkedInCount: number;
  registration: { householdCount: number; childCount: number; cycleName: string };
  incidents: Incident[];
}
export const populated: DashboardData = {
  checkedInCount: 12,
  registration: { householdCount: 18, childCount: 30, cycleName: 'Synthetic 2026–2027' },
  incidents: [{ incident_id: 'synthetic-incident-1', child_id: 'synthetic-child-1',
    child_name: 'Example Child', description: 'Synthetic incident for UI review only.',
    severity: 'low', leader_id: 'synthetic-leader', timestamp: '2026-12-06T10:15:00',
  }],
};
export const empty: DashboardData = {
  checkedInCount: 0, registration: { householdCount: 0, childCount: 0, cycleName: 'Synthetic 2026–2027' }, incidents: [],
};
