import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table';
import { Badge } from './badge';

const meta: Meta<typeof Table> = {
  title: 'Components/Layout/Table',
  component: Table,
  tags: ['autodocs'],
  render: () => (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Child</TableHead>
            <TableHead>Household</TableHead>
            <TableHead>Grade</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">Example Child</TableCell>
            <TableCell>Synthetic Family</TableCell>
            <TableCell>3rd</TableCell>
            <TableCell>
              <Badge>Checked in</Badge>
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Sample Sibling</TableCell>
            <TableCell>Synthetic Family</TableCell>
            <TableCell>1st</TableCell>
            <TableCell>
              <Badge variant="outline">Not checked in</Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

export const RosterTable: Story = {};
