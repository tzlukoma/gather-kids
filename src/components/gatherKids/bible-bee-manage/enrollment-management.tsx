'use client';

import React, { useState, useCallback } from 'react';
import { normalizeGradeDisplay } from '@/lib/gradeUtils';
import { previewAutoEnrollment, commitAutoEnrollment, getRegistrationCycles, getMinistries } from '@/lib/dal';
import { dbAdapter } from '@/lib/dal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { isActiveValue } from './utils';

async function fetchAutoEnrollmentPreview(
	yearId: string,
	divisions: { length: number }[],
): Promise<{ preview?: unknown; error?: string }> {
	console.log('Loading auto-enrollment preview for year:', yearId);
	console.log('Available divisions:', divisions.length);

	const allCycles = await getRegistrationCycles();
	const currentCycle = allCycles.find((c) => isActiveValue(c?.is_active));
	if (!currentCycle) {
		return {
			error:
				'No active registration cycle found. Please contact an administrator.',
		};
	}

	const allMinistries = await getMinistries();
	const bibleBeeMinistry = allMinistries.find((m: { code?: string }) => m.code === 'bible-bee');
	if (!bibleBeeMinistry) {
		return {
			error: 'Bible Bee ministry not found. Please contact an administrator.',
		};
	}

	const allEnrollments = await dbAdapter.listMinistryEnrollments();
	const bibleBeeEnrollments = allEnrollments.filter((e: {
		cycle_id?: string;
		ministry_id?: string;
		status?: string;
	}) => {
		try {
			return (
				String(e.cycle_id) === String(currentCycle.cycle_id) &&
				String(e.ministry_id) === String(bibleBeeMinistry.ministry_id) &&
				e.status === 'enrolled'
			);
		} catch {
			return false;
		}
	}).length;

	console.log('Children enrolled in Bible Bee:', bibleBeeEnrollments);

	if (bibleBeeEnrollments === 0) {
		return {
			error:
				'No children enrolled in Bible Bee ministry for the current registration cycle. Please ensure children are enrolled in Bible Bee ministry.',
		};
	}

	if (divisions.length === 0) {
		return {
			error: 'No divisions found for this year. Please create divisions first.',
		};
	}

	const previewData = await previewAutoEnrollment(yearId);
	console.log('Preview data:', previewData);
	return { preview: previewData };
}

export function EnrollmentManagement({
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
	const previewKey = `${yearId}:${divisions.length}`;
	const [preview, setPreview] = useState<any>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [prevPreviewKey, setPrevPreviewKey] = useState('');

	if (previewKey !== prevPreviewKey) {
		setPrevPreviewKey(previewKey);
		setPreview(null);
		setError(null);
		setIsLoading(Boolean(yearId));
	}

	const loadPreview = useCallback(async () => {
		setIsLoading(true);
		setError(null);
		try {
			const result = await fetchAutoEnrollmentPreview(yearId, divisions);
			if (result.error) {
				setError(result.error);
				setPreview(null);
				return;
			}
			setPreview(result.preview);
		} catch (error: any) {
			console.error('Error loading preview:', error);
			setError(error.message || 'Error loading enrollment preview');
		} finally {
			setIsLoading(false);
		}
	}, [yearId, divisions]);

	React.useEffect(() => {
		if (!yearId) {
			return;
		}
		let cancelled = false;
		(async () => {
			try {
				const result = await fetchAutoEnrollmentPreview(yearId, divisions);
				if (cancelled) {
					return;
				}
				if (result.error) {
					setError(result.error);
					setPreview(null);
				} else {
					setPreview(result.preview);
				}
			} catch (error: any) {
				if (!cancelled) {
					console.error('Error loading preview:', error);
					setError(error.message || 'Error loading enrollment preview');
				}
			} finally {
				if (!cancelled) {
					setIsLoading(false);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [yearId, divisions]);

	const handleCommit = async () => {
		console.log(`DEBUG: handleCommit called, preview exists: ${!!preview}`);
		if (!preview) {
			console.log(`DEBUG: No preview data, returning early`);
			return;
		}

		console.log(`DEBUG: Preview data:`, preview);
		console.log(
			`DEBUG: Preview previews count: ${preview?.previews?.length || 0}`
		);

		setIsLoading(true);
		setError(null);
		try {
			console.log(`DEBUG: Calling commitAutoEnrollment with yearId: ${yearId}`);
			const result = await commitAutoEnrollment(
				yearId,
				preview?.previews || []
			);
			console.log(`DEBUG: commitAutoEnrollment result:`, result);

			toast({
				title: 'Auto-Enrollment Complete',
				description: `Enrolled ${result.enrolled} children, updated ${
					result.updated || 0
				} existing enrollments, applied ${
					result.overrides_applied
				} overrides, updated ${
					result.overrides_updated || 0
				} existing overrides.`,
			});
			if (result.errors && result.errors.length > 0) {
				setError('Some enrollments failed: ' + result.errors.join(', '));
			}
			// Refresh preview
			await loadPreview();
		} catch (error: any) {
			console.error('Error committing enrollment:', error);
			setError(error.message || 'Error committing enrollment');
		} finally {
			setIsLoading(false);
		}
	};

	const getStatusBadge = (status: string) => {
		switch (status) {
			case 'proposed':
				return <Badge variant="default">Proposed</Badge>;
			case 'override':
				return <Badge variant="secondary">Override</Badge>;
			case 'unassigned':
				return <Badge variant="destructive">Unassigned</Badge>;
			case 'unknown_grade':
				return <Badge variant="outline">Unknown Grade</Badge>;
			default:
				return <Badge variant="outline">{status}</Badge>;
		}
	};

	return (
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Auto-Enrollment - {yearLabel}</CardTitle>
						<CardDescription>
							Preview and commit automatic enrollment based on grade ranges
						</CardDescription>
					</div>
					<div className="flex gap-2">
						<Button
							variant="outline"
							onClick={loadPreview}
							disabled={isLoading}>
							<Users className="h-4 w-4 mr-2" />
							Refresh Preview
						</Button>
						<Button
							onClick={handleCommit}
							disabled={isLoading || !preview || preview.counts.proposed === 0}>
							<CheckCircle className="h-4 w-4 mr-2" />
							Commit Enrollment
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

				{isLoading && (
					<div className="text-center py-8 text-muted-foreground">
						Loading enrollment preview...
					</div>
				)}

				{preview && !isLoading && (
					<div className="space-y-4">
						{/* Summary Cards */}
						<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
							<Card>
								<CardContent className="p-4 text-center">
									<div className="text-2xl font-bold text-green-600">
										{preview.counts.proposed}
									</div>
									<div className="text-sm text-muted-foreground">Proposed</div>
								</CardContent>
							</Card>
							<Card>
								<CardContent className="p-4 text-center">
									<div className="text-2xl font-bold text-blue-600">
										{preview.counts.overrides}
									</div>
									<div className="text-sm text-muted-foreground">Overrides</div>
								</CardContent>
							</Card>
							<Card>
								<CardContent className="p-4 text-center">
									<div className="text-2xl font-bold text-red-600">
										{preview.counts.unassigned}
									</div>
									<div className="text-sm text-muted-foreground">
										Unassigned
									</div>
								</CardContent>
							</Card>
							<Card>
								<CardContent className="p-4 text-center">
									<div className="text-2xl font-bold text-yellow-600">
										{preview.counts.unknown_grade}
									</div>
									<div className="text-sm text-muted-foreground">
										Unknown Grade
									</div>
								</CardContent>
							</Card>
						</div>

						{/* Detailed Preview */}
						<div>
							<h4 className="font-medium mb-2">
								Enrollment Preview ({preview.previews.length} children)
							</h4>
							<div className="max-h-96 overflow-auto border rounded">
								<table className="w-full text-sm">
									<thead className="bg-muted sticky top-0">
										<tr>
											<th className="p-2 text-left">Child Name</th>
											<th className="p-2 text-left">Grade</th>
											<th className="p-2 text-left">Status</th>
											<th className="p-2 text-left">Assigned Division</th>
											<th className="p-2 text-left">Notes</th>
										</tr>
									</thead>
									<tbody>
										{preview.previews.map((child: any) => (
											<tr key={child.child_id} className="border-t">
												<td className="p-2 font-medium">{child.child_name}</td>
												<td className="p-2">
													{normalizeGradeDisplay(child.grade_text)}
												</td>
												<td className="p-2">{getStatusBadge(child.status)}</td>
												<td className="p-2">
													{child.override_division?.name ||
														child.proposed_division?.name ||
														'-'}
												</td>
												<td className="p-2 text-muted-foreground">
													{child.override_division?.reason || ''}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{!preview && !isLoading && (
					<div className="text-center py-8 text-muted-foreground">
						Click &quot;Refresh Preview&quot; to see enrollment preview
					</div>
				)}
			</CardContent>
		</Card>
	);
}
