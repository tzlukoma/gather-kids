'use client';

import React, { useState } from 'react';
import { createEssayPrompt, updateEssayPrompt, deleteEssayPrompt } from '@/lib/dal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';
import { EssayPromptDisplay } from '@/components/gatherKids/essay-card';
import { EssayRichTextEditor } from '@/components/gatherKids/essay-rich-text-editor';
import { isEssayHtmlEmpty } from '@/lib/essay-prompt-content';

export function EssayManagement({
	yearId,
	yearLabel,
	essayPrompts,
	divisions,
	selectedCycle,
	onRefresh,
}: {
	yearId: string;
	yearLabel: string;
	essayPrompts: any[];
	divisions: any[];
	selectedCycle: any;
	onRefresh: () => void;
}) {
	const { toast } = useToast();
	const [isCreating, setIsCreating] = useState(false);
	const [editingEssay, setEditingEssay] = useState<any>(null);
	const [confirmDelete, setConfirmDelete] = useState<any>(null);
	const [formData, setFormData] = useState({
		division_id: '',
		title: '',
		prompt: '',
		instructions: '',
		due_date: '',
		due_time: '',
	});
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		if (isEssayHtmlEmpty(formData.prompt)) {
			setError('Essay prompt is required');
			return;
		}
		try {
			console.log('Form data before submission:', formData);

			// Combine date and time into ISO string
			let dueDateISO = null;
			if (formData.due_date) {
				const dateTime = formData.due_time
					? `${formData.due_date}T${formData.due_time}:00`
					: `${formData.due_date}T23:59:59`; // Default to end of day if no time specified

				// Create date in UTC to avoid timezone conversion issues
				const [year, month, day] = formData.due_date.split('-');
				const time = formData.due_time || '23:59';
				const [hours, minutes] = time.split(':');

				dueDateISO = new Date(
					Date.UTC(
						parseInt(year),
						parseInt(month) - 1, // months are 0-indexed
						parseInt(day),
						parseInt(hours),
						parseInt(minutes),
						0 // seconds
					)
				).toISOString();

				console.log('Combined date/time:', dateTime, 'UTC ISO:', dueDateISO);
			}

			const essayData = {
				bible_bee_cycle_id: yearId,
				division_id: formData.division_id || undefined, // Optional for cycle-wide prompts
				title: formData.title,
				prompt: formData.prompt,
				instructions: formData.instructions,
				due_date: dueDateISO || new Date().toISOString(), // Default to now if not provided
			};

			if (editingEssay) {
				await updateEssayPrompt(editingEssay.id, essayData);
				toast({
					title: 'Essay Prompt Updated',
					description: 'Essay prompt has been successfully updated.',
				});
				setEditingEssay(null);
				setIsCreating(false);
				// Trigger refresh of essay prompts list
				onRefresh();
			} else {
				await createEssayPrompt({ id: crypto.randomUUID(), ...essayData });
				toast({
					title: 'Essay Prompt Created',
					description: 'Essay prompt has been successfully created.',
				});
				setIsCreating(false);
				// Trigger refresh of essay prompts list
				onRefresh();
			}
			setFormData({
				division_id: '',
				title: '',
				prompt: '',
				instructions: '',
				due_date: '',
				due_time: '',
			});
		} catch (error: any) {
			console.error('Error saving essay prompt:', error);
			setError(error.message || 'Error saving essay prompt');
		}
	};

	const handleDelete = (essay: any) => {
		setConfirmDelete(essay);
	};

	const executeDelete = async () => {
		if (!confirmDelete) return;
		const divisionName = confirmDelete.division_id
			? divisions.find((d: any) => d.id === confirmDelete.division_id)?.name
			: undefined;
		try {
			await deleteEssayPrompt(confirmDelete.id);
			toast({
				title: 'Essay Prompt Deleted',
				description: 'Essay prompt has been successfully deleted.',
			});
			onRefresh();
		} catch (error: any) {
			console.error('Error deleting essay prompt:', error);
			setError(error.message || 'Error deleting essay prompt');
		} finally {
			setConfirmDelete(null);
		}
	};

	const startEdit = (essay: any) => {
		setEditingEssay(essay);
		console.log('Starting edit for essay:', essay);

		// Parse the due_date to extract date and time
		let dueDate = '';
		let dueTime = '';
		if (essay.due_date) {
			console.log('Original due_date:', essay.due_date);
			if (essay.due_date.includes('T')) {
				// Parse UTC date and convert to local time for display
				const utcDate = new Date(essay.due_date);
				dueDate = utcDate.toISOString().split('T')[0]; // Get YYYY-MM-DD

				// Format time in HH:MM format for the time input
				const hours = utcDate.getUTCHours().toString().padStart(2, '0');
				const minutes = utcDate.getUTCMinutes().toString().padStart(2, '0');
				dueTime = `${hours}:${minutes}`;

				console.log(
					'Parsed UTC date:',
					utcDate,
					'Local date:',
					dueDate,
					'Time:',
					dueTime
				);
			} else {
				dueDate = essay.due_date;
			}
		}

		setFormData({
			division_id: essay.division_id || '',
			title: essay.title || '',
			prompt: essay.prompt || '',
			instructions: essay.instructions || '',
			due_date: dueDate,
			due_time: dueTime,
		});
		setIsCreating(true);
		setError(null);
	};

	return (
		<>
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Essay Prompts - {yearLabel}</CardTitle>
						<CardDescription>
							Manage essay prompts for different divisions
						</CardDescription>
					</div>
					<Button onClick={() => setIsCreating(true)} disabled={isCreating}>
						<Plus className="h-4 w-4 mr-2" />
						Add Essay Prompt
					</Button>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				{error && (
					<Alert variant="destructive">
						<AlertTriangle className="h-4 w-4" />
						<AlertTitle>Error</AlertTitle>
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				)}

				{isCreating && (
					<form
						onSubmit={handleSubmit}
						className="space-y-4 p-4 border rounded-lg">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="division-id">Division (Optional)</Label>
								<Select
									value={formData.division_id || 'all'}
									onValueChange={(value) =>
										setFormData({
											...formData,
											division_id: value === 'all' ? '' : value,
										})
									}>
									<SelectTrigger id="division-id">
										<SelectValue placeholder="All Divisions" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Divisions</SelectItem>
										{divisions.map((division) => (
											<SelectItem key={division.id} value={division.id}>
												{division.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="due-date">Due Date (Optional)</Label>
								<Input
									id="due-date"
									type="date"
									value={formData.due_date}
									onChange={(e) =>
										setFormData({ ...formData, due_date: e.target.value })
									}
								/>
							</div>
							<div>
								<Label htmlFor="due-time">Due Time (Optional)</Label>
								<Input
									id="due-time"
									type="time"
									value={formData.due_time}
									onChange={(e) =>
										setFormData({ ...formData, due_time: e.target.value })
									}
								/>
							</div>
						</div>
						<div>
							<Label htmlFor="title">Essay Title</Label>
							<Input
								id="title"
								placeholder="Enter essay title..."
								value={formData.title}
								onChange={(e) =>
									setFormData({ ...formData, title: e.target.value })
								}
								required
							/>
						</div>
						<div>
							<Label htmlFor="prompt">Essay Prompt</Label>
							<EssayRichTextEditor
								id="prompt"
								aria-label="Essay prompt"
								placeholder="Enter the essay prompt..."
								value={formData.prompt}
								onChange={(html) =>
									setFormData({ ...formData, prompt: html })
								}
								minHeightClassName="min-h-24"
							/>
						</div>
						<div>
							<Label htmlFor="instructions">Instructions (Optional)</Label>
							<EssayRichTextEditor
								id="instructions"
								aria-label="Essay instructions"
								placeholder="Enter additional instructions..."
								value={formData.instructions}
								onChange={(html) =>
									setFormData({ ...formData, instructions: html })
								}
								minHeightClassName="min-h-16"
							/>
						</div>
						<div className="flex gap-2">
							<Button type="submit">
								{editingEssay ? 'Update' : 'Create'}
							</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsCreating(false);
									setEditingEssay(null);
									setFormData({
										division_id: '',
										title: '',
										prompt: '',
										instructions: '',
										due_date: '',
										due_time: '',
									});
									setError(null);
								}}>
								Cancel
							</Button>
						</div>
					</form>
				)}

				{essayPrompts && essayPrompts.length > 0 ? (
					<div className="space-y-2">
						{essayPrompts.map((essay) => {
							// Look up division name from divisions array
							const divisionName = essay.division_id
								? divisions.find((d) => d.id === essay.division_id)?.name
								: undefined;

							return (
								<div
									key={essay.id}
									className="flex items-start justify-between p-3 border rounded-lg">
									<div className="space-y-2 flex-1 min-w-0">
										<h3 className="font-medium">
											{divisionName || 'All Divisions'}
										</h3>
										<EssayPromptDisplay
											title={essay.title}
											prompt={essay.prompt}
											instructions={essay.instructions}
											due_date={essay.due_date}
											showTitle
										/>
									</div>
									<div className="flex gap-2">
										<Button
											variant="ghost"
											size="sm"
											onClick={() => startEdit(essay)}>
											<Edit2 className="h-4 w-4" />
										</Button>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => handleDelete(essay)}>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							);
						})}
					</div>
				) : (
					<div className="text-center py-8 text-muted-foreground">
						No essay prompts created yet
					</div>
				)}
			</CardContent>
		</Card>
		<ConfirmationDialog
			isOpen={!!confirmDelete}
			onCancel={() => setConfirmDelete(null)}
			onConfirm={executeDelete}
			title="Delete Essay Prompt"
			description={`Are you sure you want to delete the essay prompt "${confirmDelete?.title}"? This action cannot be undone.`}
			confirmText="Delete"
			variant="destructive"
		/>
		</>
	);
}
