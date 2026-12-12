import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './card';
import { Button } from './button';

const meta: Meta<typeof Card> = {
  title: 'Components/Layout/Card',
  component: Card,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Synthetic Family</CardTitle>
        <CardDescription>Active cycle: Synthetic 2026–2027</CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        2 registered children · 2 authorized guardians on file.
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline" size="sm">
          View household
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const SummaryMetric: Story = {
  render: () => (
    <Card className="max-w-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
          On site now
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">
          12 <span className="text-base font-medium text-muted-foreground">of 30</span>
        </div>
      </CardContent>
    </Card>
  ),
};
