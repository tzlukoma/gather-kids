import { v4 as uuidv4 } from 'uuid';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../supabase-types';
import type { ChildFilters } from '../types';
import {
	supabaseToEnrollment,
	enrollmentToSupabase,
	supabaseToEnrollmentOverride,
} from '../type-mappings';
import type {
	BibleBeeCycle,
	Child,
	Division,
	Enrollment,
	EnrollmentOverride,
	GradeRule,
	Ministry,
	MinistryEnrollment,
	RegistrationCycle,
	StudentEssay,
	StudentScripture,
} from '../../types';
import { devLog } from '../../dev-log';
import { SupabaseAdapterBase } from './base';

const log = devLog('dal');

export interface BibleBeeStudentDeps {
	getBibleBeeCycle(id: string): Promise<BibleBeeCycle | null>;
	listDivisions(bibleBeeYearId?: string): Promise<Division[]>;
	listChildren(filters?: ChildFilters): Promise<Child[]>;
	listMinistries(isActive?: boolean): Promise<Ministry[]>;
	listMinistryEnrollments(childId?: string, ministryId?: string, cycleId?: string): Promise<MinistryEnrollment[]>;
	listRegistrationCycles(isActive?: boolean): Promise<RegistrationCycle[]>;
}

export class SupabaseBibleBeeStudentsAdapter extends SupabaseAdapterBase {
	constructor(
		getClient: () => SupabaseClient<Database>,
		private readonly deps: BibleBeeStudentDeps,
	) {
		super(getClient);
	}


	async getEnrollment(id: string): Promise<Enrollment | null> {
		const { data, error } = await this.client
			.from('bible_bee_enrollments')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToEnrollment(data as unknown as Database['public']['Tables']['bible_bee_enrollments']['Row']) : null;
	}

	async createEnrollment(
		data: Omit<Enrollment, 'created_at' | 'updated_at'>
	): Promise<Enrollment> {
		log.log(`DEBUG: createEnrollment called with data:`, data);
		
		if (!data.child_id || !data.bible_bee_cycle_id || !data.division_id) {
			const error = new Error('child_id, bible_bee_cycle_id and division_id are required for enrollment');
			console.error(`DEBUG: createEnrollment validation error:`, error.message);
			throw error;
		}

		const insertPayload: Database['public']['Tables']['bible_bee_enrollments']['Insert'] = {
			child_id: data.child_id!,
			bible_bee_cycle_id: data.bible_bee_cycle_id!,
			division_id: data.division_id!,
			auto_enrolled: data.auto_enrolled ?? false,
			enrolled_at: data.enrolled_at ?? new Date().toISOString(),
			id: ((data as unknown) as Record<string, unknown>)['id'] as string ?? undefined,
		};

		log.log(`DEBUG: createEnrollment insertPayload:`, insertPayload);

		const { data: result, error } = await this.client
			.from('bible_bee_enrollments')
			.insert(insertPayload)
			.select()
			.single();

		if (error) {
			console.error(`DEBUG: createEnrollment Supabase error:`, {
				message: error.message,
				code: error.code,
				details: error.details,
				hint: error.hint,
				error: error
			});
			throw error;
		}
		
		log.log(`DEBUG: createEnrollment success, result:`, result);
		return supabaseToEnrollment(result as Database['public']['Tables']['bible_bee_enrollments']['Row']);
	}

	async updateEnrollment(id: string, data: Partial<Enrollment>): Promise<Enrollment> {
		const payload = {
			...(data as Database['public']['Tables']['bible_bee_enrollments']['Update']),
			updated_at: new Date().toISOString(),
		} as unknown as Database['public']['Tables']['bible_bee_enrollments']['Update'];

		const { data: result, error } = await this.client
			.from('bible_bee_enrollments')
			.update(payload)
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;
		return supabaseToEnrollment(result as Database['public']['Tables']['bible_bee_enrollments']['Row']);
	}

	async listEnrollments(
		childId?: string,
		bibleBeeYearId?: string
	): Promise<Enrollment[]> {
		log.log(`DEBUG: listEnrollments called with childId: ${childId}, bibleBeeYearId: ${bibleBeeYearId}`);
		
	// Note: client typing may lack some table names; use narrow cast only for the query builder here
	let query = (this.client as unknown as SupabaseClient<Database>).from('bible_bee_enrollments').select('*');

		if (childId) {
			query = query.eq('child_id', childId);
		}
		if (bibleBeeYearId) {
			query = query.eq('bible_bee_cycle_id', bibleBeeYearId);
		}

	const { data, error } = await query;
	
	log.log(`DEBUG: listEnrollments query result - data:`, data);
	log.log(`DEBUG: listEnrollments query result - error:`, error);
	
	if (error) throw error;
	return (data || []).map((d) => supabaseToEnrollment(d as Database['public']['Tables']['bible_bee_enrollments']['Row']));
	}

	async deleteEnrollment(id: string): Promise<void> {
		const { error } = await this.client
			.from('bible_bee_enrollments')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	async getEnrollmentOverride(id: string): Promise<EnrollmentOverride | null> {
		const { data, error } = await this.client
			.from('enrollment_overrides')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToEnrollmentOverride(data as Database['public']['Tables']['enrollment_overrides']['Row']) : null;
	}

	async createEnrollmentOverride(
		data: Omit<EnrollmentOverride, 'created_at' | 'updated_at'>
	): Promise<EnrollmentOverride> {
		const override = {
			...data,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('enrollment_overrides')
			.insert(override)
			.select()
			.single();

		if (error) throw error;
		return supabaseToEnrollmentOverride(result as Database['public']['Tables']['enrollment_overrides']['Row']);
	}

	async updateEnrollmentOverride(
		id: string,
		data: Partial<EnrollmentOverride>
	): Promise<EnrollmentOverride> {
		const { data: result, error } = await this.client
			.from('enrollment_overrides')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('id', id)
			.select()
			.single();

	if (error) throw error;
	return supabaseToEnrollmentOverride(result as Database['public']['Tables']['enrollment_overrides']['Row']);
	}

	async listEnrollmentOverrides(yearId?: string): Promise<EnrollmentOverride[]> {
		let query = (this.client as unknown as SupabaseClient<Database>).from('enrollment_overrides').select('*');

		if (yearId) {
			query = query.eq('bible_bee_cycle_id', yearId);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d: Database['public']['Tables']['enrollment_overrides']['Row']) => supabaseToEnrollmentOverride(d));
	}

	async deleteEnrollmentOverride(id: string): Promise<void> {
		const { error } = await this.client
			.from('enrollment_overrides')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	async deleteEnrollmentOverrideByChild(childId: string): Promise<void> {
		const { error } = await this.client
			.from('enrollment_overrides')
			.delete()
			.eq('child_id', childId);

		if (error) throw error;
	}

	// Student Scripture methods
	async getStudentScripture(id: string): Promise<StudentScripture | null> {
		const { data, error } = await this.client
			.from('student_scriptures')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}

		return data ? this.mapStudentScripture(data) : null;
	}

	async ensureStudentAssignments(childId: string): Promise<void> {
		// The rows are created by the database, not by the viewer, so a family
		// opening their child's page never needs to write Bible Bee records
		// (#527). See `ensure_student_assignments`.
		const { error } = await this.client.rpc('ensure_student_assignments', {
			p_child_id: childId,
		});
		if (error) throw error;
	}

	async createStudentScripture(data: Omit<StudentScripture, 'created_at' | 'updated_at'>): Promise<StudentScripture> {
		const insertPayload: Database['public']['Tables']['student_scriptures']['Insert'] = {
			child_id: data.child_id,
			bible_bee_cycle_id: data.bible_bee_cycle_id,
			scripture_id: data.scripture_id,
			is_completed: data.is_completed,
			completed_at: data.completed_at,
			// Don't include id - let the database generate it
		};

		const { data: result, error } = await this.client
			.from('student_scriptures')
			.insert(insertPayload)
			.select()
			.single();

		if (error) throw error;
		return this.mapStudentScripture(result as Database['public']['Tables']['student_scriptures']['Row']);
	}

	async updateStudentScripture(id: string, data: Partial<StudentScripture>): Promise<StudentScripture> {
		const updatePayload: Database['public']['Tables']['student_scriptures']['Update'] = {
			is_completed: data.is_completed,
			completed_at: data.completed_at,
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('student_scriptures')
			.update(updatePayload)
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;
		return this.mapStudentScripture(result as Database['public']['Tables']['student_scriptures']['Row']);
	}

	async listStudentScriptures(childId?: string, bibleBeeCycleId?: string): Promise<StudentScripture[]> {
		let query = this.client.from('student_scriptures').select('*');

		if (childId) {
			query = query.eq('child_id', childId);
		}
		if (bibleBeeCycleId) {
			query = query.eq('bible_bee_cycle_id', bibleBeeCycleId);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d) => this.mapStudentScripture(d as Database['public']['Tables']['student_scriptures']['Row']));
	}

	async deleteStudentScripture(id: string): Promise<void> {
		const { error } = await this.client
			.from('student_scriptures')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	private mapStudentScripture(data: Database['public']['Tables']['student_scriptures']['Row']): StudentScripture {
		return {
			id: data.id,
			child_id: data.child_id,
			bible_bee_cycle_id: data.bible_bee_cycle_id,
			scripture_id: data.scripture_id,
			is_completed: data.is_completed ?? false,
			completed_at: data.completed_at ?? undefined,
			created_at: data.created_at ?? new Date().toISOString(),
			updated_at: data.updated_at ?? new Date().toISOString(),
		};
	}


	// Bible Bee auto-enrollment methods
	async previewAutoEnrollment(yearId: string): Promise<any> {
		// Get the Bible Bee cycle first
		const bibleCycle = await this.deps.getBibleBeeCycle(yearId);
		if (!bibleCycle) {
			throw new Error(`Bible Bee cycle ${yearId} not found`);
		}

		// Get the registration cycle linked to this Bible Bee cycle
		const registrationCycles = await this.deps.listRegistrationCycles();
		const currentCycle = registrationCycles.find(c => c.cycle_id === bibleCycle.cycle_id);
		if (!currentCycle) {
			throw new Error(`Registration cycle ${bibleCycle.cycle_id} linked to Bible Bee cycle not found`);
		}

		// Get Bible Bee ministry
		const ministries = await this.deps.listMinistries();
		const bibleBeeMinistry = ministries.find(m => m.code === 'bible-bee');
		if (!bibleBeeMinistry) {
			throw new Error('Bible Bee ministry not found');
		}

		// Get children enrolled in Bible Bee for the current registration cycle
		const allEnrollments = await this.deps.listMinistryEnrollments();
		const bibleBeeEnrollments = allEnrollments.filter(e => 
			e.cycle_id === currentCycle.cycle_id && 
			e.ministry_id === bibleBeeMinistry.ministry_id && 
			e.status === 'enrolled'
		);

		if (bibleBeeEnrollments.length === 0) {
			throw new Error('No children enrolled in Bible Bee ministry for the current registration cycle');
		}

		// Get children data
		const allChildren = await this.deps.listChildren();
		const enrolledChildren = allChildren.filter(child => 
			bibleBeeEnrollments.some(enrollment => enrollment.child_id === child.child_id)
		);

		// Get divisions for this Bible Bee cycle
		const divisions = await this.deps.listDivisions(yearId);
		if (divisions.length === 0) {
			throw new Error('No divisions found for this year');
		}

		// Get existing overrides
		const overrides = await this.listEnrollmentOverrides(yearId);
		const overrideMap = new Map(overrides.map(o => [o.child_id, o]));

		const previews: any[] = [];
		const counts = { proposed: 0, overrides: 0, unassigned: 0, unknown_grade: 0 };

		for (const child of enrolledChildren) {
			const gradeCode = this.gradeToCode(child.grade);
			const preview: any = {
				child_id: child.child_id,
				child_name: `${child.first_name} ${child.last_name}`,
				grade_text: child.grade || '',
				grade_code: gradeCode,
				status: 'unassigned',
			};

			// Check for override first
			const override = overrideMap.get(child.child_id);
			if (override) {
				const overrideDivision = divisions.find(d => d.id === override.division_id);
				if (overrideDivision) {
					preview.override_division = {
						id: overrideDivision.id,
						name: overrideDivision.name,
						reason: override.reason,
					};
					preview.status = 'override';
					counts.overrides++;
					previews.push(preview);
					continue;
				}
			}

			// Handle unknown grade
			if (gradeCode === null) {
				preview.status = 'unknown_grade';
				counts.unknown_grade++;
				previews.push(preview);
				continue;
			}

			// Find matching divisions
			const matchingDivisions = divisions.filter(d => 
				gradeCode >= d.min_grade && gradeCode <= d.max_grade
			);

			if (matchingDivisions.length === 0) {
				preview.status = 'unassigned';
				counts.unassigned++;
			} else if (matchingDivisions.length === 1) {
				preview.proposed_division = {
					id: matchingDivisions[0].id,
					name: matchingDivisions[0].name,
				};
				preview.status = 'proposed';
				counts.proposed++;
			} else {
				// Multiple matches shouldn't happen due to non-overlap constraint
				preview.status = 'multiple_matches';
				counts.unassigned++;
			}

			previews.push(preview);
		}

		return { previews, counts };
	}

	async commitAutoEnrollment(yearId: string, previews: any[]): Promise<any> {
		const errors: string[] = [];
		let enrolled = 0;
		let updated = 0;
		let overrides_applied = 0;
		let overrides_updated = 0;
		
		const now = new Date().toISOString();
		
		log.log(`DEBUG: commitAutoEnrollment called with ${previews.length} previews`);
		
		// Get existing enrollments for this cycle to check for duplicates
		const existingEnrollments = await this.listEnrollments();
		const cycleEnrollments = existingEnrollments.filter(e => e.bible_bee_cycle_id === yearId);
		const enrollmentMap = new Map(cycleEnrollments.map(e => [e.child_id, e]));
		
		log.log(`DEBUG: Found ${cycleEnrollments.length} existing enrollments for cycle ${yearId}`);
		
		for (const p of previews) {
			log.log(`DEBUG: Processing preview for ${p.child_name}, status: ${p.status}`);
			try {
				// Check if child already has an enrollment
				const existingEnrollment = enrollmentMap.get(p.child_id);
				
				// Apply overrides first
				if (p.status === 'override' && p.override_division) {
					const enrollmentData = {
						bible_bee_cycle_id: yearId,
						child_id: p.child_id,
						division_id: p.override_division.id,
						auto_enrolled: false,
						enrolled_at: now,
					};
					
					if (existingEnrollment) {
						// Update existing enrollment
						log.log(`DEBUG: Updating existing override enrollment for ${p.child_name}:`, enrollmentData);
						await this.updateEnrollment(existingEnrollment.id, enrollmentData);
						overrides_updated++;
						log.log(`DEBUG: Override enrollment updated successfully`);
					} else {
						// Create new enrollment
						log.log(`DEBUG: Creating new override enrollment:`, enrollmentData);
						await this.createEnrollment({
							...enrollmentData,
							id: uuidv4(),
						});
						overrides_applied++;
						log.log(`DEBUG: Override enrollment created successfully`);
					}
				}
				// Apply proposed auto-enrollments
				else if (p.status === 'proposed' && p.proposed_division) {
					const enrollmentData = {
						bible_bee_cycle_id: yearId,
						child_id: p.child_id,
						division_id: p.proposed_division.id,
						auto_enrolled: true,
						enrolled_at: now,
					};
					
					if (existingEnrollment) {
						// Update existing enrollment
						log.log(`DEBUG: Updating existing proposed enrollment for ${p.child_name}:`, enrollmentData);
						await this.updateEnrollment(existingEnrollment.id, enrollmentData);
						updated++;
						log.log(`DEBUG: Proposed enrollment updated successfully`);
					} else {
						// Create new enrollment
						log.log(`DEBUG: Creating new proposed enrollment:`, enrollmentData);
						await this.createEnrollment({
							...enrollmentData,
							id: uuidv4(),
						});
						enrolled++;
						log.log(`DEBUG: Proposed enrollment created successfully`);
					}
				}
				// Skip unassigned and unknown_grade children
				else {
					log.log(`DEBUG: Skipping child ${p.child_name} with status: ${p.status}`);
				}
			} catch (error: any) {
				console.error(`DEBUG: Error enrolling ${p.child_name}:`, {
					message: error?.message,
					code: error?.code,
					details: error?.details,
					hint: error?.hint,
					error: error
				});
				errors.push(`Error enrolling ${p.child_name}: ${error?.message || JSON.stringify(error) || 'Unknown error'}`);
			}
		}
		
		log.log(`DEBUG: commitAutoEnrollment completed - enrolled: ${enrolled}, updated: ${updated}, overrides: ${overrides_applied}, overrides_updated: ${overrides_updated}, errors: ${errors.length}`);
		return { enrolled, updated, overrides_applied, overrides_updated, errors };
	}

	// Helper method for grade conversion
	private gradeToCode(grade: string | number | null | undefined): number | null {
		if (!grade) return null;
		const gradeStr = String(grade).trim();
		const gradeNum = parseInt(gradeStr, 10);
		if (isNaN(gradeNum)) return null;
		return gradeNum;
	}

	// Student Essay methods
	async getStudentEssay(id: string): Promise<StudentEssay | null> {
		const { data, error } = await this.client
			.from('student_essays')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null; // Not found
			throw error;
		}
		return data ? this.mapStudentEssay(data) : null;
	}

	async createStudentEssay(data: Omit<StudentEssay, 'created_at' | 'updated_at'>): Promise<StudentEssay> {
		const insertPayload: Database['public']['Tables']['student_essays']['Insert'] = {
			id: data.id,
			child_id: data.child_id,
			bible_bee_cycle_id: data.bible_bee_cycle_id,
			essay_prompt_id: data.essay_prompt_id,
			status: data.status,
			submitted_at: data.submitted_at || null,
		};

		const { data: result, error } = await this.client
			.from('student_essays')
			.insert(insertPayload)
			.select()
			.single();

		if (error) throw error;
		return this.mapStudentEssay(result as Database['public']['Tables']['student_essays']['Row']);
	}

	async updateStudentEssay(id: string, data: Partial<StudentEssay>): Promise<StudentEssay> {
		const payload = {
			...(data as Database['public']['Tables']['student_essays']['Update']),
			updated_at: new Date().toISOString(),
		} as unknown as Database['public']['Tables']['student_essays']['Update'];

		const { data: result, error } = await this.client
			.from('student_essays')
			.update(payload)
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;
		return this.mapStudentEssay(result as Database['public']['Tables']['student_essays']['Row']);
	}

	async listStudentEssays(childId?: string, bibleBeeCycleId?: string): Promise<StudentEssay[]> {
		let query = this.client.from('student_essays').select('*');

		if (childId) {
			query = query.eq('child_id', childId);
		}
		
		if (bibleBeeCycleId) {
			query = query.eq('bible_bee_cycle_id', bibleBeeCycleId);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d: unknown) => this.mapStudentEssay(d));
	}

	async deleteStudentEssay(id: string): Promise<void> {
		const { error } = await this.client
			.from('student_essays')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	private mapStudentEssay(row: unknown): StudentEssay {
		const r = (row ?? {}) as Record<string, unknown>;
		return {
			id: (r['id'] as string) || '',
			child_id: (r['child_id'] as string) || '',
			bible_bee_cycle_id: (r['bible_bee_cycle_id'] as string) || '',
			essay_prompt_id: (r['essay_prompt_id'] as string) || '',
			status: (r['status'] as 'assigned' | 'submitted') || 'assigned',
			submitted_at: (r['submitted_at'] as string) || undefined,
			created_at: (r['created_at'] as string) || '',
			updated_at: (r['updated_at'] as string) || '',
		};
	}

	// Grade Rules
	async listGradeRules(yearId?: string): Promise<GradeRule[]> {
		log.log('SupabaseAdapter.listGradeRules called:', { yearId });
		
		let query = this.client.from('grade_rules').select('*');
		
		if (yearId) {
			query = query.eq('competition_year_id', yearId);
		}
		
		const { data, error } = await query;
		
		if (error) {
			console.error('SupabaseAdapter.listGradeRules error:', error);
			throw error;
		}
		
		log.log('SupabaseAdapter.listGradeRules result:', { count: data?.length || 0 });
		return (data || []).map(this.mapGradeRule);
	}

	private mapGradeRule(row: unknown): GradeRule {
		const r = (row ?? {}) as Record<string, unknown>;
		return {
			id: (r['id'] as string) || '',
			competitionYearId: (r['competition_year_id'] as string) || '',
			minGrade: (r['min_grade'] as number) || 0,
			maxGrade: (r['max_grade'] as number) || 0,
			type: (r['type'] as 'scripture' | 'essay') || 'scripture',
			targetCount: (r['target_count'] as number) || 0,
			promptText: (r['prompt_text'] as string) || undefined,
			instructions: (r['instructions'] as string) || undefined,
			createdAt: (r['created_at'] as string) || '',
			updatedAt: (r['updated_at'] as string) || '',
		};
	}

}
