import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../supabase-types';
import type { RegistrationFilters } from '../types';
import {
	supabaseToRegistration,
	registrationToSupabase,
	supabaseToMinistry,
	supabaseToMinistryEnrollment,
	ministryEnrollmentToSupabase,
	serializeIfObject,
} from '../type-mappings';
import type {
	RegistrationCycle,
	Registration,
	Ministry,
	MinistryEnrollment,
} from '../../types';
import { devLog } from '../../dev-log';
import { SupabaseAdapterBase } from './base';

const log = devLog('dal');

export class SupabaseRegistrationsMinistriesAdapter extends SupabaseAdapterBase {
	// Registration Cycles
	async getRegistrationCycle(id: string): Promise<RegistrationCycle | null> {
	// TODO: regenerate supabase-types so 'registration_cycles' is included in the client typing.
	// Localized any-cast: generated types are incomplete for this table name.
	 
	const { data, error } = await this.getClientAny()
			.from('registration_cycles')
			.select('*')
			.eq('cycle_id', id)
			.single();

		if (error) {
				if (error.code === 'PGRST116') return null;
				throw error;
			}
	if (!data) return null;
	return this.mapRegistrationCycle(data as Record<string, unknown>);
	}

	async createRegistrationCycle(
		data: Omit<RegistrationCycle, 'cycle_id' | 'created_at' | 'updated_at'>
	): Promise<RegistrationCycle> {
		const cycle = {
			...data,
			cycle_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

	 
	const { data: result, error } = await this.getClientAny()
			.from('registration_cycles')
			.insert(cycle)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createRegistrationCycle: no result returned from DB');
	return this.mapRegistrationCycle(result as Record<string, unknown>);
	}

	async updateRegistrationCycle(
		id: string,
		data: Partial<RegistrationCycle>
	): Promise<RegistrationCycle> {
	 
	const { data: result, error } = await this.getClientAny()
		.from('registration_cycles')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('cycle_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateRegistrationCycle: no result returned from DB');
	return this.mapRegistrationCycle(result as Record<string, unknown>);
	}

	async listRegistrationCycles(isActive?: boolean): Promise<RegistrationCycle[]> {
	// TODO: regenerate supabase-types so 'registration_cycles' is included in the client typing.
	// Localized any-cast: generated types are incomplete for this table name.
	 
	let query = this.getClientAny().from('registration_cycles').select('*');

        if (isActive !== undefined) {
            query = query.eq('is_active', isActive);
        }

	const { data, error } = await query;
	if (error) throw error;
	return (data || []).map((r: unknown) => this.mapRegistrationCycle(r as Record<string, unknown>));
	}

	private mapRegistrationCycle(row: Record<string, unknown>): RegistrationCycle {
		const r = row ?? {} as Record<string, unknown>;
		return {
			cycle_id: (r['cycle_id'] as string) || '',
			name: (r['name'] as string) || '',
			start_date: (r['start_date'] as string) || '',
			end_date: (r['end_date'] as string) || '',
			is_active: r['is_active'] === null || r['is_active'] === undefined ? false : !!r['is_active'],
		};
	}

	async deleteRegistrationCycle(id: string): Promise<void> {
     
    const { error } = await this.getClientAny()
			.from('registration_cycles')
			.delete()
			.eq('cycle_id', id);

		if (error) throw error;
	}

	// Registrations
	async getRegistration(id: string): Promise<Registration | null> {
	const { data, error } = await this.client
			.from('registrations')
			.select('*')
			.eq('registration_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToRegistration(data as Database['public']['Tables']['registrations']['Row']) : null;
	}

	async createRegistration(
		data: Omit<Registration, 'registration_id' | 'created_at' | 'updated_at'>
	): Promise<Registration> {
		const registration = {
			...data,
			registration_id: uuidv4(),
			created_at: new Date().toISOString(),
			// Note: registrations table doesn't have updated_at column
		};

	const insertPayload: Database['public']['Tables']['registrations']['Insert'] = {
		...registration,
		consents: registration.consents ? (serializeIfObject(registration.consents) as Database['public']['Tables']['registrations']['Insert']['consents']) : registration.consents,
	};

	const { data: result, error } = await this.client
			.from('registrations')
			.insert(insertPayload)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createRegistration: no result returned from DB');
	return supabaseToRegistration(result as Database['public']['Tables']['registrations']['Row']);
	}

	async updateRegistration(
		id: string,
		data: Partial<Registration>
	): Promise<Registration> {
	const updatePayload: Database['public']['Tables']['registrations']['Update'] = {
		...(data as Database['public']['Tables']['registrations']['Update']),
	consents: (((data as unknown) as Record<string, unknown>)['consents'] ? serializeIfObject(((data as unknown) as Record<string, unknown>)['consents']) : ((data as unknown) as Record<string, unknown>)['consents']) as Database['public']['Tables']['registrations']['Update']['consents'],
	};

		const { data: result, error } = await this.client
			.from('registrations')
			.update(updatePayload)
			.eq('registration_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateRegistration: no result returned from DB');
	return supabaseToRegistration(result as Database['public']['Tables']['registrations']['Row']);
	}

	async listRegistrations(filters?: RegistrationFilters): Promise<Registration[]> {
		let query = this.client.from('registrations').select('*');

		if (filters?.childId) {
			query = query.eq('child_id', filters.childId);
		}
		if (filters?.cycleId) {
			query = query.eq('cycle_id', filters.cycleId);
		}
		if (filters?.status) {
			query = query.eq('status', filters.status);
		}
		if (filters?.limit) {
			query = query.limit(filters.limit);
		}
		if (filters?.offset) {
			query = query.range(
				filters.offset,
				filters.offset + (filters.limit || 20) - 1
			);
		}

	const { data, error } = await query;
	if (error) throw error;
	return (data || []).map((d) => supabaseToRegistration(d as Database['public']['Tables']['registrations']['Row']));
	}

	async deleteRegistration(id: string): Promise<void> {
		const { error } = await this.client
			.from('registrations')
			.delete()
			.eq('registration_id', id);

		if (error) throw error;
	}

	// Ministries
	async getMinistry(id: string): Promise<Ministry | null> {
	const { data, error } = await this.client
			.from('ministries')
			.select('*')
			.eq('ministry_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToMinistry(data as Database['public']['Tables']['ministries']['Row']) : null;
	}

	async createMinistry(
		data: Omit<Ministry, 'ministry_id' | 'created_at' | 'updated_at'>
	): Promise<Ministry> {
		const ministry = {
			...data,
			ministry_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

	const insertMinistryPayload: Database['public']['Tables']['ministries']['Insert'] = {
		...ministry,
		custom_questions: ministry.custom_questions ? (serializeIfObject(ministry.custom_questions) as Database['public']['Tables']['ministries']['Insert']['custom_questions']) : ministry.custom_questions,
	};

		const { data: result, error } = await this.client
			.from('ministries')
			.insert(insertMinistryPayload)
			.select()
			.single();

		if (error) throw error;
		if (!result) throw new Error('createMinistry: no result returned from DB');
		return supabaseToMinistry(result as Database['public']['Tables']['ministries']['Row']);
	}

	async updateMinistry(id: string, data: Partial<Ministry>): Promise<Ministry> {
	const updateMinistryPayload: Database['public']['Tables']['ministries']['Update'] = {
		...(data as Database['public']['Tables']['ministries']['Update']),
		updated_at: new Date().toISOString(),
	custom_questions: (((data as unknown) as Record<string, unknown>)['custom_questions'] ? serializeIfObject(((data as unknown) as Record<string, unknown>)['custom_questions']) : ((data as unknown) as Record<string, unknown>)['custom_questions']) as Database['public']['Tables']['ministries']['Update']['custom_questions'],
	};

		const { data: result, error } = await this.client
			.from('ministries')
			.update(updateMinistryPayload)
			.eq('ministry_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateMinistry: no result returned from DB');
	return supabaseToMinistry(result as Database['public']['Tables']['ministries']['Row']);
	}

	async listMinistries(isActive?: boolean): Promise<Ministry[]> {
		log.log('🔍 SupabaseAdapter.listMinistries: Starting query', { 
			isActive,
			timestamp: new Date().toISOString(),
			clientUrl: "(supabase client)"
		});
		
		// Check client state and authentication before making query
		try {
			const { data: session, error: sessionError } = await this.client.auth.getSession();
			log.log('🔍 SupabaseAdapter.listMinistries: Auth session check', {
				hasSession: !!session?.session,
				userId: session?.session?.user?.id,
				userEmail: session?.session?.user?.email,
				sessionError: sessionError?.message,
				timestamp: new Date().toISOString()
			});
		} catch (authError) {
			console.error('🔍 SupabaseAdapter.listMinistries: Auth check failed', {
				error: authError,
				timestamp: new Date().toISOString()
			});
		}
		
		// First get all ministries
		let query = this.client.from('ministries').select('*');

		if (isActive !== undefined) {
			query = query.eq('is_active', isActive);
		}

		try {
			log.log('🔍 SupabaseAdapter.listMinistries: Executing ministries query...');
			const { data: ministries, error: ministriesError } = await query;
			
			log.log('🔍 SupabaseAdapter.listMinistries: Ministries query result', { 
				hasError: !!ministriesError, 
				errorMessage: ministriesError?.message,
				errorCode: ministriesError?.code,
				errorDetails: ministriesError?.details,
				errorHint: ministriesError?.hint,
				errorStatus: (ministriesError as {status?: number})?.status,
				fullError: ministriesError,
				dataCount: ministries?.length || 0,
				ministries: ministries?.map(m => ({ 
					ministry_id: m.ministry_id, 
					name: m.name, 
					code: m.code 
				}))
			});
			
			if (ministriesError) {
				console.error('❌ SupabaseAdapter.listMinistries: Ministries query failed', {
					error: ministriesError,
					errorMessage: ministriesError.message,
					errorCode: ministriesError.code,
					errorDetails: ministriesError.details,
					errorHint: ministriesError.hint,
					errorStatus: (ministriesError as {status?: number}).status,
					query: query.toString(),
					clientUrl: "(supabase client)",
					timestamp: new Date().toISOString()
				});
				throw ministriesError;
			}

			if (!ministries || ministries.length === 0) {
				console.warn('⚠️ SupabaseAdapter.listMinistries: No ministries found in the database');
				return [];
			}

			// Get all ministry accounts
			log.log('🔍 SupabaseAdapter.listMinistries: Executing ministry_accounts query...');
			const { data: accounts, error: accountsError } = await this.client
				.from('ministry_accounts')
				.select('ministry_id, email, display_name');
			
			log.log('🔍 SupabaseAdapter.listMinistries: Ministry accounts query result', {
				hasError: !!accountsError,
				errorMessage: accountsError?.message,
				accountCount: accounts?.length || 0,
				accounts: accounts?.map(a => ({
					ministry_id: a.ministry_id,
					email: a.email,
					display_name: a.display_name
				}))
			});
			
			if (accountsError) {
				console.warn('⚠️ SupabaseAdapter.listMinistries: Error fetching ministry accounts', accountsError);
			}

			// Create a map of ministry_id to email
			const emailMap = new Map<string, string>();
			if (accounts) {
				accounts.forEach(account => {
					log.log('🔍 SupabaseAdapter.listMinistries: Processing account', {
						ministry_id: account.ministry_id,
						email: account.email,
						display_name: account.display_name
					});
					
					if (account.ministry_id && account.email) {
						emailMap.set(account.ministry_id, account.email);
					}
				});
			}

			log.log('🔍 SupabaseAdapter.listMinistries: Email map created', {
				accountCount: accounts?.length || 0,
				emailMapSize: emailMap.size,
				emailMapEntries: Array.from(emailMap.entries()),
				allMinistryIds: ministries.map(m => m.ministry_id),
				allAccountMinistryIds: accounts?.map(a => a.ministry_id) || []
			});

			const result = ministries.map((ministry) => {
				try {
					const email = emailMap.get(ministry.ministry_id);
					
					log.log('🔍 SupabaseAdapter.listMinistries: Processing ministry', {
						ministryId: ministry.ministry_id,
						ministryName: ministry.name,
						ministryCode: ministry.code,
						email: email,
						hasEmailInMap: emailMap.has(ministry.ministry_id)
					});
					
					// Create a modified record with the email field
					const recordWithEmail = {
						...ministry,
						email: email
					};
					
					const mappedMinistry = supabaseToMinistry(recordWithEmail as Database['public']['Tables']['ministries']['Row']);
					
					log.log('🔍 SupabaseAdapter.listMinistries: Mapped ministry result', {
						originalMinistryId: ministry.ministry_id,
						mappedMinistryId: mappedMinistry.ministry_id,
						mappedEmail: mappedMinistry.email,
						mappedName: mappedMinistry.name
					});
					
					return mappedMinistry;
				} catch (mapError) {
					console.error('❌ SupabaseAdapter.listMinistries: Error mapping ministry', { 
						ministry, 
						error: mapError
					});
					throw mapError;
				}
			});

			log.log('✅ SupabaseAdapter.listMinistries: Successfully mapped ministries', {
				resultCount: result.length,
				resultEmails: result.map(r => ({ 
					ministry_id: r.ministry_id, 
					name: r.name, 
					email: r.email 
				}))
			});
			return result;
		} catch (queryError) {
			console.error('❌ SupabaseAdapter.listMinistries: Query failed', {
				error: queryError,
				errorMessage: queryError instanceof Error ? queryError.message : 'Unknown error',
				errorStack: queryError instanceof Error ? queryError.stack : undefined,
				clientUrl: "(supabase client)",
				timestamp: new Date().toISOString()
			});
			throw queryError;
		}
	}

	async deleteMinistry(id: string): Promise<void> {
		const { error } = await this.client
			.from('ministries')
			.delete()
			.eq('ministry_id', id);

		if (error) throw error;
	}

	// Ministry Enrollments
	async getMinistryEnrollment(id: string): Promise<MinistryEnrollment | null> {
	const { data, error } = await this.client
			.from('ministry_enrollments')
			.select('*')
			.eq('enrollment_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToMinistryEnrollment(data as Database['public']['Tables']['ministry_enrollments']['Row']) : null;
	}

	async createMinistryEnrollment(
		data: Omit<MinistryEnrollment, 'enrollment_id' | 'created_at' | 'updated_at'>
	): Promise<MinistryEnrollment> {
		const enrollment = {
			...data,
			enrollment_id: uuidv4(),
			created_at: new Date().toISOString(),
			// Note: ministry_enrollments table doesn't have updated_at column
		};

	const insertEnrollmentPayload: Database['public']['Tables']['ministry_enrollments']['Insert'] = {
		...enrollment,
		custom_fields: enrollment.custom_fields ? (serializeIfObject(enrollment.custom_fields) as Database['public']['Tables']['ministry_enrollments']['Insert']['custom_fields']) : enrollment.custom_fields,
	};

		const { data: result, error } = await this.client
			.from('ministry_enrollments')
			.insert(insertEnrollmentPayload)
			.select()
			.single();

		if (error) throw error;
		if (!result) throw new Error('createMinistryEnrollment: no result returned from DB');
		return supabaseToMinistryEnrollment(result as Database['public']['Tables']['ministry_enrollments']['Row']);
	}

	async updateMinistryEnrollment(
		id: string,
		data: Partial<MinistryEnrollment>
	): Promise<MinistryEnrollment> {
	const updateEnrollmentPayload: Database['public']['Tables']['ministry_enrollments']['Update'] = {
		...(data as Database['public']['Tables']['ministry_enrollments']['Update']),
	custom_fields: (((data as unknown) as Record<string, unknown>)['custom_fields'] ? serializeIfObject(((data as unknown) as Record<string, unknown>)['custom_fields']) : ((data as unknown) as Record<string, unknown>)['custom_fields']) as Database['public']['Tables']['ministry_enrollments']['Update']['custom_fields'],
	};

		const { data: result, error } = await this.client
			.from('ministry_enrollments')
			.update(updateEnrollmentPayload)
			.eq('enrollment_id', id)
			.select()
			.single();

		if (error) throw error;
		return supabaseToMinistryEnrollment(result as Database['public']['Tables']['ministry_enrollments']['Row']);
	}

	async listMinistryEnrollments(
		childId?: string,
		ministryId?: string,
		cycleId?: string
	): Promise<MinistryEnrollment[]> {
		let query = this.client.from('ministry_enrollments').select('*');

		if (childId) {
			query = query.eq('child_id', childId);
		}
		if (ministryId) {
			query = query.eq('ministry_id', ministryId);
		}
		if (cycleId) {
			query = query.eq('cycle_id', cycleId);
		}

		const { data, error } = await query;
	if (error) throw error;
	return (data || []).map((d) => supabaseToMinistryEnrollment(d as Database['public']['Tables']['ministry_enrollments']['Row']));
	}

	async deleteMinistryEnrollment(id: string): Promise<void> {
		const { error } = await this.client
			.from('ministry_enrollments')
			.delete()
			.eq('enrollment_id', id);

		if (error) throw error;
	}

}
