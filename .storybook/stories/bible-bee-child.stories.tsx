import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BibleBeeHouseholdGatherSystem } from '@/components/gatherKids/bible-bee-household-gathersystem';
import ChildBibleBeeDetail from '@/components/gatherKids/child-bible-bee-detail';
import { AuthProvider } from '../mocks/auth-context';
import { BibleBeeScenarioContext } from '../mocks/hooks';
import { guardianUser } from '../fixtures';
import type { BibleBeeScenario } from '../features/guardian-biblebee-fixtures';

const bibleBeeScenarios: BibleBeeScenario[] = [
  'Populated',
  'EssayDivision',
  'Loading',
  'Empty',
];

interface BibleBeeStoryArgs {
  scenario: BibleBeeScenario;
  gathersystem_bible_bee_household: boolean;
}

function BibleBeeChildPreview({
  scenario,
  gathersystemBibleBee,
}: {
  scenario: BibleBeeScenario;
  gathersystemBibleBee: boolean;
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
          mutations: { retry: false },
        },
      })
  );
  useEffect(() => () => client.clear(), [client]);
  const label = gathersystemBibleBee ? 'GatherSystem' : 'Legacy';

  return (
    <AuthProvider user={guardianUser}>
      <BibleBeeScenarioContext.Provider value={scenario}>
        <QueryClientProvider client={client}>
          <section aria-label={label} className={gathersystemBibleBee ? 'mx-auto w-full max-w-4xl' : undefined}>
            {gathersystemBibleBee ? (
              <BibleBeeHouseholdGatherSystem />
            ) : (
              <ChildBibleBeeDetail allowPhotoUpdates={true} />
            )}
          </section>
        </QueryClientProvider>
      </BibleBeeScenarioContext.Provider>
    </AuthProvider>
  );
}

const meta: Meta<BibleBeeStoryArgs> = {
  title: 'Features/Bible Bee/Child Progress',
  args: {
    scenario: 'Populated',
    gathersystem_bible_bee_household: false,
  },
  argTypes: {
    gathersystem_bible_bee_household: {
      control: 'boolean',
      description: 'Feature flag toggle: Off renders Legacy ChildBibleBeeDetail, On renders GatherSystem Bible Bee Household.',
    },
    scenario: {
      control: 'select',
      options: bibleBeeScenarios,
      description: 'Synthetic MSW dataset rendered by the child Bible Bee progress screen.',
    },
  },
  parameters: {
    layout: 'padded',
    featureFlag: {
      key: 'gathersystem_bible_bee_household',
      offLabel: 'Legacy',
      onLabel: 'GatherSystem',
    },
    nextjs: {
      navigation: {
        pathname: '/household/children/child_synthetic_1/bible-bee',
        segments: [['childId', 'child_synthetic_1']],
      },
    },
    docs: {
      description: {
        component:
          'Synthetic MSW data only. Toggle `gathersystem_bible_bee_household` in Controls or the top toolbar pill to switch between the Legacy (`ChildBibleBeeDetail`) and GatherSystem (`BibleBeeHouseholdGatherSystem`) Bible Bee progress screen. Toggling scripture completion updates the local query cache only.',
      },
    },
  },
  render: ({ scenario, gathersystem_bible_bee_household }) => (
    <BibleBeeChildPreview
      key={`${scenario}-${gathersystem_bible_bee_household}`}
      scenario={scenario}
      gathersystemBibleBee={gathersystem_bible_bee_household}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};
export const EssayDivision: Story = { args: { scenario: 'EssayDivision' } };
export const Loading: Story = { args: { scenario: 'Loading' } };
export const Empty: Story = { args: { scenario: 'Empty' } };
