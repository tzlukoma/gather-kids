'use client';

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { eventPickerLabel, type CheckInEvent } from '@/lib/check-in-events';

interface ChangeEventDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	selectedEvent: string;
	pickerEvents: CheckInEvent[];
	onSelectEvent: (eventId: string) => void;
}

export function ChangeEventDialog({
	open,
	onOpenChange,
	selectedEvent,
	pickerEvents,
	onSelectEvent,
}: ChangeEventDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Change Event</DialogTitle>
					<DialogDescription>
						Select the event you want to manage check-ins for.
					</DialogDescription>
				</DialogHeader>
				<RadioGroup
					value={selectedEvent}
					onValueChange={(value) => {
						onSelectEvent(value);
						onOpenChange(false);
					}}
					className="space-y-2">
					{pickerEvents.map((event) => (
						<Label
							key={event.id}
							htmlFor={`gathersystem-event-${event.id}`}
							className="flex items-center gap-4 p-4 border rounded-md cursor-pointer hover:bg-muted/50 has-[input:checked]:bg-muted has-[input:checked]:border-primary">
							<RadioGroupItem
								value={event.id}
								id={`gathersystem-event-${event.id}`}
							/>
							<span>{eventPickerLabel(event)}</span>
						</Label>
					))}
				</RadioGroup>
			</DialogContent>
		</Dialog>
	);
}
