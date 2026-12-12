'use client';

import {
	AlertTriangle,
	ArrowRightLeft,
	Camera,
	Info,
	ShieldAlert,
	Users,
} from 'lucide-react';
import { parseISO, format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
import { normalizeGradeDisplay } from '@/lib/gradeUtils';
import { canUpdateChildPhoto } from '@/lib/permissions';
import { ChildInfoPopoverContent } from '@/components/gatherKids/child-info-popover';
import type { EnrichedChild } from '@/components/gatherKids/check-in-view';
import type { Incident } from '@/lib/types';
import {
	deriveDoorRowStatus,
	formatDoorStatusLabel,
	isOnSite,
} from '@/lib/door-check-in';

/**
 * The contact detail the door needs in hand before releasing a child: who may
 * collect them, on what number, and whether they may leave on their own.
 *
 * The shared guardian/contact content now lives in `ChildInfoPopoverContent`
 * (#455). This wrapper keeps the door-specific header (name, DOB, grade, notes)
 * and the extra separators the legacy card does not use.
 */
function ChildDoorInfo({ child }: { child: EnrichedChild }) {
	return (
		<div className="space-y-4">
			<div>
				<h4 className="font-semibold font-headline mb-2">
					{child.first_name} {child.last_name}
				</h4>
				<div className="text-sm text-muted-foreground space-y-1">
					<p>
						<strong className="text-foreground">DOB:</strong>{' '}
						{child.dob ? format(parseISO(child.dob), 'MMM d, yyyy') : 'N/A'}
						{child.age !== null ? ` (${child.age} yrs)` : ''}
					</p>
					<p>
						<strong className="text-foreground">Grade:</strong>{' '}
						{normalizeGradeDisplay(child.grade)}
					</p>
					{child.medical_notes && (
						<p>
							<strong className="text-foreground">Notes:</strong>{' '}
							{child.medical_notes}
						</p>
					)}
				</div>
			</div>

			<ChildInfoPopoverContent
				child={child}
				showSelfCheckoutName={false}
				showSeparators="all"
			/>
		</div>
	);
}

interface DoorRosterTableProps {
	filteredChildren: EnrichedChild[];
	hasActiveFilters: boolean;
	selectedEvent: string;
	selectedChildIds: Set<string>;
	selectableCount: number;
	allSelectableSelected: boolean;
	user: Parameters<typeof canUpdateChildPhoto>[0];
	showTransfer: boolean;
	eventName: (eventId: string | null | undefined) => string;
	onToggleSelectAll: () => void;
	onToggleChildSelection: (childId: string) => void;
	onCheckIn: (childId: string) => void;
	onCheckoutClick: (child: EnrichedChild) => void;
	onTransferClick: (child: EnrichedChild) => void;
	onIncidentsClick: (incidents: Incident[]) => void;
	onPhotoCaptureClick: (child: EnrichedChild) => void;
	onPhotoViewClick: (photo: { name: string; url: string }) => void;
}

export function DoorRosterTable({
	filteredChildren,
	hasActiveFilters,
	selectedEvent,
	selectedChildIds,
	selectableCount,
	allSelectableSelected,
	user,
	showTransfer,
	eventName,
	onToggleSelectAll,
	onToggleChildSelection,
	onCheckIn,
	onCheckoutClick,
	onTransferClick,
	onIncidentsClick,
	onPhotoCaptureClick,
	onPhotoViewClick,
}: DoorRosterTableProps) {
	return (
		<Card>
			<CardContent className="p-0">
				{filteredChildren.length === 0 ? (
					<EmptyState
						icon={Users}
						title={
							hasActiveFilters
								? 'No children match your current filters.'
								: 'No children found.'
						}
						description={
							hasActiveFilters
								? 'Clear the search, grade or status filters to see the full roster.'
								: 'No children are registered for the active cycle yet.'
						}
					/>
				) : (
					<Table>
						{/*
						  Below `md` each row becomes a two-line block (see TableRow), so
						  the column headings no longer sit above anything. The select-all
						  control moves into the filter bar for those widths.
						*/}
						<TableHeader className="hidden md:table-header-group">
							<TableRow>
								<TableHead className="w-10 print:hidden">
									<Checkbox
										checked={allSelectableSelected}
										disabled={selectableCount === 0}
										onCheckedChange={onToggleSelectAll}
										aria-label="Select all children not yet checked in"
									/>
								</TableHead>
								<TableHead>Child</TableHead>
								<TableHead className="hidden md:table-cell">Grade</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right print:hidden">Action</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredChildren.map((child) => {
								const rowStatus = deriveDoorRowStatus(child, selectedEvent);
								const isCheckedIn = rowStatus.status === 'checkedIn';
								const isElsewhere = rowStatus.status === 'checkedInElsewhere';
								// On site at any event — the check-in guard, as distinct from
								// `isCheckedIn`, which is scoped to the event this door runs.
								const onSiteAnywhere = isOnSite(child);
								const isSelected = selectedChildIds.has(child.child_id);
								const hasAllergies =
									!!child.allergies &&
									child.allergies.toLowerCase() !== 'none';
								const hasIncidents = child.incidents.length > 0;

								return (
									/*
									 * A five-column table does not fit a phone. Rather than
									 * let the Action column scroll off the right — which is
									 * how the check-out button became unreachable at the door
									 * — the row becomes a two-line grid below `md`:
									 *
									 *   [✓] [photo] Name · chips · household
									 *       [status]            [info] [Check out]
									 *
									 * and goes back to being a table row at `md` and up.
									 */
									<TableRow
										key={child.child_id}
										data-state={isSelected ? 'selected' : undefined}
										className={`grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 p-3 md:table-row md:p-0 ${
											isSelected ? 'bg-brand-teal/10' : ''
										}`}>
										<TableCell className="col-start-1 row-start-1 p-0 md:table-cell md:p-4 print:hidden">
											<Checkbox
												checked={isSelected}
												disabled={onSiteAnywhere}
												onCheckedChange={() =>
													onToggleChildSelection(child.child_id)
												}
												aria-label={`Select ${child.first_name} ${child.last_name}`}
											/>
										</TableCell>

										<TableCell className="col-start-2 col-span-2 row-start-1 min-w-0 p-0 md:table-cell md:p-4">
											<div className="flex items-center gap-3">
												{/* 56×56 photo, radius 0.5rem (item 7). Tapping it opens
												    the full-size viewer and the camera badge opens capture,
												    both as the legacy card offered. */}
												<div className="relative w-12 h-12 md:w-14 md:h-14 shrink-0">
													<button
														type="button"
														disabled={!child.photo_url}
														onClick={() =>
															child.photo_url &&
															onPhotoViewClick({
																name: `${child.first_name} ${child.last_name}`,
																url: child.photo_url,
															})
														}
														className="w-full h-full rounded-lg disabled:cursor-default"
														aria-label={
															child.photo_url
																? `View photo of ${child.first_name} ${child.last_name}`
																: `No photo on file for ${child.first_name} ${child.last_name}`
														}>
														<Avatar className="w-full h-full rounded-lg">
															<AvatarImage
																src={child.photo_url}
																alt={`${child.first_name} ${child.last_name}`}
															/>
															<AvatarFallback className="rounded-lg text-sm font-semibold bg-muted">
																{child.first_name[0]}
																{child.last_name[0]}
															</AvatarFallback>
														</Avatar>
													</button>
													{canUpdateChildPhoto(user, child) && (
														<Button
															variant="outline"
															size="icon"
															onClick={() => onPhotoCaptureClick(child)}
															className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-background print:hidden"
															aria-label={`Update photo for ${child.first_name} ${child.last_name}`}>
															<Camera aria-hidden="true" className="h-3 w-3" />
														</Button>
													)}
												</div>
												<div className="min-w-0">
													<div className="flex flex-wrap items-center gap-2">
														<span className="font-semibold text-sm md:text-base">
															{child.first_name} {child.last_name}
														</span>
														{hasAllergies && (
															<Badge
																variant="outline"
																title={child.allergies ?? undefined}
																className="border-destructive text-destructive gap-1 text-xs max-w-[12rem] truncate">
																<AlertTriangle
																	aria-hidden="true"
																	className="h-3 w-3"
																/>
																<span className="truncate">
																	{child.allergies}
																</span>
															</Badge>
														)}
														{hasIncidents && (
															<button
																type="button"
																onClick={() =>
																	onIncidentsClick(child.incidents)
																}
																aria-label={`View ${child.incidents.length === 1 ? 'incident' : 'incidents'} for ${child.first_name} ${child.last_name}`}>
																<Badge
																	variant="destructive"
																	className="gap-1 text-xs whitespace-nowrap cursor-pointer">
																	<ShieldAlert
																		aria-hidden="true"
																		className="h-3 w-3"
																	/>
																	Incident today
																</Badge>
															</button>
														)}
													</div>
													<div className="text-xs md:text-sm text-muted-foreground truncate">
														{child.household?.name || 'Unknown household'}
														<span className="md:hidden">
															{' '}
															· Grade{' '}
															{normalizeGradeDisplay(child.grade)}
														</span>
													</div>
												</div>
											</div>
										</TableCell>

										<TableCell className="hidden whitespace-nowrap md:table-cell">
											{normalizeGradeDisplay(child.grade)}
										</TableCell>

										<TableCell className="col-start-2 row-start-2 p-0 md:table-cell md:p-4">
											<span
												className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
													isCheckedIn
														? 'bg-brand-aqua/15 text-brand-teal'
														: isElsewhere
															? 'bg-background text-foreground border border-border'
															: 'bg-muted text-muted-foreground'
												}`}>
												<span
													aria-hidden="true"
													className={`h-1.5 w-1.5 rounded-full ${
														isCheckedIn
															? 'bg-brand-teal'
															: isElsewhere
																? 'bg-foreground/50'
																: 'bg-muted-foreground/60'
													}`}
												/>
												{formatDoorStatusLabel(rowStatus, eventName)}
											</span>
										</TableCell>

										<TableCell className="col-start-3 row-start-2 justify-self-end p-0 text-right md:table-cell md:p-4 print:hidden">
											<div className="flex items-center justify-end gap-1">
												<Popover>
													<PopoverTrigger asChild>
														<Button
															variant="ghost"
															size="icon"
															className="h-8 w-8 shrink-0"
															aria-label={`Guardian and contact details for ${child.first_name} ${child.last_name}`}>
															<Info aria-hidden="true" className="h-4 w-4" />
														</Button>
													</PopoverTrigger>
													<PopoverContent className="w-80 text-left" align="end">
														<ChildDoorInfo child={child} />
													</PopoverContent>
												</Popover>

												{isCheckedIn && showTransfer && (
													// Icon-only below `md`: with a label the row's
													// second line overflows a phone and pushes Check out
													// off-screen. The aria-label names it either way.
													<Button
														variant="ghost"
														size="sm"
														className="h-8 w-8 px-0 md:w-auto md:px-3"
														onClick={() => onTransferClick(child)}
														title="Transfer to another event"
														aria-label={`Transfer ${child.first_name} ${child.last_name} to another event`}>
														<ArrowRightLeft aria-hidden="true" />
														<span className="hidden md:inline">Transfer</span>
													</Button>
												)}
												{isCheckedIn ? (
													<Button
														variant="outline"
														size="sm"
														onClick={() => onCheckoutClick(child)}>
														Check out
													</Button>
												) : (
													// Checked in elsewhere: the check-out path deliberately
													// is not offered, because this door cannot release a
													// child from another event's roster. Check in is
													// disabled rather than hidden so the row still reads as
													// an action that is unavailable, with the status chip
													// naming the event holding them.
													<Button
														variant="door"
														size="sm"
														disabled={isElsewhere}
														title={
															isElsewhere
																? `Checked in to ${eventName(rowStatus.elsewhereEventId)} — check out there first`
																: undefined
														}
														onClick={() => onCheckIn(child.child_id)}>
														Check in
													</Button>
												)}
											</div>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				)}
			</CardContent>
		</Card>
	);
}
