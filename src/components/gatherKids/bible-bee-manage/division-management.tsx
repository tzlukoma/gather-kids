'use client';

import React, { useState } from 'react';
import { createDivision, updateDivision, deleteDivision, recalculateMinimumBoundaries } from '@/lib/dal';
import { gradeCodeToLabel } from '@/lib/gradeUtils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, Calculator, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';

// Division Management Component
export function DivisionManagement({
	yearId,
	yearLabel,
	divisions,
	selectedCycle,
	onRefresh,
}: {
	yearId: string;
	yearLabel: string;
	divisions: any[];
	selectedCycle: any;
	onRefresh: () => void;
}) {
	const { toast } = useToast();
	const [isCreating, setIsCreating] = useState(false);
	const [editingDivision, setEditingDivision] = useState<any>(null);
	const [confirmDelete, setConfirmDelete] = useState<any>(null);
	const [formData, setFormData] = useState({
		name: '',
		minimum_required: 0,
		min_grade: -1,
		max_grade: 12,
	});
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		try {
			if (editingDivision) {
				await updateDivision(editingDivision.id, formData);
				toast({
					title: `${formData.name} Division Updated`,
					description: 'Division information has been successfully updated.',
				});
				setEditingDivision(null);
				setIsCreating(false);
				// Trigger refresh of divisions list
				onRefresh();
			} else {
				await createDivision({
					id: crypto.randomUUID(),
					...formData,
					bible_bee_cycle_id: yearId,
				});
				setIsCreating(false);
				// Trigger refresh of divisions list
				onRefresh();
			}
			setFormData({
				name: '',
				minimum_required: 0,
				min_grade: -1,
				max_grade: 12,
			});
		} catch (error: any) {
			console.error('Error saving division:', error);
			setError(error.message || 'Error saving division');
		}
	};

	const handleDelete = (division: any) => {
		setConfirmDelete(division);
	};

	const executeDelete = async () => {
		if (!confirmDelete) return;
		try {
			await deleteDivision(confirmDelete.id);
			onRefresh();
		} catch (error) {
			console.error('Error deleting division:', error);
			toast({
				title: 'Error Deleting Division',
				description: String(error),
				variant: 'destructive',
			});
		} finally {
			setConfirmDelete(null);
		}
	};

	const startEdit = (division: any) => {
		setEditingDivision(division);
		setFormData({
			name: division.name,
			minimum_required: division.minimum_required,
			min_grade: division.min_grade,
			max_grade: division.max_grade,
		});
		setIsCreating(true);
		setError(null);
	};

	const handleRecalculateBoundaries = async () => {
		try {
			await recalculateMinimumBoundaries(yearId);
			toast({
				title: 'Boundaries Recalculated',
				description: 'Minimum boundaries have been recalculated successfully.',
			});
		} catch (error) {
			console.error('Error recalculating boundaries:', error);
			toast({
				title: 'Error Recalculating Boundaries',
				description: String(error),
				variant: 'destructive',
			});
		}
	};

	return (
		<>
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Divisions - {yearLabel}</CardTitle>
						<CardDescription>
							Manage grade-based divisions with non-overlapping ranges
						</CardDescription>
					</div>
					<div className="flex gap-2">
						<Button variant="outline" onClick={handleRecalculateBoundaries}>
							<Calculator className="h-4 w-4 mr-2" />
							Recalculate Boundaries
						</Button>
						<Button onClick={() => setIsCreating(true)} disabled={isCreating}>
							<Plus className="h-4 w-4 mr-2" />
							Add Division
						</Button>
					</div>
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
								<Label htmlFor="division-name">Division Name</Label>
								<Input
									id="division-name"
									placeholder="e.g., Primary, Junior, Senior"
									value={formData.name}
									onChange={(e) =>
										setFormData({ ...formData, name: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor="minimum-required">Minimum Required</Label>
								<Input
									id="minimum-required"
									type="text"
									inputMode="numeric"
									pattern="[0-9]*"
									value={formData.minimum_required.toString()}
									onChange={(e) => {
										// Only allow numeric characters and remove leading zeros
										const cleanValue =
											e.target.value
												.replace(/[^0-9]/g, '')
												.replace(/^0+/, '') || '0';
										setFormData({
											...formData,
											minimum_required: parseInt(cleanValue) || 0,
										});
									}}
									required
								/>
							</div>
							<div>
								<Label htmlFor="min-grade">
									Minimum Grade ({gradeCodeToLabel(formData.min_grade)})
								</Label>
								<Select
									value={formData.min_grade.toString()}
									onValueChange={(value) =>
										setFormData({ ...formData, min_grade: parseInt(value) })
									}>
									<SelectTrigger id="min-grade">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{Array.from({ length: 14 }, (_, i) => (
											<SelectItem key={i} value={(i - 1).toString()}>
												{gradeCodeToLabel(i - 1)}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
							<div>
								<Label htmlFor="max-grade">
									Maximum Grade ({gradeCodeToLabel(formData.max_grade)})
								</Label>
								<Select
									value={formData.max_grade.toString()}
									onValueChange={(value) =>
										setFormData({ ...formData, max_grade: parseInt(value) })
									}>
									<SelectTrigger id="max-grade">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{Array.from({ length: 14 }, (_, i) => (
											<SelectItem key={i} value={(i - 1).toString()}>
												{gradeCodeToLabel(i - 1)}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						</div>
						<div className="flex gap-2">
							<Button type="submit">
								{editingDivision ? 'Update' : 'Create'}
							</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsCreating(false);
									setEditingDivision(null);
									setFormData({
										name: '',
										minimum_required: 0,
										min_grade: 0,
										max_grade: 12,
									});
									setError(null);
								}}>
								Cancel
							</Button>
						</div>
					</form>
				)}

				{divisions && divisions.length > 0 ? (
					<div className="space-y-2">
						{divisions.map((division) => (
							<div
								key={division.id}
								className="flex items-center justify-between p-3 border rounded-lg">
								<div className="space-y-1">
									<h3 className="font-medium">{division.name}</h3>
									<div className="text-sm text-muted-foreground space-y-1">
										<div>
											Grade Range: {gradeCodeToLabel(division.min_grade)} -{' '}
											{gradeCodeToLabel(division.max_grade)}
										</div>
										<div>
											Minimum Required: {division.minimum_required} scriptures
										</div>
										{division.min_last_order !== undefined && (
											<div>
												Minimum Boundary: Order #{division.min_last_order}
											</div>
										)}
									</div>
								</div>
								<div className="flex gap-2">
									<Button
										variant="ghost"
										size="sm"
										onClick={() => startEdit(division)}>
										<Edit2 className="h-4 w-4" />
									</Button>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => handleDelete(division)}>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="text-center py-8 text-muted-foreground">
						No divisions created yet
					</div>
				)}
			</CardContent>
		</Card>

		{/* MAINT-28: ConfirmationDialog replaces confirm() */}
		<ConfirmationDialog
			isOpen={!!confirmDelete}
			title="Delete Division"
			description={
				confirmDelete
					? `Delete division "${confirmDelete.name}"? This will also delete related enrollments.`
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
