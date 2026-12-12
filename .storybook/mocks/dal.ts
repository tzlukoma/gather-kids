import { fn } from 'storybook/test';
import { serviceDay } from '../fixtures';

// Only mock exports are available; importing another DAL function fails the build.
export const getServiceDayIso = () => serviceDay;

export const logIncident = fn(async (input: Record<string, unknown>) => {
  const response = await fetch('/__storybook__/incidents/log', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Synthetic incident log failure');
  return response.json();
});
