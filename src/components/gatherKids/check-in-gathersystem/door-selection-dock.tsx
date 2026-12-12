'use client';

import { Button } from '@/components/ui/button';

interface DoorSelectionDockProps {
	selectedCount: number;
	householdSummary: string | null;
	canCheckIn: boolean;
	onClear: () => void;
	onConfirmCheckIn: () => void;
}

export function DoorSelectionDock({
	selectedCount,
	householdSummary,
	canCheckIn,
	onClear,
	onConfirmCheckIn,
}: DoorSelectionDockProps) {
	if (selectedCount === 0) return null;

	return (
		<div
			role="region"
			aria-label="Check-in selection"
			className="fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg p-3 md:p-4 z-50 print:hidden">
			<div className="max-w-(--breakpoint-xl) mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 md:gap-4">
				<div className="flex items-center justify-between md:justify-start gap-2 md:gap-4 min-w-0">
					<span className="font-semibold text-sm md:text-base whitespace-nowrap">
						{selectedCount} {selectedCount === 1 ? 'child' : 'children'} selected
					</span>
					{householdSummary && (
						<span className="text-xs md:text-sm text-muted-foreground truncate">
							{householdSummary}
						</span>
					)}
					<Button
						variant="ghost"
						size="sm"
						onClick={onClear}
						className="text-xs md:text-sm">
						Clear
					</Button>
				</div>
				<Button
					variant="door"
					size="lg"
					onClick={onConfirmCheckIn}
					disabled={!canCheckIn}
					className="w-full md:w-auto md:min-w-[200px]">
					Confirm check-in · {selectedCount}
				</Button>
			</div>
		</div>
	);
}
