import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import type { Database } from '../supabase-types';
import type {
	BibleBeeYear,
	BibleBeeCycle,
	Division,
	EssayPrompt,
	Scripture,
} from '../../types';
import { devLog } from '../../dev-log';
import { SupabaseAdapterBase } from './base';

const log = devLog('dal');

export class SupabaseBibleBeeContentAdapter extends SupabaseAdapterBase {
	private mapBibleBeeCycle(row: unknown): BibleBeeCycle {
		const r = (row ?? {}) as Record<string, unknown>;
		return {
			id: (r['id'] as string) || '',
			cycle_id: (r['cycle_id'] as string) || '',
			name: (r['name'] as string) || '',
			description: (r['description'] as string) || undefined,
			is_active: r['is_active'] === null || r['is_active'] === undefined ? false : !!r['is_active'],
			created_at: (r['created_at'] as string) || new Date().toISOString(),
			updated_at: (r['updated_at'] as string) || new Date().toISOString(),
		};
	}

	// Note: Bible Bee Year methods removed - use Bible Bee Cycle methods instead
	// The bible_bee_years table was replaced with bible_bee_cycles in the fresh schema
	// Use getBibleBeeCycle(), createBibleBeeCycle(), updateBibleBeeCycle(), deleteBibleBeeCycle(), listBibleBeeCycles() instead

	// Bible Bee Year methods (delegated to BibleBeeCycle for backwards compatibility)
	async getBibleBeeYear(id: string): Promise<BibleBeeYear | null> {
		const cycle = await this.getBibleBeeCycle(id);
		if (!cycle) return null;
		return this.mapBibleBeYearFromCycle(cycle);
	}

	async createBibleBeeYear(data: Omit<BibleBeeYear, 'created_at' | 'updated_at'>): Promise<BibleBeeYear> {
		const cycle = await this.createBibleBeeCycle({
			cycle_id: data.cycle_id || '',
			name: data.name || data.label || '',
			description: data.description,
			is_active: data.is_active,
		});
		return this.mapBibleBeYearFromCycle(cycle);
	}

	async updateBibleBeeYear(id: string, data: Partial<BibleBeeYear>): Promise<BibleBeeYear> {
		const cycle = await this.updateBibleBeeCycle(id, {
			name: data.name ?? data.label,
			description: data.description,
			is_active: data.is_active,
		});
		return this.mapBibleBeYearFromCycle(cycle);
	}

	async listBibleBeeYears(): Promise<BibleBeeYear[]> {
		const cycles = await this.listBibleBeeCycles();
		return cycles.map(c => this.mapBibleBeYearFromCycle(c));
	}

	async deleteBibleBeeYear(id: string): Promise<void> {
		return this.deleteBibleBeeCycle(id);
	}

	private mapBibleBeYearFromCycle(cycle: BibleBeeCycle): BibleBeeYear {
		return {
			id: cycle.id,
			cycle_id: cycle.cycle_id,
			name: cycle.name,
			label: cycle.name,
			description: cycle.description,
			is_active: cycle.is_active,
			created_at: cycle.created_at,
			updated_at: cycle.updated_at,
		};
	}

	// Bible Bee Cycles (new cycle-based system)
	async getBibleBeeCycle(id: string): Promise<BibleBeeCycle | null> {
		const { data, error } = await this.client
			.from('bible_bee_cycles')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
		return data ? this.mapBibleBeeCycle(data) : null;
	}

	async createBibleBeeCycle(
		data: Omit<BibleBeeCycle, 'id' | 'created_at' | 'updated_at'>
	): Promise<BibleBeeCycle> {
		const insertPayload = {
			cycle_id: data.cycle_id,
			name: data.name,
			description: data.description ?? null,
			is_active: data.is_active ?? false,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('bible_bee_cycles')
			.insert(insertPayload)
			.select()
			.single();

		if (error) throw error;
		return this.mapBibleBeeCycle(result);
	}

	async updateBibleBeeCycle(
		id: string,
		data: Partial<BibleBeeCycle>
	): Promise<BibleBeeCycle> {
		log.log('SupabaseAdapter.updateBibleBeeCycle called:', { id, data });
		const updatePayload: Database['public']['Tables']['bible_bee_cycles']['Update'] = {
			updated_at: new Date().toISOString(),
		};

		if (data.cycle_id !== undefined) updatePayload.cycle_id = data.cycle_id;
		if (data.name !== undefined) updatePayload.name = data.name;
		if (data.description !== undefined) updatePayload.description = data.description;
		if (data.is_active !== undefined) updatePayload.is_active = data.is_active;

		log.log('SupabaseAdapter.updateBibleBeeCycle payload:', updatePayload);

		const { data: result, error } = await this.client
			.from('bible_bee_cycles')
			.update(updatePayload)
			.eq('id', id)
			.select()
			.single();

		if (error) {
			console.error('SupabaseAdapter.updateBibleBeeCycle error:', error);
			throw error;
		}
		log.log('SupabaseAdapter.updateBibleBeeCycle success:', result);
		return this.mapBibleBeeCycle(result);
	}

	async listBibleBeeCycles(isActive?: boolean): Promise<BibleBeeCycle[]> {
		let query = this.client.from('bible_bee_cycles').select('*');
		
		if (isActive !== undefined) {
			query = query.eq('is_active', isActive);
		}

		const { data, error } = await query.order('created_at', { ascending: false });

		if (error) throw error;
		return data ? data.map(this.mapBibleBeeCycle) : [];
	}

	async deleteBibleBeeCycle(id: string): Promise<void> {
		const { error } = await this.client
			.from('bible_bee_cycles')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	async getDivision(id: string): Promise<Division | null> {
		const { data, error } = await this.client
			.from('divisions')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
		return data ? this.mapDivision(data) : null;
	}

	async createDivision(
		data: Omit<Division, 'created_at' | 'updated_at'>
	): Promise<Division> {
		const insertPayload = {
			name: data.name,
			bible_bee_cycle_id: data.bible_bee_cycle_id ?? null,
			description: (((data as unknown) as Record<string, unknown>)['description'] as string) ?? null,
			minimum_required: data.minimum_required ?? 0,
			min_last_order: (((data as unknown) as Record<string, unknown>)['min_last_order'] as number) ?? null,
			min_grade: data.min_grade ?? null,
			max_grade: data.max_grade ?? null,
			requires_essay: (((data as unknown) as Record<string, unknown>)['requires_essay'] as boolean) ?? false,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('divisions')
			.insert(insertPayload)
			.select()
			.single();

		if (error) throw error;
		return this.mapDivision(result);
	}

	async updateDivision(id: string, data: Partial<Division>): Promise<Division> {
		const { data: result, error } = await this.client
			.from('divisions')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;
		return this.mapDivision(result);
	}

	async listDivisions(bibleBeeYearId?: string): Promise<Division[]> {
		let query = this.client.from('divisions').select('*');

		if (bibleBeeYearId) {
			query = query.eq('bible_bee_cycle_id', bibleBeeYearId);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d: unknown) => this.mapDivision(d as Record<string, unknown>));
	}

	private mapDivision(row: Database['public']['Tables']['divisions']['Row'] | Record<string, unknown>): Division {
		const r = (row ?? {}) as Record<string, unknown>;
		return {
			id: (r['id'] as string) || '',
			bible_bee_cycle_id: (r['bible_bee_cycle_id'] as string) || (r['bible_bee_year_id'] as string) || '',
			name: (r['name'] as string) || '',
			minimum_required: (r['minimum_required'] as number) ?? (r['min_scriptures'] as number) ?? 0,
			min_last_order: (r['min_last_order'] as number) ?? 0,
			min_grade: (r['min_grade'] as number) ?? 0,
			max_grade: (r['max_grade'] as number) ?? 0,
			created_at: (r['created_at'] as string) || new Date().toISOString(),
			updated_at: (r['updated_at'] as string) || new Date().toISOString(),
		};
	}

	async deleteDivision(id: string): Promise<void> {
		const { error } = await this.client
			.from('divisions')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	// Scripture methods
	async getScripture(id: string): Promise<Scripture | null> {
		const { data, error } = await this.client
			.from('scriptures')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			console.error('Error fetching scripture:', error);
			throw error;
		}

		return data ? this.mapScripture(data) : null;
	}

	async upsertScripture(data: Omit<Scripture, 'created_at' | 'updated_at'> & { id?: string }): Promise<Scripture> {
		// Determine if we're using a Bible Bee cycle ID or competition year ID
		const isBibleBeeCycleId = data.bible_bee_cycle_id && data.bible_bee_cycle_id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
		
		const payload: any = {
			id: data.id || uuidv4(),
			scripture_number: data.scripture_number,
			scripture_order: data.scripture_order,
			counts_for: data.counts_for,
			reference: data.reference,
			category: data.category,
			texts: data.texts,
			order: data.scripture_order || 1, // Map scripture_order to required order field
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		// Use the appropriate field based on whether it's a cycle ID or competition year ID
		if (isBibleBeeCycleId) {
			// This is a Bible Bee cycle ID - use bible_bee_cycle_id
			log.log('upsertScripture - Using bible_bee_cycle_id:', data.bible_bee_cycle_id);
			payload.bible_bee_cycle_id = data.bible_bee_cycle_id;
			payload.competition_year_id = null;
		} else {
			// This is a competition year ID - use the traditional field
			log.log('upsertScripture - Using competition_year_id (no cycle ID)');
			payload.competition_year_id = null;
			payload.bible_bee_cycle_id = data.bible_bee_cycle_id;
		}

		log.log('upsertScripture - Final payload:', payload);

		const { data: result, error } = await this.client
			.from('scriptures')
			.upsert(payload)
			.select()
			.single();

		if (error) {
			console.error('Error upserting scripture:', error);
			throw error;
		}

		return this.mapScripture(result);
	}

	async deleteScripture(id: string): Promise<void> {
		const { error } = await this.client
			.from('scriptures')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	async commitEnhancedCsvRowsToYear(rows: any[], yearId: string): Promise<any> {
		const now = new Date().toISOString();
		
		// Determine if we're using a Bible Bee cycle ID or competition year ID
		const isBibleBeeCycleId = yearId && yearId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
		
		// Normalize reference helper for consistent matching
		const normalizeReference = (s?: string | null) =>
			(s ?? '')
				.toString()
				.trim()
				.replace(/\s+/g, ' ')
				.replace(/[^\w\d\s:\-]/g, '')
				.toLowerCase();
		
		// Get all existing scriptures for this year/cycle
		let query = this.client.from('scriptures').select('*');
		if (isBibleBeeCycleId) {
			// Query by bible_bee_cycle_id if it's a cycle ID
			query = query.eq('bible_bee_cycle_id', yearId);
		} else {
			// Query by competition_year_id if it's a competition year ID
			query = query.eq('competition_year_id', yearId);
		}
		
		const { data: existingScriptures, error: fetchError } = await query;
		
		if (fetchError) {
			console.error('Error fetching existing scriptures:', fetchError);
			throw fetchError;
		}
		
		let inserted = 0;
		let updated = 0;
		
		for (const row of rows) {
			// Match by normalized reference first, then fall back to scripture_number if needed
			const normalizedRef = normalizeReference(row.reference);
			let existing = existingScriptures?.find(s => normalizeReference(s.reference) === normalizedRef);
			
			// Fall back to scripture_number only if reference match fails
			if (!existing) {
				existing = existingScriptures?.find(s => s.scripture_number === row.scripture_number);
			}
			
			const scriptureData: any = {
				scripture_number: row.scripture_number,
				scripture_order: row.scripture_order,
				counts_for: row.counts_for || 1,
				reference: row.reference || '',
				category: row.category,
				texts: row.texts || {},
				order: row.scripture_order || 1, // Map scripture_order to required order field
				updated_at: now,
			};

			// Use the appropriate field based on whether it's a cycle ID or competition year ID
			if (isBibleBeeCycleId) {
				scriptureData.bible_bee_cycle_id = yearId;
				scriptureData.competition_year_id = null;
			} else {
				scriptureData.competition_year_id = yearId;
				scriptureData.bible_bee_cycle_id = null;
			}
			
			if (existing) {
				// Update existing scripture
				const { error: updateError } = await this.client
					.from('scriptures')
					.update(scriptureData)
					.eq('id', existing.id);
				
				if (updateError) {
					console.error('Error updating scripture:', updateError);
					throw updateError;
				}
				updated++;
			} else {
				// Create new scripture
				const { error: insertError } = await this.client
					.from('scriptures')
					.insert({
						id: uuidv4(),
						created_at: now,
						...scriptureData,
					});
				
				if (insertError) {
					console.error('Error inserting scripture:', insertError);
					throw insertError;
				}
				inserted++;
			}
		}
		
		return { success: true, inserted, updated };
	}

	async listScriptures(filters?: { yearId?: string; cycleId?: string }): Promise<Scripture[]> {
		let query = this.client.from('scriptures').select('*');
		
		if (filters?.cycleId) {
			// Query by bible_bee_cycle_id for cycle-based queries
			log.log('listScriptures - cycleId:', filters.cycleId);
			query = query.eq('bible_bee_cycle_id', filters.cycleId);
		} else if (filters?.yearId) {
			// Determine if we're using a Bible Bee cycle ID or competition year ID
			const isBibleBeeCycleId = filters.yearId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
			
			log.log('listScriptures - yearId:', filters.yearId);
			log.log('listScriptures - isBibleBeeCycleId:', isBibleBeeCycleId);
			
			if (isBibleBeeCycleId) {
				// Query by bible_bee_cycle_id if it's a cycle ID
				log.log('Querying by bible_bee_cycle_id:', filters.yearId);
				query = query.eq('bible_bee_cycle_id', filters.yearId);
			} else {
				// Query by competition_year_id if it's a competition year ID
				log.log('Querying by competition_year_id:', filters.yearId);
				query = query.eq('competition_year_id', filters.yearId);
			}
		}

		const { data, error } = await query.order('scripture_order');

		if (error) {
			console.error('Error listing scriptures:', error);
			return [];
		}

		log.log('listScriptures - found scriptures:', data?.length || 0);
		log.log('listScriptures - data:', data);

		return (data || []).map(this.mapScripture);
	}

	async uploadJsonTexts(yearId: string, data: any, mode: 'merge' | 'overwrite' = 'merge', dryRun: boolean = false): Promise<any> {
		// Determine if we're using a Bible Bee cycle ID or competition year ID
		const isBibleBeeCycleId = yearId && yearId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
		
		let updated = 0;
		let created = 0;
		const errors: string[] = [];
		const preview: Array<{ reference: string; action: 'create' | 'update'; texts: string[] }> = [];
		
		// Normalize reference helper for consistent matching
		const normalizeReference = (s?: string | null) =>
			(s ?? '')
				.toString()
				.trim()
				.replace(/\s+/g, ' ')
				.replace(/[^\w\d\s:\-]/g, '')
				.toLowerCase();
		
		// Get all existing scriptures for this year/cycle
		let query = this.client.from('scriptures').select('*');
		if (isBibleBeeCycleId) {
			query = query.eq('bible_bee_cycle_id', yearId);
		} else {
			query = query.eq('competition_year_id', yearId);
		}
		
		const { data: allScriptures, error: fetchError } = await query;
		
		if (fetchError) {
			console.error('Error fetching existing scriptures:', fetchError);
			throw fetchError;
		}
		
		for (const scriptureData of data.scriptures) {
			try {
				// Match by normalized reference text
				const normalizedRef = normalizeReference(scriptureData.reference);
				
				const existing = (allScriptures || []).find(s => 
					normalizeReference(s.reference) === normalizedRef
				);
				
				const action = existing ? 'update' : 'create';
				const existingTexts = (existing?.texts && typeof existing.texts === 'object' && !Array.isArray(existing.texts) ? existing.texts : {}) as Record<string, string>;
				const newTexts = mode === 'overwrite'
					? scriptureData.texts
					: { ...existingTexts, ...(scriptureData.texts as Record<string, string>) };
				
				preview.push({
					reference: scriptureData.reference,
					action,
					texts: Object.keys(scriptureData.texts),
				});
				
				if (!dryRun) {
					if (existing) {
						// Update existing scripture
						const { error: updateError } = await this.client
							.from('scriptures')
							.update({
								texts: newTexts,
								updated_at: new Date().toISOString(),
							})
							.eq('id', existing.id);
						
						if (updateError) {
							console.error('Error updating scripture:', updateError);
							errors.push(`Error updating scripture ${scriptureData.reference}: ${updateError.message}`);
						} else {
							updated++;
						}
					} else {
						// Create new scripture
						const maxOrder = Math.max(0, ...(allScriptures || []).map(s => s.scripture_order || s.order || 0));
						const nextOrder = maxOrder + 1;
						
						const payload: any = {
							id: uuidv4(),
							reference: scriptureData.reference,
							scripture_order: nextOrder,
							order: nextOrder,
							counts_for: 1,
							category: '',
							texts: newTexts,
							created_at: new Date().toISOString(),
							updated_at: new Date().toISOString(),
						};
						
						// Use the appropriate field based on whether it's a cycle ID or competition year ID
						if (isBibleBeeCycleId) {
							payload.bible_bee_cycle_id = yearId;
							payload.competition_year_id = null;
						} else {
							payload.competition_year_id = yearId;
							payload.bible_bee_cycle_id = null;
						}
						
						const { error: createError } = await this.client
							.from('scriptures')
							.insert(payload);
						
						if (createError) {
							console.error('Error creating scripture:', createError);
							errors.push(`Error creating scripture ${scriptureData.reference}: ${createError.message}`);
						} else {
							created++;
						}
					}
				}
			} catch (error: any) {
				errors.push(`Error processing scripture ${scriptureData.reference}: ${error.message}`);
			}
		}
		
		const result = { updated, created, errors };
		return dryRun ? { ...result, preview } : result;
	}

	// Helper method to map Supabase scripture data to our Scripture type
	private mapScripture(data: any): Scripture {
		// Extract text from texts field - it might be a JSON object with translations
		let text = '';
		if (data.texts) {
			if (typeof data.texts === 'string') {
				text = data.texts;
			} else if (typeof data.texts === 'object') {
				// If it's an object with translations, use NIV as default or first available
				text = data.texts.NIV || data.texts.KJV || Object.values(data.texts)[0] || '';
			}
		}
		
		return {
			id: data.id,
			bible_bee_cycle_id: data.bible_bee_cycle_id || data.competition_year_id || data.year_id,
			scripture_number: data.scripture_number,
			scripture_order: data.scripture_order || data.order || 1, // Map order field back to scripture_order
			counts_for: data.counts_for,
			reference: data.reference,
			category: data.category,
			text: text,
			translation: 'NIV', // Default translation since it's not stored in the database
			texts: data.texts,
			created_at: data.created_at,
			updated_at: data.updated_at,
		};
	}

	async getEssayPrompt(id: string): Promise<EssayPrompt | null> {
		const { data, error } = await this.client
			.from('essay_prompts')
			.select('*')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
		return data ? this.mapEssayPrompt(data) : null;
	}

	async getEssayPromptsForYearAndDivision(yearId: string, divisionName: string): Promise<EssayPrompt[]> {
		// First, get the division ID from the division name
		const divisions = await this.listDivisions(yearId);
		const division = divisions.find(d => d.name === divisionName);
		
		if (!division) {
			console.warn(`Division "${divisionName}" not found for cycle ${yearId}`);
			return [];
		}
		
		// Now query essay prompts using the correct schema fields
		const { data, error } = await this.client
			.from('essay_prompts')
			.select('*')
			.eq('bible_bee_cycle_id', yearId)
			.eq('division_id', division.id);

		if (error) {
			console.error('Error fetching essay prompts:', error);
			return [];
		}

		return (data || []).map((d: unknown) => this.mapEssayPrompt(d));
	}

	async createEssayPrompt(
		data: Omit<EssayPrompt, 'created_at' | 'updated_at'>
	): Promise<EssayPrompt> {
		const insertPayload: any = {
			id: uuidv4(),
			bible_bee_cycle_id: data.bible_bee_cycle_id,
			division_id: data.division_id || null,
			title: data.title,
			prompt: data.prompt,
			instructions: data.instructions || null,
			due_date: data.due_date,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('essay_prompts')
			.insert(insertPayload)
			.select()
			.single();

		if (error) throw error;
		return this.mapEssayPrompt(result);
	}

	async updateEssayPrompt(
		id: string,
		data: Partial<EssayPrompt>
	): Promise<EssayPrompt> {
		const updatePayload: any = {
			...data,
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('essay_prompts')
			.update(updatePayload)
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;
		return this.mapEssayPrompt(result);
	}

	async listEssayPrompts(divisionId?: string, cycleId?: string): Promise<EssayPrompt[]> {
		let query = this.client.from('essay_prompts').select('*');

		if (divisionId) {
			// If divisionId is provided, filter by it
			query = query.eq('division_id', divisionId);
		}
		
		if (cycleId) {
			// If cycleId is provided, filter by bible_bee_cycle_id
			query = query.eq('bible_bee_cycle_id', cycleId);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d: unknown) => this.mapEssayPrompt(d));
	}
	private mapEssayPrompt(row: unknown): EssayPrompt {
		const r = (row ?? {}) as Record<string, unknown>;
		const mapped = {
			id: (r['id'] as string) || '',
			bible_bee_cycle_id: (r['bible_bee_cycle_id'] as string) || '',
			division_id: (r['division_id'] as string) || undefined,
			title: (r['title'] as string) || '',
			prompt: (r['prompt'] as string) || '',
			instructions: (r['instructions'] as string) || undefined,
			due_date: (r['due_date'] as string) || '',
			created_at: (r['created_at'] as string) || new Date().toISOString(),
			updated_at: (r['updated_at'] as string) || new Date().toISOString(),
		};
		
		return mapped;
	}

	async deleteEssayPrompt(id: string): Promise<void> {
		const { error } = await this.client
			.from('essay_prompts')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}
}
