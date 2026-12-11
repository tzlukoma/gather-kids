import Image from 'next/image';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { expect } from 'storybook/test';
import { serviceDay } from '../fixtures';

function Environment() {
  const { user } = useAuth();
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: ['storybook-probe'], queryFn: () => 'synthetic cached data', enabled: false });
  const pathname = usePathname();
  const router = useRouter();
  return <div className="space-y-4">
    <Image alt="Synthetic fixture icon" width={24} height={24} src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='12' cy='12' r='10' fill='teal'/%3E%3C/svg%3E" />
    <h1 className="text-headline-22">Isolated story environment</h1>
    <p>{user?.displayName} · {user?.metadata.role} · {serviceDay}</p>
    <p>Mock route: {pathname}</p><p>{data ?? 'Cache empty'}</p>
    <Button onClick={() => client.setQueryData(['storybook-probe'], 'synthetic cached data')}>Seed local cache</Button>
    <Button variant="outline" onClick={() => router.push('/synthetic-destination')}>Mock navigation</Button>
  </div>;
}
const meta = { title: 'Introduction/Environment', component: Environment,
  parameters: { nextjs: { navigation: { pathname: '/storybook' } } },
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
