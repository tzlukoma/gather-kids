'use client';

import React, { useState } from 'react';
import { normalizeGradeDisplay } from '@/lib/gradeUtils';
import { createEnrollmentOverride, updateEnrollmentOverride, deleteEnrollmentOverride, deleteEnrollmentOverrideByChild, applyEnrollmentOverride, removeEnrollmentOverrideEffect, getEnrollmentOverridesForYear } from '@/lib/dal';
import { gradeCodeToLabel } from '@/lib/gradeUtils';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';
import { useChildren } from '@/hooks/data';
import { isActiveValue } from './utils';

export function OverrideManagement({
	yearId,
	yearLabel,
	divisions,
	selectedCycle,
}: {
	yearId: string;
	yearLabel: string;
	divisions: any[];
	selectedCycle: any;
}) {
	const { toast } = useToast();
	const [isCreating, setIsCreating] = useState(false);
	const [editingOverride, setEditingOverride] = useState<any>(null);
	const [confirmDelete, setConfirmDelete] = useState<any>(null);
	const [searchTerm, setSearchTerm] = useState('');
	const [selectedChild, setSelectedChild] = useState<any>(null);
	const [formData, setFormData] = useState({
		division_id: '',
		reason: '',
	});
	const [error, setError] = useState<string | null>(null);

	// Load data using dbAdapter pattern
	const { data: allChildren = [] } = useChildren();
	const children = React.useMemo(
		() => allChildren.filter((c) => !!c && isActiveValue(c?.is_active)),
		[allChildren],
	);
	const [overrides, setOverrides] = useState<any[]>([]);

	React.useEffect(() => {
		if (!yearId) {
			return;
		}
		let cancelled = false;
		async function loadOverrides() {
			try {
				const overridesData = await getEnrollmentOverridesForYear(yearId);
				if (!cancelled) setOverrides(overridesData);
			} catch (error) {
				console.error('Error loading overrides:', error);
				if (!cancelled) setOverrides([]);
			}
		}
		void loadOverrides();
		return () => {
			cancelled = true;
		};
	}, [yearId]);

	const enrichedOverrides = React.useMemo(() => {
		if (!yearId || !overrides || !children) return [];

		return overrides.map((override) => {
			const child = children.find((c) => c.child_id === override.child_id);
			const division = divisions.find((d) => d.id === override.division_id);
			return {
				...override,
				child_name: child
					? `${child.first_name} ${child.last_name}`
					: 'Unknown Child',
				child_grade: normalizeGradeDisplay(child?.grade) || 'Unknown',
				division_name: division?.name || 'Unknown Division',
			};
		});
	}, [yearId, overrides, children, divisions]);

	// Filter children for search
	const filteredChildren = React.useMemo(() => {
		if (!children || !searchTerm) return [];

		const term = searchTerm.toLowerCase();
		return children.filter(
			(child) =>
				`${child.first_name} ${child.last_name}`.toLowerCase().includes(term) ||
				child.first_name.toLowerCase().includes(term) ||
				child.last_name.toLowerCase().includes(term)
		);
	}, [children, searchTerm]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedChild) return;

		setError(null);
		try {
			const overrideData = {
				bible_bee_cycle_id: yearId,
				child_id: selectedChild.child_id,
				division_id: formData.division_id,
				reason: formData.reason,
				created_by: 'admin', // TODO: Get from auth context
			};

			if (editingOverride) {
				await updateEnrollmentOverride(editingOverride.id, overrideData);
				// Apply the override immediately to the actual enrollment
				await applyEnrollmentOverride(
					selectedChild.child_id,
					yearId,
					formData.division_id
				);
				toast({
					title: 'Override Updated',
					description: `Override for ${selectedChild.first_name} ${selectedChild.last_name} has been updated.`,
				});
			} else {
				// Delete existing override first (if any)
				await deleteEnrollmentOverrideByChild(selectedChild.child_id);
				// Create new override
				await createEnrollmentOverride({ id: crypto.randomUUID(), ...overrideData });
				// Apply the override immediately to the actual enrollment
				await applyEnrollmentOverride(
					selectedChild.child_id,
					yearId,
					formData.division_id
				);
				toast({
					title: 'Override Created',
					description: `Override for ${selectedChild.first_name} ${selectedChild.last_name} has been created.`,
				});
			}

			// Refresh the overrides list to show updated data
			const updatedOverrides = await getEnrollmentOverridesForYear(yearId);
			setOverrides(updatedOverrides);

			setIsCreating(false);
			setEditingOverride(null);
			setSelectedChild(null);
			setFormData({ division_id: '', reason: '' });
			setSearchTerm('');
		} catch (error: any) {
			console.error('Error saving override:', error);
			setError(error.message || 'Error saving override');
		}
	};

	const handleDelete = (override: any) => {
		setConfirmDelete(override);
	};

	const executeDelete = async () => {
		if (!confirmDelete) return;
		try {
			await deleteEnrollmentOverride(confirmDelete.id);
			// Remove the override effect from the actual enrollment
			await removeEnrollmentOverrideEffect(confirmDelete.child_id, yearId);

			// Refresh the overrides list to show updated data
			const updatedOverrides = await getEnrollmentOverridesForYear(yearId);
			setOverrides(updatedOverrides);

			toast({
				title: 'Override Deleted',
				description: `Override for ${confirmDelete.child_name} has been deleted.`,
			});
		} catch (error: any) {
			console.error('Error deleting override:', error);
			setError(error.message || 'Error deleting override');
		} finally {
			setConfirmDelete(null);
		}
	};

	const startEdit = (override: any) => {
		const child = children?.find((c) => c.child_id === override.child_id);
		setEditingOverride(override);
		setSelectedChild(child);
		setFormData({
			division_id: override.division_id,
			reason: override.reason || '',
		});
		setIsCreating(true);
		setError(null);
	};

	const selectChild = (child: any) => {
		setSelectedChild(child);
		setSearchTerm(`${child.first_name} ${child.last_name}`);
	};

	return (
		<>
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Manual Overrides - {yearLabel}</CardTitle>
						<CardDescription>
							Manually assign children to specific divisions
						</CardDescription>
					</div>
					<Button onClick={() => setIsCreating(true)} disabled={isCreating}>
						<Plus className="h-4 w-4 mr-2" />
						Add Override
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
						<div>
							<Label htmlFor="child-search">Search Child</Label>
							<Input
								id="child-search"
								placeholder="Start typing child's name..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								disabled={!!editingOverride}
							/>
							{searchTerm && !selectedChild && filteredChildren.length > 0 && (
								<div className="mt-2 max-h-32 overflow-auto border rounded">
									{filteredChildren.slice(0, 10).map((child) => (
										<div
											key={child.child_id}
											className="p-2 hover:bg-muted cursor-pointer border-b last:border-b-0"
											onClick={() => selectChild(child)}>
											<div className="font-medium">
												{child.first_name} {child.last_name}
											</div>
											<div className="text-sm text-muted-foreground">
												Grade: {child.grade || 'Unknown'}
											</div>
										</div>
									))}
									{filteredChildren.length > 10 && (
										<div className="p-2 text-center text-muted-foreground text-sm">
											... and {filteredChildren.length - 10} more matches
										</div>
									)}
								</div>
							)}
							{selectedChild && (
								<div className="mt-2 p-2 bg-muted rounded flex items-center justify-between">
									<div>
										<div className="font-medium">
											{selectedChild.first_name} {selectedChild.last_name}
										</div>
										<div className="text-sm text-muted-foreground">
											Grade: {selectedChild.grade || 'Unknown'}
										</div>
									</div>
									{!editingOverride && (
										<Button
											size="sm"
											variant="ghost"
											onClick={() => {
												setSelectedChild(null);
												setSearchTerm('');
											}}>
											✕
										</Button>
									)}
								</div>
							)}
						</div>

						<div>
							<Label htmlFor="division-select">Target Division</Label>
							<Select
								value={formData.division_id || undefined}
								onValueChange={(value) =>
									setFormData({ ...formData, division_id: value })
								}>
								<SelectTrigger id="division-select">
									<SelectValue placeholder="Select division..." />
								</SelectTrigger>
								<SelectContent>
									{divisions.map((division) => (
										<SelectItem key={division.id} value={division.id}>
											{division.name} ({gradeCodeToLabel(division.min_grade)} -{' '}
											{gradeCodeToLabel(division.max_grade)})
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div>
							<Label htmlFor="reason">Reason (Optional)</Label>
							<Textarea
								id="reason"
								placeholder="Reason for manual override..."
								value={formData.reason}
								onChange={(e) =>
									setFormData({ ...formData, reason: e.target.value })
								}
								rows={3}
							/>
						</div>

						<div className="flex gap-2">
							<Button
								type="submit"
								disabled={!selectedChild || !formData.division_id}>
								{editingOverride ? 'Update' : 'Create'} Override
							</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsCreating(false);
									setEditingOverride(null);
									setSelectedChild(null);
									setFormData({ division_id: '', reason: '' });
									setSearchTerm('');
									setError(null);
								}}>
								Cancel
							</Button>
						</div>
					</form>
				)}

				{/* Existing Overrides */}
				{enrichedOverrides && enrichedOverrides.length > 0 ? (
					<div>
						<h4 className="font-medium mb-2">
							Existing Overrides ({enrichedOverrides.length})
						</h4>
						<div className="space-y-2">
							{enrichedOverrides.map((override) => (
								<div
									key={override.id}
									className="flex items-start justify-between p-3 border rounded-lg">
									<div className="space-y-1 flex-1">
										<h3 className="font-medium">{override.child_name}</h3>
										<div className="text-sm text-muted-foreground space-y-1">
											<div>
												Grade: {normalizeGradeDisplay(override.child_grade)}
											</div>
											<div>Division: {override.division_name}</div>
											{override.reason && <div>Reason: {override.reason}</div>}
											<div>
												Created:{' '}
												{new Date(override.created_at).toLocaleDateString()}
											</div>
											{override.created_by && (
												<div>By: {override.created_by}</div>
											)}
										</div>
									</div>
									<div className="flex gap-2">
										<Button
											variant="ghost"
											size="sm"
											onClick={() => startEdit(override)}>
											<Edit2 className="h-4 w-4" />
										</Button>
										<Button
											variant="ghost"
											size="sm"
											onClick={() => handleDelete(override)}>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>
							))}
						</div>
					</div>
				) : (
					<div className="text-center py-8 text-muted-foreground">
						No manual overrides created yet
					</div>
				)}
			</CardContent>
		</Card>
		<ConfirmationDialog
			isOpen={!!confirmDelete}
			onCancel={() => setConfirmDelete(null)}
			onConfirm={executeDelete}
			title="Delete Override"
			description={`Are you sure you want to delete the override for ${confirmDelete?.child_name}? This action cannot be undone.`}
			confirmText="Delete"
			variant="destructive"
		/>
		</>
	);
}
