'use client';

import React, { useState } from 'react';
import { recalculateMinimumBoundaries, commitEnhancedCsvRowsToYear, validateJsonTextUpload, uploadJsonTexts, getScripturesForBibleBeeCycle, upsertScripture, deleteScripture } from '@/lib/dal';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Plus, Edit2, Trash2, FileText, Upload, Calculator, AlertTriangle, HelpCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { ConfirmationDialog } from '../confirmation-dialog';
import { useScripturesForCycle } from '@/hooks/data';

// Placeholder components - will implement these in next phases
export function ScriptureManagement({
	yearId,
	yearLabel,
	selectedCycle,
	onRefresh,
}: {
	yearId: string;
	yearLabel: string;
	selectedCycle: any;
	onRefresh: () => void;
}) {
	const { toast } = useToast();
	const [isCreating, setIsCreating] = useState(false);
	const [editingScripture, setEditingScripture] = useState<any>(null);
	const [showCsvImport, setShowCsvImport] = useState(false);
	const [showJsonUpload, setShowJsonUpload] = useState(false);
	const [confirmDelete, setConfirmDelete] = useState<any>(null);
	const [formData, setFormData] = useState({
		scripture_number: '',
		scripture_order: 1,
		counts_for: 1,
		reference: '',
		category: '',
		texts: {
			NIV: '',
			KJV: '',
			'NIV-ES': '',
		},
	});
	const [error, setError] = useState<string | null>(null);
	const [csvFile, setCsvFile] = useState<File | null>(null);
	const [csvPreview, setCsvPreview] = useState<any[]>([]);
	const [jsonFile, setJsonFile] = useState<File | null>(null);
	const [jsonPreview, setJsonPreview] = useState<any>(null);
	const [jsonMode, setJsonMode] = useState<'merge' | 'overwrite'>('merge');

	const { data: scriptures = [] } = useScripturesForCycle(yearId);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		try {
			const scriptureData = {
				...formData,
				year_id: yearId,
				scripture_order: Number(formData.scripture_order),
				counts_for: Number(formData.counts_for),
				// Store texts object with non-empty translations
				texts: Object.fromEntries(
					Object.entries(formData.texts).filter(
						([_, text]) => text.trim() !== ''
					)
				),
				// Legacy fields for backward compatibility
				text:
					formData.texts.NIV ||
					formData.texts.KJV ||
					formData.texts['NIV-ES'] ||
					'',
				translation: 'NIV',
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};

			if (editingScripture) {
				await upsertScripture({
					...editingScripture,
					...scriptureData,
					bible_bee_cycle_id: yearId,
				});
				toast({
					title: `Scripture ${formData.scripture_number} Updated`,
					description: 'Scripture has been successfully updated.',
				});
				setEditingScripture(null);
				setIsCreating(false);
				// Trigger refresh of scriptures list
				onRefresh();
			} else {
				await upsertScripture({
					id: crypto.randomUUID(),
					...scriptureData,
					bible_bee_cycle_id: yearId,
				});
				toast({
					title: `Scripture ${formData.scripture_number} Created`,
					description: 'Scripture has been successfully created.',
				});
				setIsCreating(false);
				// Trigger refresh of scriptures list
				onRefresh();
			}
			setFormData({
				scripture_number: '',
				scripture_order: 1,
				counts_for: 1,
				reference: '',
				category: '',
				texts: {
					NIV: '',
					KJV: '',
					'NIV-ES': '',
				},
			});
		} catch (error: any) {
			console.error('Error saving scripture:', error);
			setError(error.message || 'Error saving scripture');
		}
	};

	const handleDelete = (scripture: any) => {
		setConfirmDelete(scripture);
	};

	const executeDelete = async () => {
		if (!confirmDelete) return;
		try {
			await deleteScripture(confirmDelete.id);
			toast({
				title: `Scripture ${confirmDelete.scripture_number} Deleted`,
				description: 'Scripture has been successfully deleted.',
			});
			onRefresh();
		} catch (error: any) {
			console.error('Error deleting scripture:', error);
			setError(error.message || 'Error deleting scripture');
		} finally {
			setConfirmDelete(null);
		}
	};

	const startEdit = (scripture: any) => {
		setEditingScripture(scripture);
		setFormData({
			scripture_number: scripture.scripture_number || '',
			scripture_order: scripture.scripture_order || 1,
			counts_for: scripture.counts_for || 1,
			reference: scripture.reference || '',
			category: scripture.category || '',
			texts: {
				NIV: scripture.texts?.NIV || '',
				KJV: scripture.texts?.KJV || '',
				'NIV-ES': scripture.texts?.['NIV-ES'] || '',
			},
		});
		setIsCreating(true);
		setError(null);
	};

	const handleRecalculateBoundaries = async () => {
		try {
			await recalculateMinimumBoundaries(yearId);
			toast({
				title: 'Boundaries Recalculated',
				description: 'Minimum boundaries have been successfully recalculated.',
			});
		} catch (error: any) {
			console.error('Error recalculating boundaries:', error);
			setError(error.message || 'Error recalculating boundaries');
		}
	};

	const handleCsvUpload = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		try {
			const text = await file.text();
			const lines = text.split('\n').filter((line) => line.trim());
			const headers = lines[0].split(',').map((h) => h.trim());

			const preview = lines.slice(1).map((line, index) => {
				const values = line.split(',').map((v) => v.trim());
				const row: any = {};
				headers.forEach((header, i) => {
					if (header === 'scripture_order')
						row[header] = parseInt(values[i]) || 0;
					else if (header === 'counts_for')
						row[header] = parseInt(values[i]) || 1;
					else row[header] = values[i] || '';
				});
				return { ...row, _rowIndex: index + 2 };
			});

			setCsvFile(file);
			setCsvPreview(preview);

			// Check if there are existing texts for the references in this CSV
			// This helps identify if there will be references without text content
			const normalizeReference = (s?: string | null) =>
				(s ?? '')
					.toString()
					.trim()
					.replace(/\s+/g, ' ')
					.replace(/[^\w\d\s:\-]/g, '')
					.toLowerCase();

			// Get all existing scriptures for this year
			const existingScriptures = await getScripturesForBibleBeeCycle(yearId);

			// Track references with missing texts and their details
			const referencesWithoutTexts = preview.filter((row) => {
				const normalizedRef = normalizeReference(row.reference);
				const matchingScripture = existingScriptures.find(
					(s) => normalizeReference(s.reference) === normalizedRef
				);

				// Debug log for James 2:17 specifically to help track down the issue
				if (row.reference && row.reference.includes('James 2:17')) {
					console.log('DEBUG James 2:17:', {
						row,
						normalizedRef,
						foundMatch: matchingScripture ? true : false,
						matchDetails: matchingScripture
							? {
									id: matchingScripture.id,
									ref: matchingScripture.reference,
									normalizedMatchRef: normalizeReference(
										matchingScripture.reference
									),
									hasTexts: !!matchingScripture.texts,
									hasText: !!matchingScripture.text,
							  }
							: null,
					});
				}

				// Check if there's no matching scripture or the scripture has no texts
				return (
					!matchingScripture ||
					(!matchingScripture.texts && !matchingScripture.text)
				);
			});

			if (referencesWithoutTexts.length > 0) {
				// Show the actual references that are missing texts (limit to first 5 for readability)
				const missingRefs = referencesWithoutTexts
					.map((r) => r.reference)
					.slice(0, 5)
					.join(', ');

				const moreCount =
					referencesWithoutTexts.length > 5
						? ` and ${referencesWithoutTexts.length - 5} more`
						: '';

				setError(
					`Warning: ${referencesWithoutTexts.length} references do not have corresponding text content: ${missingRefs}${moreCount}. Consider uploading JSON text data first or these will be imported without text content.`
				);
			} else {
				setError(null);
			}
		} catch (error: any) {
			setError('Error reading CSV file: ' + error.message);
		}
	};

	const commitCsvImport = async () => {
		if (!csvPreview.length) return;

		try {
			console.log(
				'Committing CSV import:',
				csvPreview.length,
				'records for year',
				yearId
			);
			await commitEnhancedCsvRowsToYear(csvPreview, yearId);

			toast({
				title: 'CSV Import Complete',
				description: `Successfully imported ${csvPreview.length} scripture records.`,
			});
			setCsvFile(null);
			setCsvPreview([]);
			setShowCsvImport(false);
			setError(null);
			// Trigger refresh of scriptures list
			onRefresh();

			// Check if scriptures were actually created
			const allScriptures = await getScripturesForBibleBeeCycle(yearId);
			const scriptureCount = allScriptures.length;
			console.log(
				`Total scriptures for year ${yearId} after CSV import:`,
				scriptureCount
			);
		} catch (error: any) {
			console.error('Error importing CSV:', error);
			setError(error.message || 'Error importing CSV');
		}
	};

	const handleJsonUpload = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		try {
			const text = await file.text();
			const data = JSON.parse(text);

			// Validate the JSON structure
			const validation = validateJsonTextUpload(data);
			if (!validation.isValid) {
				setError('Invalid JSON format: ' + validation.errors.join(', '));
				return;
			}

			// Debug log for James 2:17/Ruth 1:16 specifically
			const normalizeReference = (s?: string | null) =>
				(s ?? '')
					.toString()
					.trim()
					.replace(/\s+/g, ' ')
					.replace(/[^\w\d\s:\-]/g, '')
					.toLowerCase();

			// Check for any items with references to James 2:17 or Ruth 1:16
			data.scriptures.forEach((item: any) => {
				if (
					item.reference &&
					(item.reference.includes('James 2:17') ||
						item.reference.includes('Ruth 1:16'))
				) {
					console.log('DEBUG JSON Upload - Found:', {
						reference: item.reference,
						normalizedRef: normalizeReference(item.reference),
						texts: Object.keys(item.texts || {}),
					});
				}
			});

			setJsonFile(file);

			// Generate dry-run preview
			const preview = await uploadJsonTexts(yearId, data, jsonMode, true);
			setJsonPreview(preview);
		} catch (error: any) {
			console.error('Error reading JSON file:', error);
			setError('Error reading JSON file: ' + error.message);
		}
	};

	const commitJsonUpload = async () => {
		if (!jsonFile || !jsonPreview) return;

		try {
			const text = await jsonFile.text();
			const data = JSON.parse(text);

			const result = await uploadJsonTexts(yearId, data, jsonMode, false);

			// Force refresh the scripture list by updating the yearId dependency
			console.log('JSON upload completed:', result);
			// Trigger refresh of scriptures list
			onRefresh();

			toast({
				title: 'JSON Upload Complete',
				description: `Updated ${result.updated} scriptures, created ${result.created} new scriptures.`,
			});

			setJsonFile(null);
			setJsonPreview(null);
			setShowJsonUpload(false);
			setError(null);

			// Check if scriptures were actually created/updated
			const allScriptures = await getScripturesForBibleBeeCycle(yearId);
			const scriptureCount = allScriptures.length;
			console.log(`Total scriptures for year ${yearId}:`, scriptureCount);
		} catch (error: any) {
			console.error('Error uploading JSON:', error);
			setError(error.message || 'Error uploading JSON');
		}
	};

	return (
		<>
		<Card>
			<CardHeader>
				<div className="flex items-center justify-between">
					<div>
						<CardTitle>Scriptures - {yearLabel}</CardTitle>
						<CardDescription>
							Manage scriptures, CSV import, and JSON text uploads
						</CardDescription>
					</div>
					<div className="flex gap-2">
						<Button variant="outline" onClick={handleRecalculateBoundaries}>
							<Calculator className="h-4 w-4 mr-2" />
							Recalculate Boundaries
						</Button>
						<Button variant="outline" onClick={() => setShowCsvImport(true)}>
							<Upload className="h-4 w-4 mr-2" />
							CSV Import
						</Button>
						<Button variant="outline" onClick={() => setShowJsonUpload(true)}>
							<FileText className="h-4 w-4 mr-2" />
							JSON Upload
						</Button>
						<Button onClick={() => setIsCreating(true)} disabled={isCreating}>
							<Plus className="h-4 w-4 mr-2" />
							Add Scripture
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

				{/* CSV Import Dialog */}
				<Dialog open={showCsvImport} onOpenChange={setShowCsvImport}>
					<DialogContent className="max-w-4xl">
						<DialogHeader>
							<DialogTitle>CSV Import</DialogTitle>
							<DialogDescription>
								Import scripture metadata. Expected columns: scripture_order,
								scripture_number, counts_for, reference, category
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-4">
							<div>
								<div className="flex items-center gap-2 mb-2">
									<Label htmlFor="csv-file">Select CSV File</Label>
									<Tooltip>
										<TooltipTrigger asChild>
											<Button variant="ghost" size="sm" className="h-5 w-5 p-0">
												<HelpCircle className="h-4 w-4" />
											</Button>
										</TooltipTrigger>
										<TooltipContent className="max-w-sm">
											<div className="text-sm">
												<strong>CSV Format Template:</strong>
												<pre className="mt-2 text-xs bg-muted p-2 rounded">
													{`scripture_order,scripture_number,counts_for,reference,category
1,"1-1",1,"Genesis 1:1","Primary"
2,"1-2",1,"Genesis 1:2","Primary"
3,"2-1",2,"Exodus 20:2-3","Primary Minimum"`}
												</pre>
												<div className="mt-2">
													<strong>Required columns:</strong> scripture_order
													(int), scripture_number (string), counts_for (int),
													reference (string). <strong>Optional:</strong>{' '}
													category (string)
												</div>
											</div>
										</TooltipContent>
									</Tooltip>
								</div>
								<Input
									id="csv-file"
									type="file"
									accept=".csv"
									onChange={handleCsvUpload}
								/>
							</div>
							{csvPreview.length > 0 && (
								<div>
									<h4 className="font-medium mb-2">
										Preview ({csvPreview.length} rows)
									</h4>
									<div className="max-h-60 overflow-auto border rounded">
										<table className="w-full text-sm">
											<thead className="bg-muted">
												<tr>
													<th className="p-2 text-left">Order</th>
													<th className="p-2 text-left">Number</th>
													<th className="p-2 text-left">Reference</th>
													<th className="p-2 text-left">Counts For</th>
													<th className="p-2 text-left">Category</th>
												</tr>
											</thead>
											<tbody>
												{csvPreview.slice(0, 10).map((row, i) => (
													<tr key={i} className="border-t">
														<td className="p-2">{row.scripture_order}</td>
														<td className="p-2">{row.scripture_number}</td>
														<td className="p-2">{row.reference}</td>
														<td className="p-2">{row.counts_for}</td>
														<td className="p-2">{row.category}</td>
													</tr>
												))}
												{csvPreview.length > 10 && (
													<tr className="border-t">
														<td
															colSpan={5}
															className="p-2 text-center text-muted-foreground">
															... and {csvPreview.length - 10} more rows
														</td>
													</tr>
												)}
											</tbody>
										</table>
									</div>
								</div>
							)}
						</div>
						<DialogFooter>
							<Button variant="outline" onClick={() => setShowCsvImport(false)}>
								Cancel
							</Button>
							<Button onClick={commitCsvImport} disabled={!csvPreview.length}>
								Import {csvPreview.length} Records
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

				{/* JSON Upload Dialog */}
				<Dialog open={showJsonUpload} onOpenChange={setShowJsonUpload}>
					<DialogContent className="max-w-4xl">
						<DialogHeader>
							<DialogTitle>JSON Text Upload</DialogTitle>
							<DialogDescription>
								Upload scripture texts (NIV/KJV/NIV-ES) in JSON format
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div>
									<div className="flex items-center gap-2 mb-2">
										<Label htmlFor="json-file">Select JSON File</Label>
										<Tooltip>
											<TooltipTrigger asChild>
												<Button
													variant="ghost"
													size="sm"
													className="h-5 w-5 p-0">
													<HelpCircle className="h-4 w-4" />
												</Button>
											</TooltipTrigger>
											<TooltipContent className="max-w-md">
												<div className="text-sm">
													<strong>JSON Format Template:</strong>
													<pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
														{`{
  "competition_year": "2025-2026",
  "translations": ["NIV", "KJV", "NIV-ES"],
  "scriptures": [
    {
      "reference": "Genesis 1:1",
      "texts": {
        "NIV": "In the beginning God created...",
        "KJV": "In the beginning God created...",
        "NIV-ES": "En el principio Dios creó..."
      }
    },
    {
      "reference": "Genesis 1:2",
      "texts": {
        "NIV": "Now the earth was formless...",
        "KJV": "And the earth was without form..."
      }
    }
  ]
}`}
													</pre>
													<div className="mt-2">
														<strong>Required Fields:</strong>
														<ul className="list-disc list-inside mt-1 text-xs">
															<li>
																<code>competition_year</code> - String
																identifier
															</li>
															<li>
																<code>translations</code> - Array of supported
																translations
															</li>
															<li>
																<code>scriptures</code> - Array of scripture
																objects
															</li>
														</ul>
														<div className="mt-1 text-xs">
															Each scripture needs: <code>reference</code>{' '}
															(string), <code>texts</code> (object with
															translation keys). No order field is needed -
															references are matched by text.
														</div>
													</div>
												</div>
											</TooltipContent>
										</Tooltip>
									</div>
									<Input
										id="json-file"
										type="file"
										accept=".json"
										onChange={handleJsonUpload}
									/>
								</div>
								<div>
									<Label htmlFor="json-mode">Import Mode</Label>
									<Select
										value={jsonMode}
										onValueChange={(value: 'merge' | 'overwrite') =>
											setJsonMode(value)
										}>
										<SelectTrigger id="json-mode">
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="merge">
												Merge (keep existing texts)
											</SelectItem>
											<SelectItem value="overwrite">
												Overwrite (replace all texts)
											</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
							{jsonPreview && (
								<div>
									<h4 className="font-medium mb-2">
										Preview - {jsonPreview.updated + jsonPreview.created}{' '}
										scriptures affected
									</h4>
									<div className="grid grid-cols-2 gap-4 mb-4">
										<div className="text-sm">
											<strong>Will Update:</strong> {jsonPreview.updated}{' '}
											existing scriptures
										</div>
										<div className="text-sm">
											<strong>Will Create:</strong> {jsonPreview.created} new
											scriptures
										</div>
									</div>
									{jsonPreview.preview && (
										<div className="max-h-60 overflow-auto border rounded">
											<table className="w-full text-sm">
												<thead className="bg-muted">
													<tr>
														<th className="p-2 text-left">Reference</th>
														<th className="p-2 text-left">Action</th>
														<th className="p-2 text-left">Translations</th>
													</tr>
												</thead>
												<tbody>
													{jsonPreview.preview
														.slice(0, 10)
														.map((item: any, i: number) => (
															<tr key={i} className="border-t">
																<td className="p-2">{item.reference}</td>
																<td className="p-2">
																	<Badge
																		variant={
																			item.action === 'create'
																				? 'default'
																				: 'secondary'
																		}>
																		{item.action}
																	</Badge>
																</td>
																<td className="p-2">{item.texts.join(', ')}</td>
															</tr>
														))}
													{jsonPreview.preview.length > 10 && (
														<tr className="border-t">
															<td
																colSpan={3}
																className="p-2 text-center text-muted-foreground">
																... and {jsonPreview.preview.length - 10} more
															</td>
														</tr>
													)}
												</tbody>
											</table>
										</div>
									)}
								</div>
							)}
						</div>
						<DialogFooter>
							<Button
								variant="outline"
								onClick={() => setShowJsonUpload(false)}>
								Cancel
							</Button>
							<Button onClick={commitJsonUpload} disabled={!jsonPreview}>
								Upload Texts
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

				{/* Scripture Creation/Edit Form */}
				{isCreating && (
					<form
						onSubmit={handleSubmit}
						className="space-y-4 p-4 border rounded-lg">
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
							<div>
								<Label htmlFor="scripture-number">Scripture Number</Label>
								<Input
									id="scripture-number"
									placeholder="e.g., 1-2"
									value={formData.scripture_number}
									onChange={(e) =>
										setFormData({
											...formData,
											scripture_number: e.target.value,
										})
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor="scripture-order">Scripture Order</Label>
								<Input
									id="scripture-order"
									type="number"
									min="1"
									value={formData.scripture_order}
									onChange={(e) =>
										setFormData({
											...formData,
											scripture_order: parseInt(e.target.value) || 1,
										})
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor="counts-for">Counts For</Label>
								<Input
									id="counts-for"
									type="number"
									min="1"
									value={formData.counts_for}
									onChange={(e) =>
										setFormData({
											...formData,
											counts_for: parseInt(e.target.value) || 1,
										})
									}
									required
								/>
							</div>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<Label htmlFor="reference">Reference</Label>
								<Input
									id="reference"
									placeholder="e.g., Exodus 20:2-3"
									value={formData.reference}
									onChange={(e) =>
										setFormData({ ...formData, reference: e.target.value })
									}
									required
								/>
							</div>
							<div>
								<Label htmlFor="category">Category</Label>
								<Input
									id="category"
									placeholder="e.g., Primary Minimum, Competition"
									value={formData.category}
									onChange={(e) =>
										setFormData({ ...formData, category: e.target.value })
									}
								/>
							</div>
						</div>
						<div className="space-y-4">
							<h4 className="font-medium">Scripture Texts by Translation</h4>
							<div className="grid grid-cols-1 gap-4">
								{Object.entries(formData.texts).map(([translation, text]) => (
									<div key={translation}>
										<Label htmlFor={`text-${translation}`}>
											{translation} Text (Optional)
										</Label>
										<Textarea
											id={`text-${translation}`}
											placeholder={`Scripture text in ${translation}...`}
											value={text}
											onChange={(e) =>
												setFormData({
													...formData,
													texts: {
														...formData.texts,
														[translation]: e.target.value,
													},
												})
											}
											rows={3}
										/>
									</div>
								))}
							</div>
						</div>
						<div className="flex gap-2">
							<Button type="submit">
								{editingScripture ? 'Update' : 'Create'}
							</Button>
							<Button
								type="button"
								variant="outline"
								onClick={() => {
									setIsCreating(false);
									setEditingScripture(null);
									setFormData({
										scripture_number: '',
										scripture_order: 1,
										counts_for: 1,
										reference: '',
										category: '',
										texts: {
											NIV: '',
											KJV: '',
											'NIV-ES': '',
										},
									});
									setError(null);
								}}>
								Cancel
							</Button>
						</div>
					</form>
				)}

				{/* Scriptures List */}
				{scriptures && scriptures.length > 0 ? (
					<div className="space-y-2">
						{scriptures.map((scripture) => (
							<div
								key={scripture.id}
								className="flex items-center justify-between p-3 border rounded-lg">
								<div className="space-y-1">
									<h3 className="font-medium">
										#{scripture.scripture_number} - {scripture.reference}
									</h3>
									<div className="text-sm text-muted-foreground space-y-1">
										<div>
											Order: {scripture.scripture_order}, Counts For:{' '}
											{scripture.counts_for}
										</div>
										{scripture.category && (
											<div>Category: {scripture.category}</div>
										)}
										{scripture.texts &&
											Object.keys(scripture.texts).length > 0 && (
												<div>
													Available Texts:{' '}
													{Object.keys(scripture.texts).join(', ')}
												</div>
											)}
									</div>
								</div>
								<div className="flex gap-2">
									<Button
										variant="ghost"
										size="sm"
										onClick={() => startEdit(scripture)}>
										<Edit2 className="h-4 w-4" />
									</Button>
									<Button
										variant="ghost"
										size="sm"
										onClick={() => handleDelete(scripture)}>
										<Trash2 className="h-4 w-4" />
									</Button>
								</div>
							</div>
						))}
					</div>
				) : (
					<div className="text-center py-8 text-muted-foreground">
						No scriptures created yet
					</div>
				)}
			</CardContent>
		</Card>
		<ConfirmationDialog
			isOpen={!!confirmDelete}
			title="Delete Scripture"
			description={
				confirmDelete
					? `Delete scripture "${confirmDelete.scripture_number}"?`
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
