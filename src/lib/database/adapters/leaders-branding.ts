import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../supabase-types';
import {
	supabaseToMinistry,
	supabaseToMinistryLeaderMembership,
	supabaseToMinistryAccount,
	supabaseToBrandingSettings,
} from '../type-mappings';
import type {
	Ministry,
	LeaderProfile,
	MinistryLeaderMembership,
	MinistryAccount,
	MinistryGroup,
	MinistryGroupMember,
	BrandingSettings,
} from '../../types';
import { devLog } from '../../dev-log';
import { SupabaseAdapterBase } from './base';

const log = devLog('dal');

export class SupabaseLeadersBrandingAdapter extends SupabaseAdapterBase {
	// Leader Profiles

	private mapLeaderProfile(row: Database['public']['Tables']['leader_profiles']['Row'] | Record<string, unknown>): LeaderProfile {
		const r = (row ?? {}) as Record<string, unknown>;
		return {
			leader_id: (r['leader_id'] as string) || '',
			first_name: (r['first_name'] as string) || '',
			last_name: (r['last_name'] as string) || '',
			email: (r['email'] as string) || undefined,
			phone: (r['phone'] as string) || undefined,
			photo_url: (r['photo_url'] as string) || undefined,
			avatar_path: (r['avatar_path'] as string) || undefined,
			notes: (r['notes'] as string) || undefined,
			background_check_complete: r['background_check_complete'] === null || r['background_check_complete'] === undefined ? false : !!r['background_check_complete'],
			ministryCount: (r['ministryCount'] as number) ?? 0,
			is_active: r['is_active'] === null || r['is_active'] === undefined ? true : !!r['is_active'],
			created_at: (r['created_at'] as string) || new Date().toISOString(),
			updated_at: (r['updated_at'] as string) || new Date().toISOString(),
		};
	}

	async getLeaderProfile(id: string): Promise<LeaderProfile | null> {
	const { data, error } = await this.client
			.from('leader_profiles')
			.select('*')
			.eq('leader_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
		return data ? this.mapLeaderProfile(data) : null;
	}

	async createLeaderProfile(
		data: Omit<LeaderProfile, 'leader_id' | 'created_at' | 'updated_at'>
	): Promise<LeaderProfile> {
		const leader: Database['public']['Tables']['leader_profiles']['Insert'] = {
			leader_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
			first_name: data.first_name,
			last_name: data.last_name,
			email: data.email,
			phone: data.phone,
			photo_url: data.photo_url,
			avatar_path: data.avatar_path,
			notes: data.notes,
			background_check_complete: data.background_check_complete,
			is_active: data.is_active,
		};

		const { data: result, error } = await this.client
			.from('leader_profiles')
			.insert(leader)
			.select()
			.single();

	if (error) throw error;
	return this.mapLeaderProfile(result);
	}

	async updateLeaderProfile(
		id: string,
		data: Partial<LeaderProfile>
	): Promise<LeaderProfile> {
		const updateData: Database['public']['Tables']['leader_profiles']['Update'] = {
			updated_at: new Date().toISOString(),
		};
		if (data.first_name !== undefined) updateData.first_name = data.first_name;
		if (data.last_name !== undefined) updateData.last_name = data.last_name;
		if (data.email !== undefined) updateData.email = data.email;
		if (data.phone !== undefined) updateData.phone = data.phone;
		if (data.photo_url !== undefined) updateData.photo_url = data.photo_url;
		if (data.avatar_path !== undefined) updateData.avatar_path = data.avatar_path;
		if (data.notes !== undefined) updateData.notes = data.notes;
		if (data.background_check_complete !== undefined) {
			updateData.background_check_complete = data.background_check_complete;
		}
		if (data.is_active !== undefined) updateData.is_active = data.is_active;

		const { data: result, error } = await this.client
			.from('leader_profiles')
			.update(updateData)
			.eq('leader_id', id)
			.select()
			.single();

		if (error) throw error;
		return this.mapLeaderProfile(result);
	}

	async listLeaderProfiles(isActive?: boolean): Promise<LeaderProfile[]> {
	let query = this.client.from('leader_profiles').select('*');

		if (isActive !== undefined) {
			query = query.eq('is_active', isActive);
		}

		const { data, error } = await query;
		if (error) throw error;
		return (data || []).map((d) => this.mapLeaderProfile(d as Database['public']['Tables']['leader_profiles']['Row']));
	}

	async deleteLeaderProfile(id: string): Promise<void> {
		const { error } = await this.client
			.from('leader_profiles')
			.delete()
			.eq('leader_id', id);

		if (error) throw error;
	}

	// Ministry Leader Memberships
	async getMinistryLeaderMembership(
		id: string
	): Promise<MinistryLeaderMembership | null> {
		const { data, error } = await this.client
			.from('leader_assignments')
			.select('*')
			.eq('assignment_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToMinistryLeaderMembership(data as Record<string, unknown>) : null;
	}

	async createMinistryLeaderMembership(
		data: Omit<MinistryLeaderMembership, 'membership_id' | 'created_at' | 'updated_at'>
	): Promise<MinistryLeaderMembership> {
		const membership = {
			...data,
			membership_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};


		// serialize any JSON-like fields before insert
		const dbPayload: Record<string, unknown> = { ...membership } as Record<string, unknown>;
		// leader_assignments table expects assignment_id as PK; map membership_id to assignment_id
		if (dbPayload['membership_id']) dbPayload['assignment_id'] = dbPayload['membership_id'];
		// Map role_type to role for database compatibility
		if (dbPayload['role_type']) dbPayload['role'] = dbPayload['role_type'];
		// Remove fields that don't exist in leader_assignments table
		delete dbPayload['membership_id'];
		delete dbPayload['role_type'];
		if (dbPayload.roles && typeof dbPayload.roles !== 'string') {
			dbPayload.roles = JSON.stringify(dbPayload.roles as unknown);
		}

		const { data: result, error } = await this.client
			.from('leader_assignments')
			.insert(dbPayload as Database['public']['Tables']['leader_assignments']['Insert'])
			.select()
			.single();

		if (error) throw error;
		return supabaseToMinistryLeaderMembership(result as Record<string, unknown>);
	}

	async updateMinistryLeaderMembership(
		id: string,
		data: Partial<MinistryLeaderMembership>
	): Promise<MinistryLeaderMembership> {

		const dbPayload: Record<string, unknown> = { ...(data as Record<string, unknown>), updated_at: new Date().toISOString() };
		// Map membership_id to assignment_id for database compatibility
		if (dbPayload['membership_id']) dbPayload['assignment_id'] = dbPayload['membership_id'];
		// Map role_type to role for database compatibility
		if (dbPayload['role_type']) dbPayload['role'] = dbPayload['role_type'];
		// Remove fields that don't exist in leader_assignments table
		delete dbPayload['membership_id'];
		delete dbPayload['role_type'];
		if (dbPayload.roles && typeof dbPayload.roles !== 'string') {
			dbPayload.roles = JSON.stringify(dbPayload.roles as unknown);
		}

		const { data: result, error } = await this.client
			.from('leader_assignments')
			.update(dbPayload as Database['public']['Tables']['leader_assignments']['Update'])
			.eq('assignment_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateMinistryLeaderMembership: no result returned from DB');
	return supabaseToMinistryLeaderMembership(result as Record<string, unknown>);
	}

	async listMinistryLeaderMemberships(
		ministryId?: string,
		leaderId?: string
	): Promise<MinistryLeaderMembership[]> {
	let query = this.client.from('leader_assignments').select('*');

		if (ministryId) {
			query = query.eq('ministry_id', ministryId);
		}
		if (leaderId) {
			query = query.eq('leader_id', leaderId);
		}

	const { data, error } = await query;
	if (error) throw error;
	return (data || []).map((d) => supabaseToMinistryLeaderMembership(d as Record<string, unknown>));
	}

	async deleteMinistryLeaderMembership(id: string): Promise<void> {
		const { error } = await this.client
			.from('leader_assignments')
			.delete()
			.eq('assignment_id', id);

		if (error) throw error;
	}

	// Ministry Accounts
	async getMinistryAccount(id: string): Promise<MinistryAccount | null> {
		log.log('🔍 SupabaseAdapter.getMinistryAccount: Starting', { ministryId: id });
		
		const { data, error } = await this.client
			.from('ministry_accounts')
			.select('*')
			.eq('ministry_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') {
				log.log('🔍 SupabaseAdapter.getMinistryAccount: No account found', { ministryId: id });
				return null;
			}
			console.error('❌ SupabaseAdapter.getMinistryAccount: Error', error);
			throw error;
		}
		
		const result = data ? supabaseToMinistryAccount(data as Database['public']['Tables']['ministry_accounts']['Row']) : null;
		log.log('🔍 SupabaseAdapter.getMinistryAccount: Result', {
			ministryId: id,
			found: !!result,
			email: result?.email
		});
		
		return result;
	}

	async createMinistryAccount(
		data: Omit<MinistryAccount, 'created_at' | 'updated_at'>
	): Promise<MinistryAccount> {
		const dbPayload: Database['public']['Tables']['ministry_accounts']['Insert'] = {
			ministry_id: data.ministry_id,
			email: data.email,
			display_name: data.display_name,
			is_active: data.is_active,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('ministry_accounts')
			.insert(dbPayload)
			.select()
			.single();

		if (error) throw error;
	return supabaseToMinistryAccount(result as Database['public']['Tables']['ministry_accounts']['Row']);
	}

	async updateMinistryAccount(
		id: string,
		data: Partial<MinistryAccount>
	): Promise<MinistryAccount> {
		log.log('🔍 SupabaseAdapter.updateMinistryAccount: Starting', {
			ministryId: id,
			updateData: data
		});
		
		const dbPayload: Database['public']['Tables']['ministry_accounts']['Update'] = {
			updated_at: new Date().toISOString(),
		};
		if (data.ministry_id !== undefined) dbPayload.ministry_id = data.ministry_id;
		if (data.email !== undefined) dbPayload.email = data.email;
		if (data.display_name !== undefined) dbPayload.display_name = data.display_name;
		if (data.is_active !== undefined) dbPayload.is_active = data.is_active;

		log.log('🔍 SupabaseAdapter.updateMinistryAccount: DB payload', dbPayload);

		const { data: result, error } = await this.client
			.from('ministry_accounts')
			.update(dbPayload)
			.eq('ministry_id', id)
			.select()
			.single();

		if (error) {
			console.error('❌ SupabaseAdapter.updateMinistryAccount: Error', error);
			throw error;
		}
		
		const mappedResult = result ? supabaseToMinistryAccount(result as Database['public']['Tables']['ministry_accounts']['Row']) : result;
		log.log('✅ SupabaseAdapter.updateMinistryAccount: Success', {
			ministryId: id,
			updatedEmail: mappedResult?.email
		});
		
		return mappedResult;
	}

	async listMinistryAccounts(): Promise<MinistryAccount[]> {
		const { data, error } = await this.client
			.from('ministry_accounts')
			.select('*');

		if (error) throw error;
		return (data || []).map((d) => supabaseToMinistryAccount(d as Database['public']['Tables']['ministry_accounts']['Row']));
	}

	async deleteMinistryAccount(id: string): Promise<void> {
		const { error } = await this.client
			.from('ministry_accounts')
			.delete()
			.eq('ministry_id', id);

		if (error) throw error;
	}

	// Ministry Groups
	async getMinistryGroup(id: string): Promise<MinistryGroup | null> {
		const { data, error } = await this.client
			.from('ministry_groups')
			.select('*')
			.eq('id', id)
			.single();

		if (error) throw error;
		if (!data) return null;

		return {
			id: data.id,
			code: data.code,
			name: data.name,
			description: data.description || undefined,
			email: data.email || undefined,
			created_at: data.created_at,
			updated_at: data.updated_at,
		};
	}

	async getMinistryGroupByCode(code: string): Promise<MinistryGroup | null> {
		const { data, error } = await this.client
			.from('ministry_groups')
			.select('*')
			.eq('code', code)
			.single();

		if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
		if (!data) return null;

		return {
			id: data.id,
			code: data.code,
			name: data.name,
			description: data.description || undefined,
			email: data.email || undefined,
			created_at: data.created_at,
			updated_at: data.updated_at,
		};
	}

	async createMinistryGroup(data: Omit<MinistryGroup, 'id' | 'created_at' | 'updated_at'>): Promise<MinistryGroup> {
		const { data: inserted, error } = await this.client
			.from('ministry_groups')
			.insert({
				code: data.code,
				name: data.name,
				description: data.description || null,
				email: data.email || null,
			})
			.select()
			.single();

		if (error) throw error;

		return {
			id: inserted.id,
			code: inserted.code,
			name: inserted.name,
			description: inserted.description || undefined,
			email: inserted.email || undefined,
			created_at: inserted.created_at,
			updated_at: inserted.updated_at,
		};
	}

	async updateMinistryGroup(id: string, data: Partial<MinistryGroup>): Promise<MinistryGroup> {
		const updates: any = {};
		if (data.code !== undefined) updates.code = data.code;
		if (data.name !== undefined) updates.name = data.name;
		if (data.description !== undefined) updates.description = data.description;
		if (data.email !== undefined) updates.email = data.email;

		const { data: updated, error } = await this.client
			.from('ministry_groups')
			.update(updates)
			.eq('id', id)
			.select()
			.single();

		if (error) throw error;

		return {
			id: updated.id,
			code: updated.code,
			name: updated.name,
			description: updated.description || undefined,
			email: updated.email || undefined,
			created_at: updated.created_at,
			updated_at: updated.updated_at,
		};
	}

	async listMinistryGroups(): Promise<MinistryGroup[]> {
		const { data, error } = await this.client
			.from('ministry_groups')
			.select('*')
			.order('name');

		if (error) throw error;

		return (data || []).map(row => ({
			id: row.id,
			code: row.code,
			name: row.name,
			description: row.description || undefined,
			email: row.email || undefined,
			custom_consent_text: row.custom_consent_text || undefined,
			custom_consent_required: row.custom_consent_required || false,
			created_at: row.created_at,
			updated_at: row.updated_at,
		}));
	}

	async deleteMinistryGroup(id: string): Promise<void> {
		const { error } = await this.client
			.from('ministry_groups')
			.delete()
			.eq('id', id);

		if (error) throw error;
	}

	// Ministry Group Members
	async addMinistryToGroup(groupId: string, ministryId: string): Promise<MinistryGroupMember> {
		const { data: inserted, error } = await this.client
			.from('ministry_group_members')
			.insert({
				group_id: groupId,
				ministry_id: ministryId,
			})
			.select()
			.single();

		if (error) throw error;

		return {
			group_id: inserted.group_id,
			ministry_id: inserted.ministry_id,
			created_at: inserted.created_at,
		};
	}

	async removeMinistryFromGroup(groupId: string, ministryId: string): Promise<void> {
		const { error } = await this.client
			.from('ministry_group_members')
			.delete()
			.eq('group_id', groupId)
			.eq('ministry_id', ministryId);

		if (error) throw error;
	}

	async listMinistriesByGroup(groupId: string): Promise<Ministry[]> {
		const { data, error } = await this.client
			.from('ministry_group_members')
			.select('ministry_id, ministries(*)')
			.eq('group_id', groupId);

		if (error) throw error;

		return (data || [])
			.filter(row => row.ministries)
			.map(row => supabaseToMinistry(row.ministries as Database['public']['Tables']['ministries']['Row']));
	}

	async listGroupsByMinistry(ministryId: string): Promise<MinistryGroup[]> {
		const { data, error } = await this.client
			.from('ministry_group_members')
			.select('group_id, ministry_groups(*)')
			.eq('ministry_id', ministryId);

		if (error) throw error;

		return (data || [])
			.filter(row => row.ministry_groups)
			.map(row => {
				const group = row.ministry_groups as Database['public']['Tables']['ministry_groups']['Row'];
				return {
					id: group.id,
					code: group.code,
					name: group.name,
					description: group.description || undefined,
					created_at: group.created_at,
					updated_at: group.updated_at,
				};
			});
	}

	// Ministry Group RBAC helpers
	async listAccessibleMinistriesForEmail(email: string): Promise<Ministry[]> {
		const normalizedEmail = email.toLowerCase().trim();
		log.log('🔍 SupabaseAdapter.listAccessibleMinistriesForEmail: Starting lookup for', normalizedEmail);
		
		const { data, error } = await this.client
			.rpc('fn_ministry_ids_email_can_access', { p_email: normalizedEmail });

		if (error) {
			console.error('🔍 SupabaseAdapter: Error calling fn_ministry_ids_email_can_access:', error);
			throw error;
		}

		log.log('🔍 SupabaseAdapter: RPC function returned:', data?.length || 0, 'ministry IDs', data);

		if (!data || data.length === 0) {
			log.log('🔍 SupabaseAdapter: No ministry IDs found, returning empty array');
			return [];
		}

		const ministryIds = data.map(row => row.ministry_id);
		log.log('🔍 SupabaseAdapter: Extracted ministry IDs:', ministryIds);
		
		const { data: ministries, error: ministriesError } = await this.client
			.from('ministries')
			.select('*')
			.in('ministry_id', ministryIds);

		if (ministriesError) {
			console.error('🔍 SupabaseAdapter: Error fetching ministries:', ministriesError);
			throw ministriesError;
		}

		const result = (ministries || []).map(row => supabaseToMinistry(row));
		log.log('🔍 SupabaseAdapter: Final ministries found:', result.length, result.map(m => ({ id: m.ministry_id, name: m.name })));
		return result;
	}

	async listAccessibleMinistriesForAccount(accountId: string): Promise<Ministry[]> {
		const { data, error } = await this.client
			.rpc('fn_ministry_ids_ministry_account_can_access', { p_account_id: accountId });

		if (error) throw error;

		if (!data || data.length === 0) return [];

		const ministryIds = data.map(row => row.ministry_id);
		const { data: ministries, error: ministriesError } = await this.client
			.from('ministries')
			.select('*')
			.in('ministry_id', ministryIds);

		if (ministriesError) throw ministriesError;

		return (ministries || []).map(row => supabaseToMinistry(row));
	}

	// Branding Settings
	async getBrandingSettings(settingId: string): Promise<BrandingSettings | null> {
		const { data, error } = await this.client
			.from('branding_settings')
			.select('*')
			.eq('setting_id', settingId)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToBrandingSettings(data as Database['public']['Tables']['branding_settings']['Row']) : null;
	}

	async createBrandingSettings(
		data: Omit<BrandingSettings, 'setting_id' | 'created_at' | 'updated_at'>
	): Promise<BrandingSettings> {
		const settings = {
			...data,
			setting_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('branding_settings')
			.insert(settings)
			.select()
			.single();

		if (error) throw error;
		if (!result) throw new Error('createBrandingSettings: no result returned from DB');
		return supabaseToBrandingSettings(result as Database['public']['Tables']['branding_settings']['Row']);
	}

	async updateBrandingSettings(
		settingId: string,
		data: Partial<BrandingSettings>
	): Promise<BrandingSettings> {
		const { data: result, error } = await this.client
			.from('branding_settings')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('setting_id', settingId)
			.select()
			.single();

		if (error) throw error;
		if (!result) throw new Error('updateBrandingSettings: no result returned from DB');
		return supabaseToBrandingSettings(result as Database['public']['Tables']['branding_settings']['Row']);
	}

	async listBrandingSettings(): Promise<BrandingSettings[]> {
		log.log('SupabaseAdapter: Loading branding settings...');
		const { data, error } = await this.client
			.from('branding_settings')
			.select('*');

		if (error) {
			// Log with explicit properties - Supabase errors sometimes serialize to {} when logged directly
			console.error('SupabaseAdapter: Error loading branding settings:', {
				message: error.message,
				code: error.code,
				details: error.details,
				hint: error.hint,
			});
			throw error;
		}
		
		log.log('SupabaseAdapter: Loaded branding settings:', data);
		return (data || []).map((d) => supabaseToBrandingSettings(d as Database['public']['Tables']['branding_settings']['Row']));
	}

	async deleteBrandingSettings(settingId: string): Promise<void> {
		const { error } = await this.client
			.from('branding_settings')
			.delete()
			.eq('setting_id', settingId);

		if (error) throw error;
	}

}
