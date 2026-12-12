import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../supabase-types';
import type { AttendanceFilters, IncidentFilters } from '../types';
import {
	supabaseToAttendance,
	supabaseToIncident,
	supabaseToEvent,
	supabaseToUser,
	serializeIfObject,
} from '../type-mappings';
import type {
	Attendance,
	Incident,
	Event,
	User,
} from '../../types';
import { SupabaseAdapterBase } from './base';

export class SupabaseAttendanceEventsAdapter extends SupabaseAdapterBase {
	// Attendance
	async getAttendance(id: string): Promise<Attendance | null> {
	const { data, error } = await this.client
			.from('attendance')
			.select('*')
			.eq('attendance_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToAttendance(data as Database['public']['Tables']['attendance']['Row']) : null;
	}

	async createAttendance(
		data: Omit<Attendance, 'attendance_id'>
	): Promise<Attendance> {
		const attendance = {
			...data,
			attendance_id: uuidv4(),
			// Only add created_at, not updated_at since attendance table doesn't have updated_at
		};

		const { data: result, error } = await this.client
			.from('attendance')
			.insert(attendance)
			.select()
			.single();

		if (error) throw error;
		if (!result) throw new Error('createAttendance: no result returned from DB');
		return supabaseToAttendance(result as Database['public']['Tables']['attendance']['Row']);
	}

	async updateAttendance(id: string, data: Partial<Attendance>): Promise<Attendance> {
		const { data: result, error } = await this.client
			.from('attendance')
			.update(data) // Remove updated_at since attendance table doesn't have this column
			.eq('attendance_id', id)
			.select()
			.single();

		if (error) throw error;
		return supabaseToAttendance(result as Database['public']['Tables']['attendance']['Row']);
	}

	async listAttendance(filters?: AttendanceFilters): Promise<Attendance[]> {
		let query = this.client.from('attendance').select('*');

		if (filters?.childId) {
			query = query.eq('child_id', filters.childId);
		}
		if (filters?.eventId) {
			query = query.eq('event_id', filters.eventId);
		}
		if (filters?.date) {
			query = query.eq('date', filters.date);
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
	return (data || []).map((d) => supabaseToAttendance(d as Database['public']['Tables']['attendance']['Row']));
	}

	async deleteAttendance(id: string): Promise<void> {
		const { error } = await this.client
			.from('attendance')
			.delete()
			.eq('attendance_id', id);

		if (error) throw error;
	}

	async transferAttendance(attendanceId: string, toEventId: string): Promise<string> {
		// One database call, so the source row closing and the destination row
		// opening cannot be split by a failure in between (#561). The caller
		// is identified from the session inside `transfer_attendance`.
		const { data, error } = await this.client.rpc('transfer_attendance', {
			p_attendance_id: attendanceId,
			p_to_event_id: toEventId,
		});
		if (error) throw error;
		if (typeof data !== 'string' || !data) {
			throw new Error('transferAttendance: no destination returned from DB');
		}
		return data;
	}

	// Incidents
	async getIncident(id: string): Promise<Incident | null> {
	const { data, error } = await this.client
			.from('incidents')
			.select('*')
			.eq('incident_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
		return data ? supabaseToIncident(data as Database['public']['Tables']['incidents']['Row']) : null;
	}

	async createIncident(
		data: Omit<Incident, 'incident_id' | 'created_at' | 'updated_at'>
	): Promise<Incident> {
		const incident: Database['public']['Tables']['incidents']['Insert'] = {
			incident_id: uuidv4(),
			created_at: new Date().toISOString(),
			child_id: data.child_id,
			child_name: data.child_name,
			event_id: data.event_id,
			description: data.description,
			severity: data.severity,
			leader_id: data.leader_id,
			timestamp: data.timestamp,
			admin_acknowledged_at: data.admin_acknowledged_at,
		};

		const { data: result, error } = await this.client
			.from('incidents')
			.insert(incident)
			.select()
			.single();

		if (error) throw error;
	return supabaseToIncident(result as Database['public']['Tables']['incidents']['Row']);
	}

	async updateIncident(id: string, data: Partial<Incident>): Promise<Incident> {
		const updateData: Database['public']['Tables']['incidents']['Update'] = {};
		if (data.child_id !== undefined) updateData.child_id = data.child_id;
		if (data.child_name !== undefined) updateData.child_name = data.child_name;
		if (data.event_id !== undefined) updateData.event_id = data.event_id;
		if (data.description !== undefined) updateData.description = data.description;
		if (data.severity !== undefined) updateData.severity = data.severity;
		if (data.leader_id !== undefined) updateData.leader_id = data.leader_id;
		if (data.timestamp !== undefined) updateData.timestamp = data.timestamp;
		if (data.admin_acknowledged_at !== undefined) {
			updateData.admin_acknowledged_at = data.admin_acknowledged_at;
		}

		const { data: result, error } = await this.client
			.from('incidents')
			.update(updateData)
			.eq('incident_id', id)
			.select()
			.single();

		if (error) throw error;
	return supabaseToIncident(result as Database['public']['Tables']['incidents']['Row']);
	}

	async listIncidents(filters?: IncidentFilters): Promise<Incident[]> {
		let query = this.client.from('incidents').select('*');

		if (filters?.childId) {
			query = query.eq('child_id', filters.childId);
		}
		if (filters?.resolved !== undefined) {
			if (filters.resolved) {
				query = query.not('admin_acknowledged_at', 'is', null);
			} else {
				query = query.is('admin_acknowledged_at', null);
			}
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
		return (data || []).map((d) => supabaseToIncident(d as Database['public']['Tables']['incidents']['Row']));
	}

	async deleteIncident(id: string): Promise<void> {
		const { error } = await this.client
			.from('incidents')
			.delete()
			.eq('incident_id', id);

		if (error) throw error;
	}

	// Events
	async getEvent(id: string): Promise<Event | null> {
		const { data, error } = await this.client
			.from('events')
			.select('*')
			.eq('event_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToEvent(data as Database['public']['Tables']['events']['Row']) : null;
	}

	async createEvent(
		data: Omit<Event, 'event_id' | 'created_at' | 'updated_at'>
	): Promise<Event> {
		const event = {
			...data,
			event_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
		};

		const insertEventPayload: Database['public']['Tables']['events']['Insert'] = {
			...event,
			timeslots: event.timeslots ? (serializeIfObject(event.timeslots) as Database['public']['Tables']['events']['Insert']['timeslots']) : event.timeslots,
		};

		const { data: result, error } = await this.client
			.from('events')
			.insert(insertEventPayload)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createEvent: no result returned from DB');
	return supabaseToEvent(result as Database['public']['Tables']['events']['Row']);
	}

	async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
		const updateEventPayload = {
			...(data as Database['public']['Tables']['events']['Update']),
			updated_at: new Date().toISOString(),
			timeslots: ((data as unknown) as Record<string, unknown>)?.['timeslots'] ? (serializeIfObject(((data as unknown) as Record<string, unknown>)['timeslots']) as Database['public']['Tables']['events']['Update']['timeslots']) : ((data as unknown) as Record<string, unknown>)['timeslots'],
	} as Database['public']['Tables']['events']['Update'];

		const { data: result, error } = await this.client
			.from('events')
			.update(updateEventPayload)
			.eq('event_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateEvent: no result returned from DB');
	return supabaseToEvent(result as Database['public']['Tables']['events']['Row']);
	}

	async listEvents(): Promise<Event[]> {
		const { data, error } = await this.client
			.from('events')
			.select('*');

		if (error) throw error;
		return (data || []).map((d) => supabaseToEvent(d as Database['public']['Tables']['events']['Row']));
	}

	async deleteEvent(id: string): Promise<void> {
		const { error } = await this.client
			.from('events')
			.delete()
			.eq('event_id', id);

		if (error) throw error;
	}

	// Check-in event management (#565). Only the columns the table has: the
	// older createEvent/updateEvent above also send `updated_at`, which
	// `events` does not have.
	async createCheckInEvent(input: { event_id: string; name: string }): Promise<Event> {
		const { data, error } = await this.client
			.from('events')
			.insert({
				event_id: input.event_id,
				name: input.name,
				created_at: new Date().toISOString(),
			})
			.select()
			.single();
		if (error) throw error;
		return supabaseToEvent(data as Database['public']['Tables']['events']['Row']);
	}

	async updateCheckInEvent(
		id: string,
		patch: { name?: string; archived_at?: string | null }
	): Promise<Event> {
		const { data, error } = await this.client
			.from('events')
			.update(patch)
			.eq('event_id', id)
			.select()
			.single();
		if (error) throw error;
		return supabaseToEvent(data as Database['public']['Tables']['events']['Row']);
	}

	async getEventAttendanceSummary(): Promise<
		Array<{ event_id: string; attendance_count: number; on_site_count: number }>
	> {
		const { data, error } = await this.client.rpc('event_attendance_summary');
		if (error) throw error;
		return (data ?? []).map((row) => ({
			event_id: row.event_id,
			attendance_count: Number(row.attendance_count) || 0,
			on_site_count: Number(row.on_site_count) || 0,
		}));
	}

	// Users
	async getUser(id: string): Promise<User | null> {
		const { data, error } = await this.client
			.from('users')
			.select('*')
			.eq('user_id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null;
			throw error;
		}
	return data ? supabaseToUser(data as Database['public']['Tables']['users']['Row']) : null;
	}

	async createUser(
		data: Omit<User, 'user_id' | 'created_at' | 'updated_at'>
	): Promise<User> {
		const user: Database['public']['Tables']['users']['Insert'] = {
			user_id: uuidv4(),
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
			name: data.name,
			email: data.email,
			role: data.role,
			is_active: data.is_active,
			background_check_status: data.background_check_status,
		};

		const { data: result, error } = await this.client
			.from('users')
			.insert(user)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('createUser: no result returned from DB');
	return supabaseToUser(result as Database['public']['Tables']['users']['Row']);
	}

	async updateUser(id: string, data: Partial<User>): Promise<User> {
		const updateData: Database['public']['Tables']['users']['Update'] = {
			updated_at: new Date().toISOString(),
		};
		if (data.name !== undefined) updateData.name = data.name;
		if (data.email !== undefined) updateData.email = data.email;
		if (data.role !== undefined) updateData.role = data.role;
		if (data.is_active !== undefined) updateData.is_active = data.is_active;
		if (data.background_check_status !== undefined) {
			updateData.background_check_status = data.background_check_status;
		}

		const { data: result, error } = await this.client
			.from('users')
			.update(updateData)
			.eq('user_id', id)
			.select()
			.single();

	if (error) throw error;
	if (!result) throw new Error('updateUser: no result returned from DB');
	return supabaseToUser(result as Database['public']['Tables']['users']['Row']);
	}

	async listUsers(): Promise<User[]> {
		const { data, error } = await this.client
			.from('users')
			.select('*');

		if (error) throw error;
	return (data || []).map((d) => supabaseToUser(d as Database['public']['Tables']['users']['Row']));
	}

	async deleteUser(id: string): Promise<void> {
		const { error } = await this.client
			.from('users')
			.delete()
			.eq('user_id', id);

		if (error) throw error;
	}

}
