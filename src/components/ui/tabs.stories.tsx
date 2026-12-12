import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Layout/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  render: () => (
    <Tabs defaultValue="all" className="max-w-md">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="all">All 18</TabsTrigger>
        <TabsTrigger value="checkedIn">Checked in 12</TabsTrigger>
        <TabsTrigger value="checkedOut">Not in 6</TabsTrigger>
      </TabsList>
      <TabsContent value="all" className="rounded-md border p-4 text-sm text-muted-foreground">
        Showing all 18 registered children for Sunday School.
      </TabsContent>
      <TabsContent value="checkedIn" className="rounded-md border p-4 text-sm text-muted-foreground">
        Showing 12 children currently on site.
      </TabsContent>
      <TabsContent value="checkedOut" className="rounded-md border p-4 text-sm text-muted-foreground">
        Showing 6 children not yet checked in.
      </TabsContent>
    </Tabs>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
