'use client';

import React, { useState } from 'react';
import { createBibleBeeCycle, updateBibleBeeCycle, deleteBibleBeeCycle, getRegistrationCycles } from '@/lib/dal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';

// Year Management Component
export function YearManagement({
	allCycles,
	onYearCreated,
}: {
	allCycles: any[];
	onYearCreated?: (yearId: string) => void;
}) {
	const { toast } = useToast();
	const [isCreating, setIsCreating] = useState(false);
	const [editingYear, setEditingYear] = useState<any>(null);
	const [formData, setFormData] = useState({
		name: '',
		is_active: false,
		cycle_id: '',
	});
	const [confirmDelete, setConfirmDelete] = useState<any>(null);

	// Load registration cycles using dbAdapter pattern
	const [registrationCycles, setRegistrationCycles] = useState<any[]>([]);

	// Load registration cycles on component mount
	React.useEffect(() => {
		const loadRegistrationCycles = async () => {
			try {
								const cycles = await getRegistrationCycles();
				setRegistrationCycles(
					cycles.sort((a, b) => a.cycle_id.localeCompare(b.cycle_id))
				);
			} catch (error) {
				console.error('Error loading registration cycles:', error);
				setRegistrationCycles([]);
			}
		};

		loadRegistrationCycles();
	}, []);

	// Remove individual bibleBeeYears query since we get data from props

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		console.log('Form submission started:', { editingYear, formData });
		try {
			let createdCycle;
			if (editingYear) {
				console.log('Updating Bible Bee cycle:', editingYear.id, formData);
				await updateBibleBeeCycle(editingYear.id, formData);
				setEditingYear(null);
			} else {
				console.log('Creating new Bible Bee cycle:', formData);
				createdCycle = await createBibleBeeCycle(formData);
				setIsCreating(false);
			}

			// If we created a new active cycle, automatically select it
			// Pass the created cycle up to the parent component
			if (createdCycle && formData.is_active && onYearCreated) {
				onYearCreated(createdCycle.id);
			}

			setFormData({
				name: '',
				is_active: false,
				cycle_id: '',
			});
			console.log('Form submission completed successfully');
		} catch (error) {
			console.error('Error saving cycle:', error);
			console.error('Error details:', {
				message: (error as Error).message,
				stack: (error as Error).stack,
				name: (error as Error).name,
				formData,
				editingYear,
			});
			toast({
				title: 'Error Saving Cycle',
				description: error instanceof Error ? error.message : String(error),
				variant: 'destructive',
			});
		}
	};

	const handleDelete = (cycle: any) => {
		setConfirmDelete(cycle);
	};

	const executeDelete = async () => {
		if (!confirmDelete) return;
		try {
			await deleteBibleBeeCycle(confirmDelete.id);
		} catch (error) {
			console.error('Error deleting cycle:', error);
			toast({
				title: 'Error Deleting Cycle',
				description: error instanceof Error ? error.message : String(error),
				variant: 'destructive',
			});
		} finally {
			setConfirmDelete(null);
		}
	};

	const startEdit = (cycle: any) => {
		setEditingYear(cycle);
		setFormData({
			name: cycle.name || cycle.label, // Use name field, fallback to label for legacy data
			is_active: cycle.is_active,
			cycle_id: cycle.cycle_id || '',
		});
		setIsCreating(true);
	};

	return (
		<>
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Bible Bee Cycles</CardTitle>
						<CardDescription>Manage competition cycles</CardDescription>
					</div>
					<Button onClick={() => setIsCreating(true)} disabled={isCreating}>
						<Plus className="h-4 w-4 mr-2" />
						Add Bible Bee Cycle
					</Button>
				</div>
			</CardHeader>
			<CardContent className="space-y-4">
				{isCreating && (
					<form
						onSubmit={handleSubmit}
						className="space-y-4 p-4 border rounded-lg">
						<div>
							<Label htmlFor="cycle-name">Bible Bee Cycle Name</Label>
							<Input
								id="cycle-name"
								placeholder="e.g., Fall 2025 Bible Bee"
								value={formData.name}
								onChange={(e) =>
									setFormData({ ...formData, name: e.target.value })
								}
								required
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="cycle-id">Registration Cycle</Label>
							<select
								id="cycle-id"
								className="w-full px-3 py-2 border rounded-md"
								value={formData.cycle_id}
								onChange={(e) =>
									setFormData({ ...formData, cycle_id: e.target.value })
								}
								required>
								<option value="">Select a registration cycle</option>
								{registrationCycles?.map((cycle) => (
									<option key={cycle.cycle_id} value={cycle.cycle_id}>
										{cycle.name} ({cycle.is_active ? 'Active' : 'Inactive'})
									</option>
								))}
							</select>
							{!registrationCycles?.length && (
								<p className="text-sm text-yellow-600">
									No registration cycles found. Please create one first.
								</p>
							)}
						</div>
						<div className="flex items-center space-x-2">
							<input
								type="checkbox"
								id="is-active"
								checked={formData.is_active}
								onChange={(e) =>
									setFormData({ ...formData, is_active: e.target.checked })
								}
								className="rounded"
							/>
							<Label htmlFor="is-active">Active Year</Label>
						</div>
						<div className="flex gap-2">
							<Button type="submit">{editingYear ? 'Update' : 'Create'}</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsCreating(false);
									setEditingYear(null);
									setFormData({
										name: '',
										is_active: false,
										cycle_id: '',
									});
								}}>
								Cancel
							</Button>
						</div>
					</form>
				)}

				{allCycles && allCycles.length > 0 ? (
					<div className="space-y-2">
						{allCycles.map((cycle) => (
							<div
								key={cycle.id}
								className="flex items-center justify-between p-3 border rounded-lg">
								<div>
									<h3 className="font-medium">{cycle.label}</h3>
									<div className="flex flex-wrap gap-1 mt-1">
										{cycle.is_active && <Badge variant="default">Active</Badge>}
										{cycle._isLegacy && <Badge variant="outline">Legacy</Badge>}
										{cycle.cycle_id && (
											<Badge variant="outline" className="bg-blue-50">
												Cycle: {cycle.cycle_id}
											</Badge>
										)}
										{!cycle._isLegacy && !cycle.cycle_id && (
											<Badge
												variant="outline"
												className="bg-yellow-50 text-yellow-800">
												No Cycle Linked
											</Badge>
										)}
									</div>
								</div>
								<div className="flex gap-2">
									{!cycle._isLegacy && (
										<>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => startEdit(cycle)}>
												<Edit2 className="h-4 w-4" />
											</Button>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => handleDelete(cycle)}>
												<Trash2 className="h-4 w-4" />
											</Button>
										</>
									)}
									{cycle._isLegacy && (
										<Badge variant="secondary" className="text-xs">
											Read-only
										</Badge>
									)}
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="text-center py-8 text-muted-foreground">
						No Bible Bee years or legacy competition years found
					</div>
				)}
			</CardContent>
		</Card>

		{/* MAINT-28: ConfirmationDialog replaces confirm() */}
		<ConfirmationDialog
			isOpen={!!confirmDelete}
			title="Delete Bible Bee Cycle"
			description={
				confirmDelete
					? `Delete cycle "${confirmDelete.label}"? This will also delete all divisions, enrollments, and overrides.`
					: ''
			}
			onConfirm={executeDelete}
			onCancel={() => setConfirmDelete(null)}
			confirmText="Delete"
			variant="destructive"
		/>
	</>
	);
}
