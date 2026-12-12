'use client';

import { useState, useMemo, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Printer } from 'lucide-react';
import {
	useChildrenForActiveCycle,
	useAttendance,
	useGuardians,
	useHouseholds,
	useEmergencyContacts,
	useCheckInMutation,
	useCheckOutMutation,
	useTransferCheckInMutation,
	useCheckInEvents,
	useIncidents,
} from '@/hooks/data';
import { CardGridSkeleton } from '@/components/skeletons/CardGridSkeleton';
import { getServiceDayIso } from '@/lib/dal';
import type {
	Attendance,
	Child,
	EmergencyContact,
	Guardian,
	Household,
	Incident,
} from '@/lib/types';
import { normalizeGradeDisplay, getGradeSortOrder } from '@/lib/gradeUtils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { parseISO, format } from 'date-fns';
import type { EnrichedChild } from '@/components/gatherKids/check-in-view';
import {
	doorEventOptions,
	eventPickerLabel,
	onSiteEventIds,
} from '@/lib/check-in-events';
import { CheckoutDialog } from '@/components/gatherKids/checkout-dialog';
import { NoCheckInEventsNotice } from '@/components/gatherKids/no-check-in-events-notice';
import { TransferCheckInDialog } from '@/components/gatherKids/transfer-check-in-dialog';
import { IncidentDetailsDialog } from '@/components/gatherKids/incident-details-dialog';
import { captureAnalyticsEvent } from '@/lib/analytics/browser';
import { useAuth } from '@/contexts/auth-context';
import { canTransferCheckIn } from '@/lib/permissions';
import {
	computeDoorStats,
	countDoorStatuses,
	isOnSite,
	matchesDoorStatusFilter,
	parseDoorStatusFilter,
	selectableForCheckIn,
	toDoorFilterParam,
	summarizeSelectedHouseholds,
	readDoorStatusFilterParam,
	readDoorEventParam,
	DOOR_STATUS_FILTER_ACCEPTED,
	type DoorStatusFilter,
} from '@/lib/door-check-in';
import { CheckInParamNotice } from '@/components/gatherKids/check-in-param-notice';
import { useEnrichedDoorChildren } from './check-in-gathersystem/use-enriched-door-children';
import { DoorStatsCards } from './check-in-gathersystem/door-stats-cards';
import { DoorFilterBar } from './check-in-gathersystem/door-filter-bar';
import { DoorRosterTable } from './check-in-gathersystem/door-roster-table';
import { DoorSelectionDock } from './check-in-gathersystem/door-selection-dock';
import { ChangeEventDialog } from './check-in-gathersystem/change-event-dialog';

// PERF-06: the camera/photo dialogs are heavy and only needed on demand. Loaded
// the same way `check-in-view.tsx` loads them so the door's first paint is not
// carrying a media stack it will usually never open.
const PhotoCaptureDialog = dynamic(
	() =>
		import('@/components/gatherKids/photo-capture-dialog').then(
			(m) => m.PhotoCaptureDialog
		),
	{ loading: () => null }
);
const PhotoViewerDialog = dynamic(
	() =>
		import('@/components/gatherKids/photo-viewer-dialog').then(
			(m) => m.PhotoViewerDialog
		),
	{ loading: () => null }
);

/**
 * Filter state for the status tabs. See `DoorStatusFilter` for why the
 * "Not checked in" tab is spelled `checkedOut` internally, and
 * `parseDoorStatusFilter` for the `?filter=` values that reach it.
 */
export type StatusFilter = DoorStatusFilter;

// Module-level constants
const EMPTY_CHILDREN: Child[] = [];
const EMPTY_ATTENDANCE: Attendance[] = [];
const EMPTY_GUARDIANS: Guardian[] = [];
const EMPTY_HOUSEHOLDS: Household[] = [];
const EMPTY_EMERGENCY_CONTACTS: EmergencyContact[] = [];
const EMPTY_INCIDENTS: Incident[] = [];

export function CheckInContentGatherSystem() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const pathname = usePathname();
	const { toast } = useToast();
	const { user } = useAuth();

	const urlFilter = searchParams?.get('filter');
	const urlEvent = searchParams?.get('event');
	const searchKey = searchParams?.toString() ?? '';
	const initialStatus: StatusFilter = parseDoorStatusFilter(urlFilter) ?? 'all';
	// Any event the URL names is taken as given until the persisted list has
	// loaded; an id that is not in it is replaced below.
	const initialEvent = urlEvent || 'evt_sunday_school';

	const [selectedEvent, setSelectedEvent] = useState(initialEvent);
	const [selectedGrades, setSelectedGrades] = useState<Set<string>>(() => new Set());
	const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatus);
	const [searchQuery, setSearchQuery] = useState('');
	const [selectedChildIds, setSelectedChildIds] = useState<Set<string>>(new Set());
	const [prevSearchKey, setPrevSearchKey] = useState(searchKey);
	const [dismissedNotices, setDismissedNotices] = useState<Set<string>>(new Set());
	const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
	const [childToCheckout, setChildToCheckout] = useState<EnrichedChild | null>(null);
	const [childToTransfer, setChildToTransfer] = useState<EnrichedChild | null>(null);
	/**
	 * Detail surfaces the legacy `ChildCard` owned and the GatherSystem door lost
	 * in #383: the incident detail, the full-size photo, and photo capture. Same
	 * components, same props, same authorization helper as `check-in-view.tsx`.
	 */
	const [selectedIncidents, setSelectedIncidents] = useState<Incident[] | null>(null);
	const [selectedChildForPhoto, setSelectedChildForPhoto] =
		useState<EnrichedChild | null>(null);
	const [viewingPhoto, setViewingPhoto] = useState<{
		name: string;
		url: string;
	} | null>(null);

	const today = getServiceDayIso();

	// Data hooks
	// Check-in events from the `events` table (#561 review, #565): active ones
	// for transfer destinations, all of them for names.
	const {
		events: checkInEvents,
		allEvents: allCheckInEvents,
		isPersisted: eventsPersisted,
		nameOf: eventName,
	} = useCheckInEvents();
	const {
		data: children = EMPTY_CHILDREN,
		isLoading: childrenLoading,
		error: childrenError,
	} = useChildrenForActiveCycle();
	const {
		data: todaysAttendance = EMPTY_ATTENDANCE,
		isLoading: attendanceLoading,
		error: attendanceError,
	} = useAttendance(today);

	/**
	 * Events this screen's picker offers (#565): every active event, plus an
	 * archived one that still has children on site today, so that door stays
	 * reachable for check-out and transfer out until the last child leaves.
	 * Once both lists have loaded, an event the URL named that the picker does
	 * not offer falls back to the first one it does.
	 */
	const pickerEvents = useMemo(
		() => doorEventOptions(allCheckInEvents, onSiteEventIds(todaysAttendance)),
		[allCheckInEvents, todaysAttendance]
	);
	const eventsResolved = eventsPersisted && !attendanceLoading && pickerEvents.length > 0;
	const filterRead = readDoorStatusFilterParam(urlFilter);
	const eventRead = readDoorEventParam(urlEvent, pickerEvents, eventsResolved);
	const offeredEventNames = useMemo(
		() => pickerEvents.map((event) => eventPickerLabel(event)),
		[pickerEvents]
	);
	if (
		eventsPersisted &&
		!attendanceLoading &&
		pickerEvents.length > 0 &&
		!pickerEvents.some((e) => e.id === selectedEvent)
	) {
		setSelectedEvent(pickerEvents[0].id);
	}
	const { data: allGuardians = EMPTY_GUARDIANS } = useGuardians();
	const { data: allHouseholds = EMPTY_HOUSEHOLDS } = useHouseholds();
	const { data: allEmergencyContacts = EMPTY_EMERGENCY_CONTACTS } = useEmergencyContacts();
	const { data: todaysIncidents = EMPTY_INCIDENTS, isLoading: incidentsLoading } =
		useIncidents(today);

	const checkInMutation = useCheckInMutation();
	const checkOutMutation = useCheckOutMutation();
	const transferMutation = useTransferCheckInMutation();
	const showTransfer = canTransferCheckIn(user);

	const loading = childrenLoading || attendanceLoading || incidentsLoading;
	const loadError = childrenError || attendanceError;

	// URL param sync
	if (searchKey !== prevSearchKey) {
		setPrevSearchKey(searchKey);
		// `?? 'all'` for the same reason the initial state has it: the URL is the
		// source of truth for this filter, so arriving at one the screen cannot
		// read must land on the full roster rather than leaving whatever the
		// previous URL selected.
		//
		// This also runs after `writeScreenStateToUrl`, which is why that helper
		// writes the filter as well as the event: the sync reads back the value
		// just chosen and the assignment is a no-op. Writing only the event would
		// reset a hand-picked tab to All.
		setStatusFilter(parseDoorStatusFilter(urlFilter) ?? 'all');
		if (urlEvent) {
			setSelectedEvent(urlEvent);
		}
	}

	/**
	 * Keep the URL describing what is on screen.
	 *
	 * Both parameters are read on entry, so leaving them stale means a reload
	 * silently reverts the screen — and for the event that is not cosmetic: the
	 * next check-in would be written against whichever event the URL still named
	 * while staff believed they were on the one they had picked. It also makes
	 * the door linkable, which is how the admin dashboard already reaches it.
	 *
	 * `replace` rather than `push`, so a shift's worth of tab clicks does not
	 * bury the back button.
	 */
	const writeScreenStateToUrl = (next: {
		status?: StatusFilter;
		event?: string;
	}) => {
		const params = new URLSearchParams(searchKey);
		const filterParam = toDoorFilterParam(next.status ?? statusFilter);
		if (filterParam === null) {
			params.delete('filter');
		} else {
			params.set('filter', filterParam);
		}
		params.set('event', next.event ?? selectedEvent);

		const query = params.toString();
		router.replace(query ? `${pathname}?${query}` : pathname, {
			scroll: false,
		});
	};

	// "/" shortcut for search
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === '/' && e.target instanceof Element && e.target.tagName !== 'INPUT') {
				e.preventDefault();
				document.getElementById('gathersystem-search')?.focus();
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, []);

	const enrichedChildren = useEnrichedDoorChildren({
		children,
		todaysAttendance,
		todaysIncidents,
		incidentsLoading,
		allGuardians,
		allHouseholds,
		allEmergencyContacts,
	});

	// Stats cards (item 2) and live tab counts (item 3) — see lib/door-check-in.
	const stats = useMemo(
		() => computeDoorStats(enrichedChildren, todaysIncidents, selectedEvent),
		[enrichedChildren, todaysIncidents, selectedEvent]
	);
	const statusCounts = useMemo(
		() => countDoorStatuses(enrichedChildren, selectedEvent),
		[enrichedChildren, selectedEvent]
	);

	const currentEventName = useMemo(() => {
		const event = pickerEvents.find((e) => e.id === selectedEvent);
		return event ? eventPickerLabel(event) : 'Select Event';
	}, [pickerEvents, selectedEvent]);

	// Derived from `today` — the same string the roster, counts and incidents are
	// queried with — rather than from `new Date()`. Read independently, the label
	// and the data below it can disagree: whenever the browser's local day differs
	// from the day being queried, the header names one date while the rows belong
	// to another, with nothing on screen to say so.
	const eyebrow = `${currentEventName} · ${format(parseISO(today), 'EEE MMM d')}`;

	const availableGrades = useMemo(() => {
		if (!children) return [];
		const grades = new Set(
			children
				.map((c) => normalizeGradeDisplay(c.grade))
				.filter(Boolean) as string[]
		);
		return Array.from(grades).sort(
			(a, b) => getGradeSortOrder(a) - getGradeSortOrder(b)
		);
	}, [children]);

	const toggleGrade = (grade: string) => {
		setSelectedGrades((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(grade)) {
				newSet.delete(grade);
			} else {
				newSet.add(grade);
			}
			return newSet;
		});
	};

	const toggleChildSelection = (childId: string) => {
		setSelectedChildIds((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(childId)) {
				newSet.delete(childId);
			} else {
				newSet.add(childId);
			}
			return newSet;
		});
	};

	const filteredChildren = useMemo(() => {
		let results = enrichedChildren;

		if (searchQuery) {
			const lowercasedQuery = searchQuery.toLowerCase();
			results = results.filter(
				(child) =>
					child.first_name.toLowerCase().includes(lowercasedQuery) ||
					child.last_name.toLowerCase().includes(lowercasedQuery) ||
					(child.household?.name &&
						child.household.name.toLowerCase().includes(lowercasedQuery))
			);
		}

		if (selectedGrades.size > 0) {
			results = results.filter(
				(child) =>
					child.grade &&
					Array.from(selectedGrades).includes(normalizeGradeDisplay(child.grade))
			);
		}

		return results.filter((child) =>
			matchesDoorStatusFilter(child, statusFilter, selectedEvent)
		);
	}, [searchQuery, enrichedChildren, selectedGrades, statusFilter, selectedEvent]);

	/**
	 * Rows in view that a bulk check-in would act on. A child already on site at
	 * *any* event is excluded, not just at this one — checking a child into two
	 * events at once is what the legacy card's `disabled={!!checkedInEvent}`
	 * prevented.
	 */
	const selectableRows = useMemo(
		() => filteredChildren.filter((child) => !isOnSite(child)),
		[filteredChildren]
	);
	const allSelectableSelected =
		selectableRows.length > 0 &&
		selectableRows.every((child) => selectedChildIds.has(child.child_id));

	const toggleSelectAll = () => {
		setSelectedChildIds((prev) => {
			const next = new Set(prev);
			if (allSelectableSelected) {
				selectableRows.forEach((child) => next.delete(child.child_id));
			} else {
				selectableRows.forEach((child) => next.add(child.child_id));
			}
			return next;
		});
	};

	/** Single-row check-in. Same mutation contract as the legacy screen. */
	const handleCheckIn = async (childId: string) => {
		try {
			await checkInMutation.mutateAsync({
				childId,
				eventId: selectedEvent,
				userId: 'user_admin',
			});
			captureAnalyticsEvent('child_checked_in', { check_in_event: selectedEvent });

			const child = enrichedChildren.find((c) => c.child_id === childId);

			toast({
				title: 'Checked In',
				description: `${child?.first_name} ${
					child?.last_name
				} has been checked in to ${eventName(selectedEvent)}.`,
			});

			setSelectedChildIds((prev) => {
				if (!prev.has(childId)) return prev;
				const next = new Set(prev);
				next.delete(childId);
				return next;
			});
		} catch (e: any) {
			console.error(e);
			toast({
				title: 'Check-in Failed',
				description: e?.message || 'Failed to check in child. Please try again.',
			});
		}
	};

	/**
	 * Check-out. Restores the parity gap against the legacy door screen: the
	 * mutation argument shape, the analytics event, and the toast copy all match
	 * `check-in-view.tsx`, and verification still runs through `CheckoutDialog`
	 * (guardian/emergency-contact PIN or a logged admin override).
	 */
	const handleCheckOut = async (
		childId: string,
		attendanceId: string,
		verifier: { method: 'PIN' | 'other'; value: string; pickedUpBy?: string }
	) => {
		try {
			await checkOutMutation.mutateAsync({
				attendanceId,
				verifier,
			});
			captureAnalyticsEvent('child_checked_out', { check_in_event: selectedEvent });

			const child = enrichedChildren.find((c) => c.child_id === childId);

			toast({
				title: 'Checked Out',
				description: `${child?.first_name} ${child?.last_name} has been checked out successfully.`,
			});
		} catch (e: any) {
			console.error(e);
			toast({
				title: 'Check-out Failed',
				description:
					e?.message || 'Failed to check out child. Please try again.',
			});
		}
	};

	/**
	 * Transfer to another event (#561). Failures are rethrown for the dialog to
	 * show in place; the mutation refreshes the roster either way.
	 */
	const handleTransfer = async (
		child: EnrichedChild,
		attendanceId: string,
		toEventId: string
	) => {
		const fromEventId = child.activeAttendance?.event_id;
		await transferMutation.mutateAsync({ attendanceId, toEventId });
		toast({
			title: 'Transferred',
			description: `${child.first_name} ${child.last_name} moved from ${eventName(fromEventId)} to ${eventName(toEventId)} and is still on site.`,
		});
	};

	const handleCheckInSelected = async () => {
		const childrenToCheckIn = selectableForCheckIn(enrichedChildren, selectedChildIds);

		if (childrenToCheckIn.length === 0) {
			toast({
				title: 'No children to check in',
				description: 'Selected children are already checked in.',
			});
			return;
		}

		try {
			await Promise.all(
				childrenToCheckIn.map((child) =>
					checkInMutation.mutateAsync({
						childId: child.child_id,
						eventId: selectedEvent,
						userId: 'user_admin',
					})
				)
			);

			captureAnalyticsEvent('child_checked_in', {
				check_in_event: selectedEvent,
			});

			toast({
				title: 'Checked In',
				description: `${childrenToCheckIn.length} ${childrenToCheckIn.length === 1 ? 'child' : 'children'} checked in to ${eventName(selectedEvent)}.`,
			});

			setSelectedChildIds(new Set());
		} catch (e: any) {
			console.error(e);
			toast({
				title: 'Check-in Failed',
				description: e?.message || 'Failed to check in children. Please try again.',
			});
		}
	};

	const handlePrintRoster = () => {
		if (typeof window !== 'undefined') window.print();
	};

	if (loading) {
		return <CardGridSkeleton count={8} />;
	}

	const selectedCount = selectedChildIds.size;
	const householdSummary = summarizeSelectedHouseholds(
		enrichedChildren,
		selectedChildIds
	);
	const canCheckIn =
		selectableForCheckIn(enrichedChildren, selectedChildIds).length > 0;
	const hasActiveFilters =
		!!searchQuery || selectedGrades.size > 0 || statusFilter !== 'all';

	return (
		<div className="flex flex-col gap-4 md:gap-6 pb-28">
			{/* Header: event context, Change event, Print roster (item 4) */}
			<div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
				<div>
					<p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">
						{eyebrow}
					</p>
					<h1 className="text-2xl md:text-3xl font-bold font-headline">
						Child Check-In &amp; Out
					</h1>
				</div>
				<div className="flex flex-wrap gap-2 print:hidden">
					<Button variant="outline" onClick={() => setIsEventDialogOpen(true)}>
						Change event
					</Button>
					<Button onClick={handlePrintRoster}>
						<Printer aria-hidden="true" />
						Print roster
					</Button>
				</div>
			</div>

			{eventsPersisted && pickerEvents.length === 0 && <NoCheckInEventsNotice />}

			{loadError && (
				<div
					role="alert"
					className="rounded-md border border-destructive bg-destructive/5 p-3 text-sm text-destructive">
					We could not load the check-in roster. Check the connection and refresh
					before using this screen at the door.
				</div>
			)}

			{/* #456: announce URL params the screen cannot read */}
			<div className="flex flex-col gap-3">
				{filterRead.rejectedRaw &&
					!dismissedNotices.has(`filter:${filterRead.rejectedRaw}`) && (
						<CheckInParamNotice
							param="filter"
							raw={filterRead.rejectedRaw}
							accepted={Array.from(DOOR_STATUS_FILTER_ACCEPTED)}
							onDismiss={() =>
								setDismissedNotices((prev) => {
									const next = new Set(prev);
									next.add(`filter:${filterRead.rejectedRaw}`);
									return next;
								})
							}
						/>
					)}
				{eventRead.rejectedRaw &&
					!dismissedNotices.has(`event:${eventRead.rejectedRaw}`) && (
						<CheckInParamNotice
							param="event"
							raw={eventRead.rejectedRaw}
							accepted={offeredEventNames}
							onDismiss={() =>
								setDismissedNotices((prev) => {
									const next = new Set(prev);
									next.add(`event:${eventRead.rejectedRaw}`);
									return next;
								})
							}
						/>
					)}
			</div>

			<DoorStatsCards stats={stats} />

			<DoorFilterBar
				searchQuery={searchQuery}
				onSearchChange={setSearchQuery}
				statusFilter={statusFilter}
				statusCounts={statusCounts}
				onStatusChange={(next) => {
					setStatusFilter(next);
					writeScreenStateToUrl({ status: next });
				}}
				availableGrades={availableGrades}
				selectedGrades={selectedGrades}
				onToggleGrade={toggleGrade}
				onClearGrades={() => setSelectedGrades(new Set())}
				selectableCount={selectableRows.length}
				allSelectableSelected={allSelectableSelected}
				onToggleSelectAll={toggleSelectAll}
			/>

			<DoorRosterTable
				filteredChildren={filteredChildren}
				hasActiveFilters={hasActiveFilters}
				selectedEvent={selectedEvent}
				selectedChildIds={selectedChildIds}
				selectableCount={selectableRows.length}
				allSelectableSelected={allSelectableSelected}
				user={user}
				showTransfer={showTransfer}
				eventName={eventName}
				onToggleSelectAll={toggleSelectAll}
				onToggleChildSelection={toggleChildSelection}
				onCheckIn={handleCheckIn}
				onCheckoutClick={setChildToCheckout}
				onTransferClick={setChildToTransfer}
				onIncidentsClick={setSelectedIncidents}
				onPhotoCaptureClick={setSelectedChildForPhoto}
				onPhotoViewClick={setViewingPhoto}
			/>

			<DoorSelectionDock
				selectedCount={selectedCount}
				householdSummary={householdSummary}
				canCheckIn={canCheckIn}
				onClear={() => setSelectedChildIds(new Set())}
				onConfirmCheckIn={handleCheckInSelected}
			/>

			<ChangeEventDialog
				open={isEventDialogOpen}
				onOpenChange={setIsEventDialogOpen}
				selectedEvent={selectedEvent}
				pickerEvents={pickerEvents}
				onSelectEvent={(value) => {
					setSelectedEvent(value);
					writeScreenStateToUrl({ event: value });
				}}
			/>

			<CheckoutDialog
				child={childToCheckout}
				onClose={() => setChildToCheckout(null)}
				onCheckout={(childId, attendanceId, verifier) =>
					handleCheckOut(childId, attendanceId, verifier)
				}
			/>

			<TransferCheckInDialog
				child={childToTransfer}
				onClose={() => setChildToTransfer(null)}
				onTransfer={handleTransfer}
				isPending={transferMutation.isPending}
				events={checkInEvents}
				nameOf={eventName}
			/>

			<IncidentDetailsDialog
				incidents={selectedIncidents}
				onClose={() => setSelectedIncidents(null)}
			/>

			<PhotoCaptureDialog
				child={selectedChildForPhoto}
				onClose={() => setSelectedChildForPhoto(null)}
			/>

			<PhotoViewerDialog
				photo={viewingPhoto}
				onClose={() => setViewingPhoto(null)}
			/>
		</div>
	);
}
