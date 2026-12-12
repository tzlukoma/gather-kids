import { http, HttpResponse, delay } from 'msw';
import {
  emptyDoorData,
  emptyIncidentsData,
  featureScenarios,
  populatedDoorData,
  populatedIncidentsData,
} from './fixtures';

export const featureHandlers = [
  http.get('/__storybook__/door', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (!featureScenarios.some((v) => v === scenario)) {
      return new HttpResponse(null, { status: 400 });
    }
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Error') {
      return HttpResponse.json({ message: 'Synthetic door failure' }, { status: 500 });
    }
    return HttpResponse.json(scenario === 'Empty' ? emptyDoorData : populatedDoorData);
  }),
  http.post('/__storybook__/door/check-in', () => HttpResponse.json({ ok: true })),
  http.post('/__storybook__/door/check-out', () => HttpResponse.json({ ok: true })),
  http.post('/__storybook__/door/transfer', () => HttpResponse.json({ ok: true })),

  http.get('/__storybook__/incidents', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (!featureScenarios.some((v) => v === scenario)) {
      return new HttpResponse(null, { status: 400 });
    }
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Error') {
      return HttpResponse.json({ message: 'Synthetic incidents failure' }, { status: 500 });
    }
    return HttpResponse.json(
      scenario === 'Empty' ? emptyIncidentsData : populatedIncidentsData
    );
  }),
  http.post('/__storybook__/incidents/acknowledge', () =>
    HttpResponse.json({ acknowledged: true })
  ),
  http.post('/__storybook__/incidents/log', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      incident_id: 'inc_synthetic_new',
      ...body,
    });
  }),
];
