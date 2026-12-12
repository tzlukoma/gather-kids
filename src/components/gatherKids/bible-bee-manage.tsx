'use client';

import React, { useState } from 'react';
import { getBibleBeeCycles, getCompetitionYears } from '@/lib/dal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useDivisionsForCycle, useEssayPromptsForCycle } from '@/hooks/data';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/hooks/data/keys';
import { isActiveValue } from './bible-bee-manage/utils';
import { YearManagement } from './bible-bee-manage/year-management';
import { DivisionManagement } from './bible-bee-manage/division-management';
import { ScriptureManagement } from './bible-bee-manage/scripture-management';
import { EssayManagement } from './bible-bee-manage/essay-management';
import { EnrollmentManagement } from './bible-bee-manage/enrollment-management';
import { OverrideManagement } from './bible-bee-manage/override-management';

interface BibleBeeManageProps {
	className?: string;
	bibleBeeYears?: any[]; // Pass Bible Bee years from parent to avoid duplicate loading
}

export default function BibleBeeManage({
	className,
	bibleBeeYears: propBibleBeeYears,
}: BibleBeeManageProps) {
	const [activeTab, setActiveTab] = useState('cycles');
	const [selectedYearId, setSelectedYearId] = useState<string | null>(null);

	// Use Bible Bee cycles from props, or load internally if not provided
	const [internalBibleBeeCycles, setInternalBibleBeeCycles] = useState<any[]>(
		[]
	);

	// Load Bible Bee cycles internally if not provided via props
	React.useEffect(() => {
		if (propBibleBeeYears && propBibleBeeYears.length > 0) {
			// Use data from props
			return;
		}

		// Fallback: load data internally if props are empty/undefined
		const loadBibleBeeCycles = async () => {
			try {
				const cycles = await getBibleBeeCycles();
				setInternalBibleBeeCycles(cycles);
			} catch (error) {
				console.error('Error loading Bible Bee cycles:', error);
				setInternalBibleBeeCycles([]);
			}
		};
		loadBibleBeeCycles();
	}, [propBibleBeeYears]);

	const bibleBeeCycles =
		propBibleBeeYears && propBibleBeeYears.length > 0
			? propBibleBeeYears
			: internalBibleBeeCycles;

	// Load old schema competition years as fallback using dbAdapter pattern
	const [competitionYears, setCompetitionYears] = useState<any[]>([]);

	// Load competition years on component mount
	React.useEffect(() => {
		const loadCompetitionYears = async () => {
			try {
								const years = await getCompetitionYears();
				setCompetitionYears(years);
			} catch (error) {
				console.error('Error loading competition years:', error);
				setCompetitionYears([]);
			}
		};

		loadCompetitionYears();
	}, []);

	// Create combined cycles list (new schema first, then bridge old schema)
	const allCycles = React.useMemo(() => {
		const cycles: any[] = [];

		// Add new schema cycles
		if (bibleBeeCycles) {
			cycles.push(
				...bibleBeeCycles.map((cycle) => ({
					...cycle,
					label: cycle.name,
					_isNewSchema: true, // Flag to identify new schema data
				}))
			);
		}

		// Check if there are any active new schema cycles
		const hasActiveNewCycle = bibleBeeCycles?.some((c) => c.is_active) || false;

		// Always add old schema years as bridge data (not just when no new cycles exist)
		if (competitionYears) {
			const bridgeYears = competitionYears.map((cy) => ({
				id: cy.id,
				label: `${cy.name || cy.year} (Legacy)`,
				description: cy.description || `Legacy competition year ${cy.year}`,
				start_date: cy.opensAt,
				end_date: cy.closesAt,
				// Only make legacy year active if no new schema cycles are active
				is_active: !hasActiveNewCycle && cy.year === 2025,
				created_at: cy.createdAt,
				updated_at: cy.updatedAt,
				_isLegacy: true, // Flag to identify bridged data
			}));
			cycles.push(...bridgeYears);
		}

		return cycles;
	}, [bibleBeeCycles, competitionYears]);

	const queryClient = useQueryClient();
	const defaultYearId =
		allCycles && allCycles.length > 0
			? (allCycles.find((c) => c.is_active) || allCycles[0]).id
			: null;
	if (!selectedYearId && defaultYearId) {
		setSelectedYearId(defaultYearId);
	}

	const { data: divisions = [] } = useDivisionsForCycle(selectedYearId || '');
	const { data: essayPrompts = [] } = useEssayPromptsForCycle(selectedYearId || '');

	const selectedCycle = allCycles?.find((c) => c.id === selectedYearId);

	return (
		<TooltipProvider>
			<div className={className}>
				<div className="flex items-center justify-between mb-6">
					<div>
						<h1 className="text-2xl font-bold">Bible Bee Management</h1>
						<p className="text-muted-foreground">
							Configure competition years, divisions, and enrollment
						</p>
					</div>

					{/* Year Selector */}
					<div className="flex items-center gap-4">
						<Label htmlFor="year-select">Active Year:</Label>
						<Select
							value={selectedYearId || undefined}
							onValueChange={setSelectedYearId}>
							<SelectTrigger className="w-48" id="year-select">
								<SelectValue placeholder="Select year..." />
							</SelectTrigger>
							<SelectContent>
								{allCycles?.map((cycle) => (
									<SelectItem key={cycle.id} value={cycle.id}>
										{cycle.label} {cycle.is_active && '(Active)'}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>

				<Tabs
					value={activeTab}
					onValueChange={setActiveTab}
					className="space-y-6">
					<TabsList className="grid w-full grid-cols-6">
						<TabsTrigger value="cycles">Cycles</TabsTrigger>
						<TabsTrigger value="divisions">Divisions</TabsTrigger>
						<TabsTrigger value="scriptures">Scriptures</TabsTrigger>
						<TabsTrigger value="essays">Essays</TabsTrigger>
						<TabsTrigger value="enrollment">Enrollment</TabsTrigger>
						<TabsTrigger value="overrides">Overrides</TabsTrigger>
					</TabsList>

					<TabsContent value="cycles">
						<YearManagement
							allCycles={allCycles}
							onYearCreated={(yearId: string) => setSelectedYearId(yearId)}
						/>
					</TabsContent>

					<TabsContent value="divisions">
						{selectedCycle ? (
							<DivisionManagement
								yearId={selectedCycle.id}
								yearLabel={selectedCycle.label}
								divisions={divisions || []}
								selectedCycle={selectedCycle}
								onRefresh={() => {
									void queryClient.invalidateQueries({
										queryKey: queryKeys.divisionsForCycle(selectedCycle.id),
									});
								}}
							/>
						) : (
							<div className="text-center py-8 text-muted-foreground">
								Please select a cycle to manage divisions
							</div>
						)}
					</TabsContent>

					<TabsContent value="scriptures">
						{selectedCycle ? (
							<ScriptureManagement
								yearId={selectedCycle.id}
								yearLabel={selectedCycle.label}
								selectedCycle={selectedCycle}
								onRefresh={() => {
									void queryClient.invalidateQueries({
										queryKey: queryKeys.scripturesForCycle(selectedCycle.id),
									});
								}}
							/>
						) : (
							<div className="text-center py-8 text-muted-foreground">
								Please select a cycle to manage scriptures
							</div>
						)}
					</TabsContent>

					<TabsContent value="essays">
						{selectedCycle ? (
							<EssayManagement
								yearId={selectedCycle.id}
								yearLabel={selectedCycle.label}
								essayPrompts={essayPrompts || []}
								divisions={divisions || []}
								selectedCycle={selectedCycle}
								onRefresh={() => {
									void queryClient.invalidateQueries({
										queryKey: queryKeys.essayPromptsForCycle(selectedCycle.id),
									});
								}}
							/>
						) : (
							<div className="text-center py-8 text-muted-foreground">
								Please select a cycle to manage essays
							</div>
						)}
					</TabsContent>

					<TabsContent value="enrollment">
						{selectedCycle ? (
							<EnrollmentManagement
								yearId={selectedCycle.id}
								yearLabel={selectedCycle.label}
								divisions={divisions || []}
								selectedCycle={selectedCycle}
							/>
						) : (
							<div className="text-center py-8 text-muted-foreground">
								Please select a cycle to manage enrollment
							</div>
						)}
					</TabsContent>

					<TabsContent value="overrides">
						{selectedCycle ? (
							<OverrideManagement
								yearId={selectedCycle.id}
								yearLabel={selectedCycle.label}
								divisions={divisions || []}
								selectedCycle={selectedCycle}
							/>
						) : (
							<div className="text-center py-8 text-muted-foreground">
								Please select a cycle to manage overrides
							</div>
						)}
					</TabsContent>
				</Tabs>
			</div>
		</TooltipProvider>
	);
}
