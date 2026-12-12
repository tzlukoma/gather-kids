import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../supabase-types';
import type { HouseholdCreateInput, HouseholdFilters, ChildFilters } from '../types';
import {
	supabaseToHousehold,
	householdToSupabase,
	supabaseToChild,
	childToSupabase,
	supabaseToGuardian,
	supabaseToEmergencyContact,
} from '../type-mappings';
import type {
	Household,
	Guardian,
	EmergencyContact,
	Child,
} from '../../types';
import { devLog } from '../../dev-log';
import { SupabaseAdapterBase } from './base';

const log = devLog('dal');

export class SupabaseHouseholdsAdapter extends SupabaseAdapterBase {
	// Households
	async getHousehold(id: string): Promise<Household | null> {
		const { data, error } = await this.client
			.from('households')
			.select('*')
			.eq('household_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null; // No rows returned
			throw error;
		}
	return data ? supabaseToHousehold(data as Database['public']['Tables']['households']['Row']) : null;
	}

	async createHousehold(data: HouseholdCreateInput): Promise<Household> {
		// Map frontend field names to database column names
		const household: Database['public']['Tables']['households']['Insert'] = {
			household_id: data.household_id || uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
			// Map name field
			name: data.name,
			// Use snake_case for database compatibility
			preferred_scripture_translation: data.preferredScriptureTranslation,
			// Direct field mappings
			address_line1: data.address_line1,
			address_line2: data.address_line2,
			city: data.city,
			state: data.state,
			zip: data.zip,
			email: data.primary_email,
			primary_phone: data.primary_phone,
		};

		const { data: result, error } = await this.client
			.from('households')
			.insert(household)
			.select()
			.single();

		if (error) throw error;
		return supabaseToHousehold(result as Database['public']['Tables']['households']['Row']);
	}

	async updateHousehold(id: string, data: Partial<Household>): Promise<Household> {
		// Map frontend field names to database column names  
	const updateData: Database['public']['Tables']['households']['Update'] = {
			updated_at: new Date().toISOString(),
		};
		
		// Map fields with proper database column names
		if (data.name !== undefined) {
			updateData.name = data.name;
			updateData.household_name = data.name;
		}
		if (data.preferredScriptureTranslation !== undefined) {
			updateData.preferred_scripture_translation = data.preferredScriptureTranslation;
		}
		if (data.address_line1 !== undefined) updateData.address_line1 = data.address_line1;
		if (data.address_line2 !== undefined) updateData.address_line2 = data.address_line2;
		if (data.city !== undefined) updateData.city = data.city;
		if (data.state !== undefined) updateData.state = data.state;
		if (data.zip !== undefined) updateData.zip = data.zip;
		if (data.primary_email !== undefined) updateData.email = data.primary_email;
		if (data.primary_phone !== undefined) updateData.primary_phone = data.primary_phone;

		const { data: result, error } = await this.client
			.from('households')
			.update(updateData)
			.eq('household_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateHousehold: no result returned from DB');
	return supabaseToHousehold(result as Database['public']['Tables']['households']['Row']);
	}

	async listHouseholds(filters?: HouseholdFilters): Promise<Household[]> {
		let query = this.client.from('households').select('*');

		if (filters?.city) {
			query = query.eq('city', filters.city);
		}
		if (filters?.state) {
			query = query.eq('state', filters.state);
		}
		if (filters?.zip) {
			query = query.eq('zip', filters.zip);
		}
		if (filters?.search) {
			query = query.or(
				`address_line1.ilike.%${filters.search}%,city.ilike.%${filters.search}%`
			);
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
	return (data || []).map((r) => supabaseToHousehold(r as Database['public']['Tables']['households']['Row']));
	}

	async deleteHousehold(id: string): Promise<void> {
		const { error } = await this.client
			.from('households')
			.delete()
			.eq('household_id', id);

		if (error) throw error;
	}

	async getHouseholdForUser(authUserId: string): Promise<string | null> {
		log.log('SupabaseAdapter.getHouseholdForUser: Starting query', { authUserId });
		
		try {
			const { data, error } = await this.client
				.from('user_households')
				.select('household_id')
				.eq('auth_user_id', authUserId);

			log.log('SupabaseAdapter.getHouseholdForUser: Query result', { 
				hasError: !!error, 
				errorMessage: error?.message, 
				dataCount: data?.length || 0,
				householdIds: data?.map(d => d.household_id) || []
			});
			
			if (error) {
				console.error('SupabaseAdapter.getHouseholdForUser: Query error', error);
				return null;
			}

			if (!data || data.length === 0) {
				log.log('SupabaseAdapter.getHouseholdForUser: No household found for user');
				return null;
			}

			if (data.length > 1) {
				console.warn('SupabaseAdapter.getHouseholdForUser: Multiple households found for user, using first one', {
					authUserId,
					householdIds: data.map(d => d.household_id)
				});
			}

			return data[0]?.household_id || null;
		} catch (queryError) {
			console.error('SupabaseAdapter.getHouseholdForUser: Query failed', queryError);
			throw queryError;
		}
	}

	// Children
	async getChild(id: string): Promise<Child | null> {
		const { data, error } = await this.client
			.from('children')
			.select('*')
			.eq('child_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToChild(data as Database['public']['Tables']['children']['Row']) : null;
	}

	async createChild(
		data: Omit<Child, 'created_at' | 'updated_at'>
	): Promise<Child> {
		// Map frontend field names to database column names
		const child: Database['public']['Tables']['children']['Insert'] = {
			child_id: data.child_id || uuidv4(), // Use provided child_id or generate new one
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
			// Direct mappings
			household_id: data.household_id,
			first_name: data.first_name,
			last_name: data.last_name,
			is_active: data.is_active,
			allergies: data.allergies,
			// Use canonical dob field (birth_date was dropped in migration)
			dob: data.dob,
			// Use canonical child_mobile field (mobile_phone was dropped in migration)
			child_mobile: data.child_mobile,
			// Map grade and other new fields
			grade: data.grade,
			special_needs: data.special_needs,
			special_needs_notes: data.special_needs_notes,
			medical_notes: data.medical_notes,
			// Legacy field mapping
			notes: data.medical_notes || '',
		};

		const { data: result, error } = await this.client
			.from('children')
			.insert(child)
			.select()
			.single();

		if (error) throw error;
		return supabaseToChild(result as Database['public']['Tables']['children']['Row']);
	}

	async updateChild(id: string, data: Partial<Child>): Promise<Child> {
		// Map frontend field names to database column names
	const updateData: Database['public']['Tables']['children']['Update'] = {
			updated_at: new Date().toISOString(),
		};
		
		// Map fields with proper database column names
		if (data.household_id !== undefined) updateData.household_id = data.household_id;
		if (data.first_name !== undefined) updateData.first_name = data.first_name;
		if (data.last_name !== undefined) updateData.last_name = data.last_name;
		if (data.is_active !== undefined) updateData.is_active = data.is_active;
		if (data.allergies !== undefined) updateData.allergies = data.allergies;
		
		// Use canonical dob field (birth_date was dropped in migration)
		if (data.dob !== undefined) {
			updateData.dob = data.dob;
		}
		
		// Use canonical child_mobile field (mobile_phone was dropped in migration)
		if (data.child_mobile !== undefined) {
			updateData.child_mobile = data.child_mobile;
		}
		
		// Map grade and other new fields
		if (data.grade !== undefined) updateData.grade = data.grade;
		if (data.special_needs !== undefined) updateData.special_needs = data.special_needs;
		if (data.special_needs_notes !== undefined) updateData.special_needs_notes = data.special_needs_notes;
		if (data.medical_notes !== undefined) {
			// A blank note clears the field (#583): stored as null, which reads
			// back as no notes on file, rather than as whitespace.
			const medicalNotes = (data.medical_notes ?? '').trim() ? data.medical_notes : null;
			updateData.medical_notes = medicalNotes;
			updateData.notes = medicalNotes; // Legacy field mapping
		}

		const { data: result, error } = await this.client
			.from('children')
			.update(updateData)
			.eq('child_id', id)
			.select()
			.single();

	if (error) throw error;
	return supabaseToChild(result as Database['public']['Tables']['children']['Row']);
	}

	async listChildren(filters?: ChildFilters): Promise<Child[]> {
		let query = this.client.from('children').select('*');

		if (filters?.householdId) {
			query = query.eq('household_id', filters.householdId);
		}
		if (filters?.isActive !== undefined) {
			query = query.eq('is_active', filters.isActive);
		}
		if (filters?.search) {
			query = query.or(
				`first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%`
			);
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
	return (data || []).map((d) => supabaseToChild(d as Database['public']['Tables']['children']['Row']));
	}

	async deleteChild(id: string): Promise<void> {
		const { error } = await this.client
			.from('children')
			.delete()
			.eq('child_id', id);

		if (error) throw error;
	}

	async reactivateChild(id: string): Promise<void> {
		const { error } = await this.client
			.from('children')
			.update({ is_active: true })
			.eq('child_id', id);

		if (error) throw error;
	}

	// Guardians
	async getGuardian(id: string): Promise<Guardian | null> {
		const { data, error } = await this.client
			.from('guardians')
			.select('*')
			.eq('guardian_id', id)
			.single();

		if (error) {
				if (error.code === 'PGRST116') return null;
				throw error;
			}
			return data ? supabaseToGuardian(data as Database['public']['Tables']['guardians']['Row']) : null;
	}

	async createGuardian(
		data: Omit<Guardian, 'guardian_id' | 'created_at' | 'updated_at'>
	): Promise<Guardian> {
		const guardian = {
			...data,
			guardian_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('guardians')
			.insert(guardian)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createGuardian: no result returned from DB');
	return supabaseToGuardian(result as Database['public']['Tables']['guardians']['Row']);
	}

	async updateGuardian(id: string, data: Partial<Guardian>): Promise<Guardian> {
		const { data: result, error } = await this.client
			.from('guardians')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('guardian_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateGuardian: no result returned from DB');
	return supabaseToGuardian(result as Database['public']['Tables']['guardians']['Row']);
	}

	async listGuardians(householdId: string): Promise<Guardian[]> {
		log.log('SupabaseAdapter.listGuardians: Starting query', { householdId });
		let query = this.client.from('guardians').select('*');

		if (householdId && householdId !== '') {
			query = query.eq('household_id', householdId);
		}

		const { data, error } = await query;
		
		log.log('SupabaseAdapter.listGuardians: Query result', { 
			hasError: !!error, 
			errorMessage: error?.message, 
			dataCount: data?.length || 0
		});
		
		if (error) throw error;
		return (data || []).map((d) => supabaseToGuardian(d as Database['public']['Tables']['guardians']['Row']));
	}

	async listGuardiansByEmail(email: string): Promise<Guardian[]> {
		const normalized = email.trim();
		if (!normalized) return [];

		const { data, error } = await this.client
			.from('guardians')
			.select('*')
			.ilike('email', normalized);

		if (error) throw error;
		return (data || []).map((d) =>
			supabaseToGuardian(d as Database['public']['Tables']['guardians']['Row']),
		);
	}

	async listAllGuardians(): Promise<Guardian[]> {
		try {
			const { data, error } = await this.client
				.from('guardians')
				.select('*');

			if (error) {
				console.error('SupabaseAdapter.listAllGuardians: Query failed', error);
				throw error;
			}
			return (data || []).map((d) => supabaseToGuardian(d as Database['public']['Tables']['guardians']['Row']));
		} catch (error) {
			console.error('SupabaseAdapter.listAllGuardians: Exception caught', error);
			throw error;
		}
	}

	async deleteGuardian(id: string): Promise<void> {
		const { error } = await this.client
			.from('guardians')
			.delete()
			.eq('guardian_id', id);

		if (error) throw error;
	}

	// Emergency Contacts
	async getEmergencyContact(id: string): Promise<EmergencyContact | null> {
	const { data, error } = await this.client
			.from('emergency_contacts')
			.select('*')
			.eq('contact_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToEmergencyContact(data as Database['public']['Tables']['emergency_contacts']['Row']) : null;
	}

	async createEmergencyContact(
		data: Omit<EmergencyContact, 'contact_id' | 'created_at' | 'updated_at'>
	): Promise<EmergencyContact> {
		const contact = {
			contact_id: uuidv4(),
			household_id: data.household_id, // Now expecting UUID type
			first_name: data.first_name,
			last_name: data.last_name,
			mobile_phone: data.mobile_phone,
			relationship: data.relationship,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data: result, error } = await this.client
			.from('emergency_contacts')
			.insert(contact)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createEmergencyContact: no result returned from DB');
	return supabaseToEmergencyContact(result as Database['public']['Tables']['emergency_contacts']['Row']);
	}

	async updateEmergencyContact(
		id: string,
		data: Partial<EmergencyContact>
	): Promise<EmergencyContact> {
		const { data: result, error } = await this.client
			.from('emergency_contacts')
			.update({
				...data,
				updated_at: new Date().toISOString(),
			})
			.eq('contact_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateEmergencyContact: no result returned from DB');
	return supabaseToEmergencyContact(result as Database['public']['Tables']['emergency_contacts']['Row']);
	}

	async listEmergencyContacts(householdId: string): Promise<EmergencyContact[]> {
	const { data, error } = await this.client
			.from('emergency_contacts')
			.select('*')
			.eq('household_id', householdId);

	if (error) throw error;
	return (data || []).map((d) => supabaseToEmergencyContact(d as Database['public']['Tables']['emergency_contacts']['Row']));
	}

	async listAllEmergencyContacts(): Promise<EmergencyContact[]> {
	const { data, error } = await this.client
			.from('emergency_contacts')
			.select('*');

	if (error) throw error;
	return (data || []).map((d) => supabaseToEmergencyContact(d as Database['public']['Tables']['emergency_contacts']['Row']));
	}

	async deleteEmergencyContact(id: string): Promise<void> {
		const { error } = await this.client
			.from('emergency_contacts')
			.delete()
			.eq('contact_id', id);

		if (error) throw error;
	}


	// Household editing methods
	async addGuardian(householdId: string, guardian: Omit<Guardian, 'guardian_id'>): Promise<Guardian> {
		const guardianData = {
			guardian_id: uuidv4(),
			household_id: householdId,
			first_name: guardian.first_name,
			last_name: guardian.last_name,
			mobile_phone: guardian.mobile_phone,
			email: guardian.email,
			relationship: guardian.relationship,
			is_primary: guardian.is_primary,
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const { data, error } = await this.client
			.from('guardians')
			.insert(guardianData)
			.select()
			.single();

		if (error) throw error;
		return supabaseToGuardian(data as Database['public']['Tables']['guardians']['Row']);
	}

	async removeGuardian(guardianId: string): Promise<void> {
		const { error } = await this.client
			.from('guardians')
			.delete()
			.eq('guardian_id', guardianId);

		if (error) throw error;
	}

	async addChild(householdId: string, child: Omit<Child, 'child_id'>, cycleId: string): Promise<Child> {
		const { data, error } = await this.client
			.from('children')
			.insert({
				child_id: uuidv4(), // Generate UUID for child_id
				household_id: householdId,
				first_name: child.first_name,
				last_name: child.last_name,
				dob: child.dob,
				grade: child.grade,
				child_mobile: child.child_mobile,
				allergies: child.allergies,
				medical_notes: child.medical_notes,
				special_needs: child.special_needs,
				special_needs_notes: child.special_needs_notes,
				is_active: true,
			})
			.select()
			.single();

		if (error) throw error;
		return supabaseToChild(data as Database['public']['Tables']['children']['Row']);
	}

	async softDeleteChild(childId: string): Promise<void> {
		const { error } = await this.client
			.from('children')
			.update({ is_active: false })
			.eq('child_id', childId);

		if (error) throw error;
	}

	// Enrollment editing methods (current cycle only)
	async addEnrollment(childId: string, ministryId: string, cycleId: string, customFields?: any): Promise<void> {
		const { error } = await this.client
			.from('ministry_enrollments')
			.insert({
				enrollment_id: uuidv4(),
				child_id: childId,
				ministry_id: ministryId,
				cycle_id: cycleId,
				custom_fields: customFields,
			});

		if (error) throw error;
	}

	async removeEnrollment(childId: string, ministryId: string, cycleId: string): Promise<void> {
		const { error } = await this.client
			.from('ministry_enrollments')
			.delete()
			.eq('child_id', childId)
			.eq('ministry_id', ministryId)
			.eq('cycle_id', cycleId);

		if (error) throw error;
	}

	async updateEnrollmentFields(childId: string, ministryId: string, cycleId: string, customFields: any): Promise<void> {
		const { error } = await this.client
			.from('ministry_enrollments')
			.update({ custom_fields: customFields })
			.eq('child_id', childId)
			.eq('ministry_id', ministryId)
			.eq('cycle_id', cycleId);

		if (error) throw error;
	}

	// Audit logging
	async logAudit(log: Omit<import('../../types').AuditLogEntry, 'id' | 'created_at'>): Promise<void> {
		const { error } = await this.client
			.from('audit_log')
			.insert({
				household_id: log.household_id,
				user_id: log.user_id,
				action: log.action,
				entity_type: log.entity_type,
				entity_id: log.entity_id,
				changes: log.changes,
			});

		if (error) throw error;
	}
}
