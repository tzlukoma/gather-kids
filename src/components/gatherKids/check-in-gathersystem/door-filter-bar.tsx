'use client';

import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { DoorStatusCounts, DoorStatusFilter } from '@/lib/door-check-in';

interface DoorFilterBarProps {
	searchQuery: string;
	onSearchChange: (value: string) => void;
	statusFilter: DoorStatusFilter;
	statusCounts: DoorStatusCounts;
	onStatusChange: (next: DoorStatusFilter) => void;
	availableGrades: string[];
	selectedGrades: Set<string>;
	onToggleGrade: (grade: string) => void;
	onClearGrades: () => void;
	selectableCount: number;
	allSelectableSelected: boolean;
	onToggleSelectAll: () => void;
}

export function DoorFilterBar({
	searchQuery,
	onSearchChange,
	statusFilter,
	statusCounts,
	onStatusChange,
	availableGrades,
	selectedGrades,
	onToggleGrade,
	onClearGrades,
	selectableCount,
	allSelectableSelected,
	onToggleSelectAll,
}: DoorFilterBarProps) {
	return (
		<>
			{/* Search + status tabs (item 3) */}
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between print:hidden">
				<div className="relative flex-1">
					<Search
						aria-hidden="true"
						className="absolute left-3 top-1/2 -translate-y-1/2 h-4 md:h-5 w-4 md:w-5 text-muted-foreground"
					/>
					<Input
						id="gathersystem-search"
						placeholder="Search children or household…"
						aria-label="Search children or household"
						value={searchQuery}
						onChange={(e) => onSearchChange(e.target.value)}
						className="pl-9 md:pl-10 pr-16 h-10 md:h-12 text-sm md:text-base"
					/>
					{searchQuery ? (
						<button
							type="button"
							aria-label="Clear search"
							onClick={() => onSearchChange('')}
							className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
							<X className="h-4 md:h-5 w-4 md:w-5" />
						</button>
					) : (
						<kbd
							aria-hidden="true"
							className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
							/
						</kbd>
					)}
				</div>

				{/*
				  Labels shorten below `lg`. TabsTrigger is `whitespace-nowrap` with
				  `px-3`, so in a three-column grid on a 320px phone the full copy is
				  wider than its cell and adjacent triggers overlap into each other —
				  no page overflow, just unreadable. The counts are appended to the
				  label, so a larger roster makes it worse. `aria-label` keeps the
				  full phrase for assistive tech at every width, and the counts are
				  `tabular-nums` so they do not jitter as children check in.

				  The breakpoint is measured, not guessed: "Not checked in 18" needs a
				  ~148px cell, and while the list is `w-full grid-cols-3` the columns
				  split the container evenly — 127px at 420px, 121px at 402px. An
				  earlier 420px breakpoint looked correct in a 320px screenshot and
				  still clipped at 420.

				  `lg` rather than `sm` because that is where the row layout gives the
				  list its own width. At `md` the admin sidebar appears and squeezes
				  the content column: a 768px tablet gave 152px per cell, four short of
				  the 156px "Not checked in 188" needs once a roster reaches three
				  digits. Full labels therefore wait for `lg`, where the list is
				  content-sized and the measurement is clean from 320px to 1536px.
				*/}
				<Tabs
					value={statusFilter}
					onValueChange={(value) => onStatusChange(value as DoorStatusFilter)}>
					<TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
						<TabsTrigger
							value="all"
							aria-label={`All ${statusCounts.all}`}
							className="min-w-0 gap-1 px-1.5 text-xs lg:px-3 lg:text-sm">
							<span className="truncate">All</span>
							<span className="tabular-nums">{statusCounts.all}</span>
						</TabsTrigger>
						<TabsTrigger
							value="checkedIn"
							aria-label={`Checked in ${statusCounts.checkedIn}`}
							className="min-w-0 gap-1 px-1.5 text-xs lg:px-3 lg:text-sm">
							<span className="truncate">
								<span className="lg:hidden">In</span>
								<span className="hidden lg:inline">Checked in</span>
							</span>
							<span className="tabular-nums">{statusCounts.checkedIn}</span>
						</TabsTrigger>
						<TabsTrigger
							value="checkedOut"
							aria-label={`Not checked in ${statusCounts.notCheckedIn}`}
							className="min-w-0 gap-1 px-1.5 text-xs lg:px-3 lg:text-sm">
							<span className="truncate">
								<span className="lg:hidden">Not in</span>
								<span className="hidden lg:inline">Not checked in</span>
							</span>
							<span className="tabular-nums">{statusCounts.notCheckedIn}</span>
						</TabsTrigger>
					</TabsList>
				</Tabs>
			</div>

			{/* Grade chips (item 8) */}
			<div className="flex flex-wrap gap-2 items-center print:hidden">
				<span className="text-xs md:text-sm font-semibold text-muted-foreground">
					Grade
				</span>
				{availableGrades.map((grade) => (
					<Badge
						key={grade}
						variant={selectedGrades.has(grade) ? 'default' : 'outline'}
						className="cursor-pointer px-2 md:px-3 py-0.5 md:py-1 rounded-full text-xs md:text-sm"
						onClick={() => onToggleGrade(grade)}>
						{grade}
					</Badge>
				))}
				{selectedGrades.size > 0 && (
					<Button
						variant="ghost"
						size="sm"
						onClick={onClearGrades}
						className="h-6 md:h-7 text-xs px-2">
						Clear
					</Button>
				)}
			</div>

			{/*
			  Select-all for phone widths, where the table header that carries it
			  is hidden. Same control and same handler; it just has nowhere to
			  live once the rows stop being rows, and here it can afford a
			  visible label instead of an aria-label.
			*/}
			{selectableCount > 0 && (
				<div className="flex items-center gap-2 md:hidden print:hidden">
					{/* Named by the visible Label beside it, not an aria-label. */}
					<Checkbox
						id="door-select-all-mobile"
						checked={allSelectableSelected}
						onCheckedChange={onToggleSelectAll}
					/>
					<Label
						htmlFor="door-select-all-mobile"
						className="text-xs font-semibold text-muted-foreground">
						Select all not checked in ({selectableCount})
					</Label>
				</div>
			)}
		</>
	);
}
