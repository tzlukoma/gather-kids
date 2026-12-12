import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button } from '@/components/ui/button';
import EssayCard from './essay-card';

const meta: Meta<typeof EssayCard> = {
  title: 'Components/Domain/Essay Card',
  component: EssayCard,
  tags: ['autodocs'],
  args: {
    essayPrompt: {
      title: 'Faith in Everyday Leadership',
      instructions:
        '<p>Submit a 300–500 word reflection using synthetic example citations before the deadline.</p>',
      prompt:
        '<p>Write a short reflection describing how wisdom and kindness guide everyday choices at school and home.</p>',
      due_date: '2026-12-20',
    },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithSubmissionAction: Story = {
  render: (args) => (
    <EssayCard {...args}>
      <div className="pt-2">
        <Button type="button">Mark Essay Submitted</Button>
      </div>
    </EssayCard>
  ),
};
