import { http, HttpResponse, delay } from 'msw';
import {
  emptyDoorData,
  emptyIncidentsData,
  featureScenarios,
  populatedDoorData,
  populatedIncidentsData,
} from './fixtures';
import {
  emptyBibleBeeData,
  emptyGuardianData,
  essayDivisionBibleBeeData,
  populatedBibleBeeData,
  populatedGuardianData,
} from './guardian-biblebee-fixtures';
import {
  emptyEventsData,
  emptyMinistriesData,
  populatedEventsData,
  populatedMinistriesData,
} from './staff-and-reg-fixtures';
import {
  syntheticAuthUsers,
  syntheticBrandingSettings,
  syntheticHouseholdList,
  syntheticLeaderDetail,
  syntheticLeaders,
} from './remaining-legacy-fixtures';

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

  http.get('/__storybook__/guardian', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Empty') return HttpResponse.json(emptyGuardianData);
    return HttpResponse.json(populatedGuardianData);
  }),

  http.get('/__storybook__/bible-bee', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Empty') return HttpResponse.json(emptyBibleBeeData);
    if (scenario === 'EssayDivision') return HttpResponse.json(essayDivisionBibleBeeData);
    return HttpResponse.json(populatedBibleBeeData);
  }),
  http.post('/__storybook__/bible-bee/toggle', () => HttpResponse.json({ ok: true })),
  http.post('/__storybook__/bible-bee/submit-essay', () => HttpResponse.json({ ok: true })),

  http.get('/__storybook__/events', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Error') {
      return HttpResponse.json({ message: 'Synthetic events failure' }, { status: 500 });
    }
    return HttpResponse.json(scenario === 'Empty' ? emptyEventsData : populatedEventsData);
  }),

  http.get('/__storybook__/ministries', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    return HttpResponse.json(scenario === 'Empty' ? emptyMinistriesData : populatedMinistriesData);
  }),

  http.post('/api/auth/magic-link', () => HttpResponse.json({ ok: true })),
  http.post('/api/auth/test-login', () => HttpResponse.json({ ok: true })),
  http.post('/api/auth/test-signup', () => HttpResponse.json({ ok: true })),

  http.get('/__storybook__/registrations', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Empty') return HttpResponse.json([]);
    return HttpResponse.json(syntheticHouseholdList);
  }),

  http.get('/__storybook__/leaders', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Empty') return HttpResponse.json({ leaders: [], detail: null });
    return HttpResponse.json({ leaders: syntheticLeaders, detail: syntheticLeaderDetail });
  }),

  http.get('/__storybook__/users', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Empty') return HttpResponse.json([]);
    return HttpResponse.json(syntheticAuthUsers);
  }),

  http.get('/__storybook__/branding', async ({ request }) => {
    const scenario = new URL(request.url).searchParams.get('scenario');
    if (scenario === 'Loading') await delay('infinite');
    if (scenario === 'Error') {
      return HttpResponse.json({ message: 'Synthetic branding error' }, { status: 500 });
    }
    return HttpResponse.json(syntheticBrandingSettings);
  }),
];
