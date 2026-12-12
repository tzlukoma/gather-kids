import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AdminDashboardLegacy } from '@/components/gatherKids/admin-dashboard-legacy';
import { AdminDashboardGatherSystem } from '@/components/gatherKids/admin-dashboard-gathersystem';
import { DashboardScenario } from '../mocks/dashboard';
import type { Scenario } from './fixtures';

export function DashboardPreview({
  scenario,
  gathersystemAdmin,
}: {
  scenario: Scenario;
  gathersystemAdmin: boolean;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: Infinity,
            refetchOnWindowFocus: false,
            refetchOnReconnect: false,
          },
        },
      })
  );
  useEffect(() => () => client.clear(), [client]);
  const label = gathersystemAdmin ? 'GatherSystem' : 'Legacy';
  return (
    <DashboardScenario.Provider value={scenario}>
      <QueryClientProvider client={client}>
        <section aria-label={label}>
          {gathersystemAdmin ? <AdminDashboardGatherSystem /> : <AdminDashboardLegacy />}
        </section>
      </QueryClientProvider>
    </DashboardScenario.Provider>
  );
}
