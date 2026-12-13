import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import BibleBeeManage from '@/components/gatherKids/bible-bee-manage';
import { syntheticBibleBeeCycles } from '../features/guardian-biblebee-fixtures';

const meta: Meta<typeof BibleBeeManage> = {
  title: 'Features/Staff/Bible Bee Manage',
  component: BibleBeeManage,
  args: {
    bibleBeeYears: syntheticBibleBeeCycles,
  },
  parameters: {
    layout: 'padded',
    nextjs: {
      navigation: {
        pathname: '/bible-bee',
      },
    },
    docs: {
      description: {
        component:
          'Synthetic data only. Admin Bible Bee management workspace (`BibleBeeManage`) covering Cycles, Divisions, Scriptures, Essays, Enrollments, and Overrides.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Populated: Story = {};

export const Empty: Story = {
  args: {
    bibleBeeYears: [],
  },
};
