import { http, HttpResponse, delay } from 'msw';
import { empty, populated, scenarios } from './fixtures';

export const dashboardHandlers = [
  http.get('/__storybook__/dashboard', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (!scenarios.some(value => value === scenario)) return new HttpResponse(null, { status: 400 });
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Error') return HttpResponse.json({ message: 'Synthetic dashboard failure' }, { status: 500 });
    return HttpResponse.json(scenario === 'Empty' ? empty : populated);
  }),
  http.post('/__storybook__/dashboard/acknowledge', () => HttpResponse.json({ acknowledged: true })),
  http.all('/__storybook__/*', () => HttpResponse.json({ error: 'Unhandled mock request' }, { status: 500 })),
  http.all('/api/*', () => HttpResponse.json({ error: 'Unhandled mock request' }, { status: 500 })),
];
