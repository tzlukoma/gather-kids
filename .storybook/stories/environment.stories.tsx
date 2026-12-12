import Image from 'next/image';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { expect } from 'storybook/test';
import { serviceDay } from '../fixtures';

function Environment() {
  const { user } = useAuth();
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ['storybook-probe'],
    queryFn: () => 'synthetic cached data',
    enabled: false,
  });
  const pathname = usePathname();
  const router = useRouter();

  return (
    <Card className="max-w-xl">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-3">
          <Image
            alt="Synthetic fixture icon"
            width={24}
            height={24}
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='10' fill='teal'/%3E%3C/svg%3E"
          />
          <div>
            <CardTitle className="text-headline-22">Isolated story environment</CardTitle>
            <CardDescription>
              Runtime diagnostic verifying that Storybook uses synthetic auth, a frozen
              clock, stubbed Next.js routing, and an isolated per-story React Query cache
              (verified automatically in CI).
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid gap-3 rounded-md border bg-muted/40 p-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="font-medium text-muted-foreground">Synthetic session &amp; date</dt>
            <dd className="font-mono text-xs">
              {user?.displayName} · {user?.metadata.role} · {serviceDay}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="font-medium text-muted-foreground">Stubbed App Router</dt>
            <dd className="font-mono text-xs">Mock route: {pathname}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="font-medium text-muted-foreground">Per-story query cache</dt>
            <dd>
              <Badge variant={data ? 'default' : 'outline'}>
                {data ?? 'Cache empty'}
              </Badge>
            </dd>
          </div>
        </dl>

        <p className="text-xs text-muted-foreground">
          Click <strong>Seed local cache</strong> below, then switch to the{' '}
          <strong>Fresh Cache</strong> story in the sidebar to confirm the cache resets to
          empty between stories.
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => client.setQueryData(['storybook-probe'], 'synthetic cached data')}>
            Seed local cache
          </Button>
          <Button variant="outline" onClick={() => router.push('/synthetic-destination')}>
            Mock navigation
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

const meta = {
  title: 'Introduction/Environment',
  component: Environment,
  parameters: {
    nextjs: { navigation: { pathname: '/storybook' } },
    docs: {
      description: {
        component:
          'Internal safety check exercised by `.storybook/tests/catalog.spec.ts` to prove stories stay isolated from real auth, navigation, and shared query caches.',
      },
    },
  },
} satisfies Meta<typeof Environment>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const FreshCache: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Cache empty')).toBeVisible();
    // The query client is story-local, and navigation never leaves Storybook.
    await userEvent.click(canvas.getByRole('button', { name: 'Mock navigation' }));
  },
};
