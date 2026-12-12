import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
	DatabaseAdapter,
	HouseholdCreateInput,
	HouseholdFilters,
	ChildFilters,
	RegistrationFilters,
	AttendanceFilters,
	IncidentFilters,
} from './types';
import type { Database } from './supabase-types';
import type {
	Household,
	Guardian,
	EmergencyContact,
	Child,
	RegistrationCycle,
	Registration,
	Ministry,
	MinistryEnrollment,
	Attendance,
	Incident,
	Event,
	User,
	LeaderProfile,
	MinistryLeaderMembership,
	MinistryAccount,
	MinistryGroup,
	MinistryGroupMember,
	BrandingSettings,
	BibleBeeYear,
	BibleBeeCycle,
	Division,
	EssayPrompt,
	Enrollment,
	EnrollmentOverride,
	GradeRule,
	Scripture,
	StudentScripture,
	StudentEssay,
} from '../types';
import { devLog } from '../dev-log';
import { SupabaseHouseholdsAdapter } from './adapters/households';
import { SupabaseRegistrationsMinistriesAdapter } from './adapters/registrations-ministries';
import { SupabaseAttendanceEventsAdapter } from './adapters/attendance-events';
import { SupabaseLeadersBrandingAdapter } from './adapters/leaders-branding';
import { SupabaseBibleBeeContentAdapter } from './adapters/bible-bee-content';
import { SupabaseBibleBeeStudentsAdapter } from './adapters/bible-bee-students';

const log = devLog('dal');

export class SupabaseAdapter implements DatabaseAdapter {
	// Use strict Database typing for the Supabase client. If the generated
	// `Database` type is incomplete, typecheck will reveal the mismatches to fix.
	public client: SupabaseClient<Database>;

	private readonly households: SupabaseHouseholdsAdapter;
	private readonly registrations: SupabaseRegistrationsMinistriesAdapter;
	private readonly attendance: SupabaseAttendanceEventsAdapter;
	private readonly leaders: SupabaseLeadersBrandingAdapter;
	private readonly bibleBeeContent: SupabaseBibleBeeContentAdapter;
	private readonly bibleBeeStudents: SupabaseBibleBeeStudentsAdapter;

	constructor(supabaseUrl: string, supabaseAnonKey: string, customClient?: SupabaseClient<Database>) {
		log.log('SupabaseAdapter constructor', {
			url: supabaseUrl,
			hasAnonKey: !!supabaseAnonKey,
			usingCustomClient: !!customClient,
		});

		try {
			this.client = customClient || (createClient(supabaseUrl, supabaseAnonKey) as SupabaseClient<Database>);
			log.log('SupabaseAdapter created successfully');

			// Test connection
			this.client.auth.getSession().then(response => {
				log.log('SupabaseAdapter initial auth check', {
					success: !response.error,
					error: response.error ? response.error.message : null,
				});
			}).catch(error => {
				console.error('SupabaseAdapter initial auth check failed', error);
			});
		} catch (error) {
			console.error('Error creating SupabaseAdapter', error);
			throw error;
		}

		const getClient = () => this.client;
		this.households = new SupabaseHouseholdsAdapter(getClient);
		this.registrations = new SupabaseRegistrationsMinistriesAdapter(getClient);
		this.attendance = new SupabaseAttendanceEventsAdapter(getClient);
		this.leaders = new SupabaseLeadersBrandingAdapter(getClient);
		this.bibleBeeContent = new SupabaseBibleBeeContentAdapter(getClient);
		this.bibleBeeStudents = new SupabaseBibleBeeStudentsAdapter(getClient, {
			getBibleBeeCycle: (id) => this.bibleBeeContent.getBibleBeeCycle(id),
			listDivisions: (yearId) => this.bibleBeeContent.listDivisions(yearId),
			listChildren: (filters) => this.households.listChildren(filters),
			listMinistries: (isActive) => this.registrations.listMinistries(isActive),
			listMinistryEnrollments: (childId, ministryId, cycleId) =>
				this.registrations.listMinistryEnrollments(childId, ministryId, cycleId),
			listRegistrationCycles: (isActive) => this.registrations.listRegistrationCycles(isActive),
		});
	}

	// --- SupabaseHouseholdsAdapter (33 methods) ---
	async getHousehold(id: string): Promise<Household | null> {
		return this.households.getHousehold(id);
	}
	async createHousehold(data: HouseholdCreateInput): Promise<Household> {
		return this.households.createHousehold(data);
	}
	async updateHousehold(id: string, data: Partial<Household>): Promise<Household> {
		return this.households.updateHousehold(id, data);
	}
	async listHouseholds(filters?: HouseholdFilters): Promise<Household[]> {
		return this.households.listHouseholds(filters);
	}
	async deleteHousehold(id: string): Promise<void> {
		return this.households.deleteHousehold(id);
	}
	async getHouseholdForUser(authUserId: string): Promise<string | null> {
		return this.households.getHouseholdForUser(authUserId);
	}
	async getChild(id: string): Promise<Child | null> {
		return this.households.getChild(id);
	}
	async createChild(data: Omit<Child, 'created_at' | 'updated_at'>): Promise<Child> {
		return this.households.createChild(data);
	}
	async updateChild(id: string, data: Partial<Child>): Promise<Child> {
		return this.households.updateChild(id, data);
	}
	async listChildren(filters?: ChildFilters): Promise<Child[]> {
		return this.households.listChildren(filters);
	}
	async deleteChild(id: string): Promise<void> {
		return this.households.deleteChild(id);
	}
	async reactivateChild(id: string): Promise<void> {
		return this.households.reactivateChild(id);
	}
	async getGuardian(id: string): Promise<Guardian | null> {
		return this.households.getGuardian(id);
	}
	async createGuardian(data: Omit<Guardian, 'guardian_id' | 'created_at' | 'updated_at'>): Promise<Guardian> {
		return this.households.createGuardian(data);
	}
	async updateGuardian(id: string, data: Partial<Guardian>): Promise<Guardian> {
		return this.households.updateGuardian(id, data);
	}
	async listGuardians(householdId: string): Promise<Guardian[]> {
		return this.households.listGuardians(householdId);
	}
	async listGuardiansByEmail(email: string): Promise<Guardian[]> {
		return this.households.listGuardiansByEmail(email);
	}
	async listAllGuardians(): Promise<Guardian[]> {
		return this.households.listAllGuardians();
	}
	async deleteGuardian(id: string): Promise<void> {
		return this.households.deleteGuardian(id);
	}
	async getEmergencyContact(id: string): Promise<EmergencyContact | null> {
		return this.households.getEmergencyContact(id);
	}
	async createEmergencyContact(data: Omit<EmergencyContact, 'contact_id' | 'created_at' | 'updated_at'>): Promise<EmergencyContact> {
		return this.households.createEmergencyContact(data);
	}
	async updateEmergencyContact(id: string, data: Partial<EmergencyContact>): Promise<EmergencyContact> {
		return this.households.updateEmergencyContact(id, data);
	}
	async listEmergencyContacts(householdId: string): Promise<EmergencyContact[]> {
		return this.households.listEmergencyContacts(householdId);
	}
	async listAllEmergencyContacts(): Promise<EmergencyContact[]> {
		return this.households.listAllEmergencyContacts();
	}
	async deleteEmergencyContact(id: string): Promise<void> {
		return this.households.deleteEmergencyContact(id);
	}
	async addGuardian(householdId: string, guardian: Omit<Guardian, 'guardian_id'>): Promise<Guardian> {
		return this.households.addGuardian(householdId, guardian);
	}
	async removeGuardian(guardianId: string): Promise<void> {
		return this.households.removeGuardian(guardianId);
	}
	async addChild(householdId: string, child: Omit<Child, 'child_id'>, cycleId: string): Promise<Child> {
		return this.households.addChild(householdId, child, cycleId);
	}
	async softDeleteChild(childId: string): Promise<void> {
		return this.households.softDeleteChild(childId);
	}
	async addEnrollment(childId: string, ministryId: string, cycleId: string, customFields?: any): Promise<void> {
		return this.households.addEnrollment(childId, ministryId, cycleId, customFields);
	}
	async removeEnrollment(childId: string, ministryId: string, cycleId: string): Promise<void> {
		return this.households.removeEnrollment(childId, ministryId, cycleId);
	}
	async updateEnrollmentFields(childId: string, ministryId: string, cycleId: string, customFields: any): Promise<void> {
		return this.households.updateEnrollmentFields(childId, ministryId, cycleId, customFields);
	}
	async logAudit(log: Omit<import('../types').AuditLogEntry, 'id' | 'created_at'>): Promise<void> {
		return this.households.logAudit(log);
	}

	// --- SupabaseRegistrationsMinistriesAdapter (20 methods) ---
	async getRegistrationCycle(id: string): Promise<RegistrationCycle | null> {
		return this.registrations.getRegistrationCycle(id);
	}
	async createRegistrationCycle(data: Omit<RegistrationCycle, 'cycle_id' | 'created_at' | 'updated_at'>): Promise<RegistrationCycle> {
		return this.registrations.createRegistrationCycle(data);
	}
	async updateRegistrationCycle(id: string, data: Partial<RegistrationCycle>): Promise<RegistrationCycle> {
		return this.registrations.updateRegistrationCycle(id, data);
	}
	async listRegistrationCycles(isActive?: boolean): Promise<RegistrationCycle[]> {
		return this.registrations.listRegistrationCycles(isActive);
	}
	async deleteRegistrationCycle(id: string): Promise<void> {
		return this.registrations.deleteRegistrationCycle(id);
	}
	async getRegistration(id: string): Promise<Registration | null> {
		return this.registrations.getRegistration(id);
	}
	async createRegistration(data: Omit<Registration, 'registration_id' | 'created_at' | 'updated_at'>): Promise<Registration> {
		return this.registrations.createRegistration(data);
	}
	async updateRegistration(id: string, data: Partial<Registration>): Promise<Registration> {
		return this.registrations.updateRegistration(id, data);
	}
	async listRegistrations(filters?: RegistrationFilters): Promise<Registration[]> {
		return this.registrations.listRegistrations(filters);
	}
	async deleteRegistration(id: string): Promise<void> {
		return this.registrations.deleteRegistration(id);
	}
	async getMinistry(id: string): Promise<Ministry | null> {
		return this.registrations.getMinistry(id);
	}
	async createMinistry(data: Omit<Ministry, 'ministry_id' | 'created_at' | 'updated_at'>): Promise<Ministry> {
		return this.registrations.createMinistry(data);
	}
	async updateMinistry(id: string, data: Partial<Ministry>): Promise<Ministry> {
		return this.registrations.updateMinistry(id, data);
	}
	async listMinistries(isActive?: boolean): Promise<Ministry[]> {
		return this.registrations.listMinistries(isActive);
	}
	async deleteMinistry(id: string): Promise<void> {
		return this.registrations.deleteMinistry(id);
	}
	async getMinistryEnrollment(id: string): Promise<MinistryEnrollment | null> {
		return this.registrations.getMinistryEnrollment(id);
	}
	async createMinistryEnrollment(data: Omit<MinistryEnrollment, 'enrollment_id' | 'created_at' | 'updated_at'>): Promise<MinistryEnrollment> {
		return this.registrations.createMinistryEnrollment(data);
	}
	async updateMinistryEnrollment(id: string, data: Partial<MinistryEnrollment>): Promise<MinistryEnrollment> {
		return this.registrations.updateMinistryEnrollment(id, data);
	}
	async listMinistryEnrollments(childId?: string, ministryId?: string, cycleId?: string): Promise<MinistryEnrollment[]> {
		return this.registrations.listMinistryEnrollments(childId, ministryId, cycleId);
	}
	async deleteMinistryEnrollment(id: string): Promise<void> {
		return this.registrations.deleteMinistryEnrollment(id);
	}

	// --- SupabaseAttendanceEventsAdapter (24 methods) ---
	async getAttendance(id: string): Promise<Attendance | null> {
		return this.attendance.getAttendance(id);
	}
	async createAttendance(data: Omit<Attendance, 'attendance_id'>): Promise<Attendance> {
		return this.attendance.createAttendance(data);
	}
	async updateAttendance(id: string, data: Partial<Attendance>): Promise<Attendance> {
		return this.attendance.updateAttendance(id, data);
	}
	async listAttendance(filters?: AttendanceFilters): Promise<Attendance[]> {
		return this.attendance.listAttendance(filters);
	}
	async deleteAttendance(id: string): Promise<void> {
		return this.attendance.deleteAttendance(id);
	}
	async transferAttendance(attendanceId: string, toEventId: string): Promise<string> {
		return this.attendance.transferAttendance(attendanceId, toEventId);
	}
	async getIncident(id: string): Promise<Incident | null> {
		return this.attendance.getIncident(id);
	}
	async createIncident(data: Omit<Incident, 'incident_id' | 'created_at' | 'updated_at'>): Promise<Incident> {
		return this.attendance.createIncident(data);
	}
	async updateIncident(id: string, data: Partial<Incident>): Promise<Incident> {
		return this.attendance.updateIncident(id, data);
	}
	async listIncidents(filters?: IncidentFilters): Promise<Incident[]> {
		return this.attendance.listIncidents(filters);
	}
	async deleteIncident(id: string): Promise<void> {
		return this.attendance.deleteIncident(id);
	}
	async getEvent(id: string): Promise<Event | null> {
		return this.attendance.getEvent(id);
	}
	async createEvent(data: Omit<Event, 'event_id' | 'created_at' | 'updated_at'>): Promise<Event> {
		return this.attendance.createEvent(data);
	}
	async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
		return this.attendance.updateEvent(id, data);
	}
	async listEvents(): Promise<Event[]> {
		return this.attendance.listEvents();
	}
	async deleteEvent(id: string): Promise<void> {
		return this.attendance.deleteEvent(id);
	}
	async createCheckInEvent(input: { event_id: string; name: string }): Promise<Event> {
		return this.attendance.createCheckInEvent(input);
	}
	async updateCheckInEvent(id: string, patch: { name?: string; archived_at?: string | null }): Promise<Event> {
		return this.attendance.updateCheckInEvent(id, patch);
	}
	async getEventAttendanceSummary(): Promise<
		Array<{ event_id: string; attendance_count: number; on_site_count: number }>
	> {
		return this.attendance.getEventAttendanceSummary();
	}
	async getUser(id: string): Promise<User | null> {
		return this.attendance.getUser(id);
	}
	async createUser(data: Omit<User, 'user_id' | 'created_at' | 'updated_at'>): Promise<User> {
		return this.attendance.createUser(data);
	}
	async updateUser(id: string, data: Partial<User>): Promise<User> {
		return this.attendance.updateUser(id, data);
	}
	async listUsers(): Promise<User[]> {
		return this.attendance.listUsers();
	}
	async deleteUser(id: string): Promise<void> {
		return this.attendance.deleteUser(id);
	}

	// --- SupabaseLeadersBrandingAdapter (32 methods) ---
	async getLeaderProfile(id: string): Promise<LeaderProfile | null> {
		return this.leaders.getLeaderProfile(id);
	}
	async createLeaderProfile(data: Omit<LeaderProfile, 'leader_id' | 'created_at' | 'updated_at'>): Promise<LeaderProfile> {
		return this.leaders.createLeaderProfile(data);
	}
	async updateLeaderProfile(id: string, data: Partial<LeaderProfile>): Promise<LeaderProfile> {
		return this.leaders.updateLeaderProfile(id, data);
	}
	async listLeaderProfiles(isActive?: boolean): Promise<LeaderProfile[]> {
		return this.leaders.listLeaderProfiles(isActive);
	}
	async deleteLeaderProfile(id: string): Promise<void> {
		return this.leaders.deleteLeaderProfile(id);
	}
	async getMinistryLeaderMembership(id: string): Promise<MinistryLeaderMembership | null> {
		return this.leaders.getMinistryLeaderMembership(id);
	}
	async createMinistryLeaderMembership(data: Omit<MinistryLeaderMembership, 'membership_id' | 'created_at' | 'updated_at'>): Promise<MinistryLeaderMembership> {
		return this.leaders.createMinistryLeaderMembership(data);
	}
	async updateMinistryLeaderMembership(id: string, data: Partial<MinistryLeaderMembership>): Promise<MinistryLeaderMembership> {
		return this.leaders.updateMinistryLeaderMembership(id, data);
	}
	async listMinistryLeaderMemberships(ministryId?: string, leaderId?: string): Promise<MinistryLeaderMembership[]> {
		return this.leaders.listMinistryLeaderMemberships(ministryId, leaderId);
	}
	async deleteMinistryLeaderMembership(id: string): Promise<void> {
		return this.leaders.deleteMinistryLeaderMembership(id);
	}
	async getMinistryAccount(id: string): Promise<MinistryAccount | null> {
		return this.leaders.getMinistryAccount(id);
	}
	async createMinistryAccount(data: Omit<MinistryAccount, 'created_at' | 'updated_at'>): Promise<MinistryAccount> {
		return this.leaders.createMinistryAccount(data);
	}
	async updateMinistryAccount(id: string, data: Partial<MinistryAccount>): Promise<MinistryAccount> {
		return this.leaders.updateMinistryAccount(id, data);
	}
	async listMinistryAccounts(): Promise<MinistryAccount[]> {
		return this.leaders.listMinistryAccounts();
	}
	async deleteMinistryAccount(id: string): Promise<void> {
		return this.leaders.deleteMinistryAccount(id);
	}
	async getMinistryGroup(id: string): Promise<MinistryGroup | null> {
		return this.leaders.getMinistryGroup(id);
	}
	async getMinistryGroupByCode(code: string): Promise<MinistryGroup | null> {
		return this.leaders.getMinistryGroupByCode(code);
	}
	async createMinistryGroup(data: Omit<MinistryGroup, 'id' | 'created_at' | 'updated_at'>): Promise<MinistryGroup> {
		return this.leaders.createMinistryGroup(data);
	}
	async updateMinistryGroup(id: string, data: Partial<MinistryGroup>): Promise<MinistryGroup> {
		return this.leaders.updateMinistryGroup(id, data);
	}
	async listMinistryGroups(): Promise<MinistryGroup[]> {
		return this.leaders.listMinistryGroups();
	}
	async deleteMinistryGroup(id: string): Promise<void> {
		return this.leaders.deleteMinistryGroup(id);
	}
	async addMinistryToGroup(groupId: string, ministryId: string): Promise<MinistryGroupMember> {
		return this.leaders.addMinistryToGroup(groupId, ministryId);
	}
	async removeMinistryFromGroup(groupId: string, ministryId: string): Promise<void> {
		return this.leaders.removeMinistryFromGroup(groupId, ministryId);
	}
	async listMinistriesByGroup(groupId: string): Promise<Ministry[]> {
		return this.leaders.listMinistriesByGroup(groupId);
	}
	async listGroupsByMinistry(ministryId: string): Promise<MinistryGroup[]> {
		return this.leaders.listGroupsByMinistry(ministryId);
	}
	async listAccessibleMinistriesForEmail(email: string): Promise<Ministry[]> {
		return this.leaders.listAccessibleMinistriesForEmail(email);
	}
	async listAccessibleMinistriesForAccount(accountId: string): Promise<Ministry[]> {
		return this.leaders.listAccessibleMinistriesForAccount(accountId);
	}
	async getBrandingSettings(settingId: string): Promise<BrandingSettings | null> {
		return this.leaders.getBrandingSettings(settingId);
	}
	async createBrandingSettings(data: Omit<BrandingSettings, 'setting_id' | 'created_at' | 'updated_at'>): Promise<BrandingSettings> {
		return this.leaders.createBrandingSettings(data);
	}
	async updateBrandingSettings(settingId: string, data: Partial<BrandingSettings>): Promise<BrandingSettings> {
		return this.leaders.updateBrandingSettings(settingId, data);
	}
	async listBrandingSettings(): Promise<BrandingSettings[]> {
		return this.leaders.listBrandingSettings();
	}
	async deleteBrandingSettings(settingId: string): Promise<void> {
		return this.leaders.deleteBrandingSettings(settingId);
	}

	// --- SupabaseBibleBeeContentAdapter (27 methods) ---
	async getBibleBeeYear(id: string): Promise<BibleBeeYear | null> {
		return this.bibleBeeContent.getBibleBeeYear(id);
	}
	async createBibleBeeYear(data: Omit<BibleBeeYear, 'created_at' | 'updated_at'>): Promise<BibleBeeYear> {
		return this.bibleBeeContent.createBibleBeeYear(data);
	}
	async updateBibleBeeYear(id: string, data: Partial<BibleBeeYear>): Promise<BibleBeeYear> {
		return this.bibleBeeContent.updateBibleBeeYear(id, data);
	}
	async listBibleBeeYears(): Promise<BibleBeeYear[]> {
		return this.bibleBeeContent.listBibleBeeYears();
	}
	async deleteBibleBeeYear(id: string): Promise<void> {
		return this.bibleBeeContent.deleteBibleBeeYear(id);
	}
	async getBibleBeeCycle(id: string): Promise<BibleBeeCycle | null> {
		return this.bibleBeeContent.getBibleBeeCycle(id);
	}
	async createBibleBeeCycle(data: Omit<BibleBeeCycle, 'id' | 'created_at' | 'updated_at'>): Promise<BibleBeeCycle> {
		return this.bibleBeeContent.createBibleBeeCycle(data);
	}
	async updateBibleBeeCycle(id: string, data: Partial<BibleBeeCycle>): Promise<BibleBeeCycle> {
		return this.bibleBeeContent.updateBibleBeeCycle(id, data);
	}
	async listBibleBeeCycles(isActive?: boolean): Promise<BibleBeeCycle[]> {
		return this.bibleBeeContent.listBibleBeeCycles(isActive);
	}
	async deleteBibleBeeCycle(id: string): Promise<void> {
		return this.bibleBeeContent.deleteBibleBeeCycle(id);
	}
	async getDivision(id: string): Promise<Division | null> {
		return this.bibleBeeContent.getDivision(id);
	}
	async createDivision(data: Omit<Division, 'created_at' | 'updated_at'>): Promise<Division> {
		return this.bibleBeeContent.createDivision(data);
	}
	async updateDivision(id: string, data: Partial<Division>): Promise<Division> {
		return this.bibleBeeContent.updateDivision(id, data);
	}
	async listDivisions(bibleBeeYearId?: string): Promise<Division[]> {
		return this.bibleBeeContent.listDivisions(bibleBeeYearId);
	}
	async deleteDivision(id: string): Promise<void> {
		return this.bibleBeeContent.deleteDivision(id);
	}
	async getScripture(id: string): Promise<Scripture | null> {
		return this.bibleBeeContent.getScripture(id);
	}
	async upsertScripture(data: Omit<Scripture, 'created_at' | 'updated_at'> & { id?: string }): Promise<Scripture> {
		return this.bibleBeeContent.upsertScripture(data);
	}
	async deleteScripture(id: string): Promise<void> {
		return this.bibleBeeContent.deleteScripture(id);
	}
	async commitEnhancedCsvRowsToYear(rows: any[], yearId: string): Promise<any> {
		return this.bibleBeeContent.commitEnhancedCsvRowsToYear(rows, yearId);
	}
	async listScriptures(filters?: { yearId?: string; cycleId?: string }): Promise<Scripture[]> {
		return this.bibleBeeContent.listScriptures(filters);
	}
	async uploadJsonTexts(yearId: string, data: any, mode: 'merge' | 'overwrite' = 'merge', dryRun: boolean = false): Promise<any> {
		return this.bibleBeeContent.uploadJsonTexts(yearId, data, mode, dryRun);
	}
	async getEssayPrompt(id: string): Promise<EssayPrompt | null> {
		return this.bibleBeeContent.getEssayPrompt(id);
	}
	async getEssayPromptsForYearAndDivision(yearId: string, divisionName: string): Promise<EssayPrompt[]> {
		return this.bibleBeeContent.getEssayPromptsForYearAndDivision(yearId, divisionName);
	}
	async createEssayPrompt(data: Omit<EssayPrompt, 'created_at' | 'updated_at'>): Promise<EssayPrompt> {
		return this.bibleBeeContent.createEssayPrompt(data);
	}
	async updateEssayPrompt(id: string, data: Partial<EssayPrompt>): Promise<EssayPrompt> {
		return this.bibleBeeContent.updateEssayPrompt(id, data);
	}
	async listEssayPrompts(divisionId?: string, cycleId?: string): Promise<EssayPrompt[]> {
		return this.bibleBeeContent.listEssayPrompts(divisionId, cycleId);
	}
	async deleteEssayPrompt(id: string): Promise<void> {
		return this.bibleBeeContent.deleteEssayPrompt(id);
	}

	// --- SupabaseBibleBeeStudentsAdapter (25 methods) ---
	async getEnrollment(id: string): Promise<Enrollment | null> {
		return this.bibleBeeStudents.getEnrollment(id);
	}
	async createEnrollment(data: Omit<Enrollment, 'created_at' | 'updated_at'>): Promise<Enrollment> {
		return this.bibleBeeStudents.createEnrollment(data);
	}
	async updateEnrollment(id: string, data: Partial<Enrollment>): Promise<Enrollment> {
		return this.bibleBeeStudents.updateEnrollment(id, data);
	}
	async listEnrollments(childId?: string, bibleBeeYearId?: string): Promise<Enrollment[]> {
		return this.bibleBeeStudents.listEnrollments(childId, bibleBeeYearId);
	}
	async deleteEnrollment(id: string): Promise<void> {
		return this.bibleBeeStudents.deleteEnrollment(id);
	}
	async getEnrollmentOverride(id: string): Promise<EnrollmentOverride | null> {
		return this.bibleBeeStudents.getEnrollmentOverride(id);
	}
	async createEnrollmentOverride(data: Omit<EnrollmentOverride, 'created_at' | 'updated_at'>): Promise<EnrollmentOverride> {
		return this.bibleBeeStudents.createEnrollmentOverride(data);
	}
	async updateEnrollmentOverride(id: string, data: Partial<EnrollmentOverride>): Promise<EnrollmentOverride> {
		return this.bibleBeeStudents.updateEnrollmentOverride(id, data);
	}
	async listEnrollmentOverrides(yearId?: string): Promise<EnrollmentOverride[]> {
		return this.bibleBeeStudents.listEnrollmentOverrides(yearId);
	}
	async deleteEnrollmentOverride(id: string): Promise<void> {
		return this.bibleBeeStudents.deleteEnrollmentOverride(id);
	}
	async deleteEnrollmentOverrideByChild(childId: string): Promise<void> {
		return this.bibleBeeStudents.deleteEnrollmentOverrideByChild(childId);
	}
	async getStudentScripture(id: string): Promise<StudentScripture | null> {
		return this.bibleBeeStudents.getStudentScripture(id);
	}
	async ensureStudentAssignments(childId: string): Promise<void> {
		return this.bibleBeeStudents.ensureStudentAssignments(childId);
	}
	async createStudentScripture(data: Omit<StudentScripture, 'created_at' | 'updated_at'>): Promise<StudentScripture> {
		return this.bibleBeeStudents.createStudentScripture(data);
	}
	async updateStudentScripture(id: string, data: Partial<StudentScripture>): Promise<StudentScripture> {
		return this.bibleBeeStudents.updateStudentScripture(id, data);
	}
	async listStudentScriptures(childId?: string, bibleBeeCycleId?: string): Promise<StudentScripture[]> {
		return this.bibleBeeStudents.listStudentScriptures(childId, bibleBeeCycleId);
	}
	async deleteStudentScripture(id: string): Promise<void> {
		return this.bibleBeeStudents.deleteStudentScripture(id);
	}
	async previewAutoEnrollment(yearId: string): Promise<any> {
		return this.bibleBeeStudents.previewAutoEnrollment(yearId);
	}
	async commitAutoEnrollment(yearId: string, previews: any[]): Promise<any> {
		return this.bibleBeeStudents.commitAutoEnrollment(yearId, previews);
	}
	async getStudentEssay(id: string): Promise<StudentEssay | null> {
		return this.bibleBeeStudents.getStudentEssay(id);
	}
	async createStudentEssay(data: Omit<StudentEssay, 'created_at' | 'updated_at'>): Promise<StudentEssay> {
		return this.bibleBeeStudents.createStudentEssay(data);
	}
	async updateStudentEssay(id: string, data: Partial<StudentEssay>): Promise<StudentEssay> {
		return this.bibleBeeStudents.updateStudentEssay(id, data);
	}
	async listStudentEssays(childId?: string, bibleBeeCycleId?: string): Promise<StudentEssay[]> {
		return this.bibleBeeStudents.listStudentEssays(childId, bibleBeeCycleId);
	}
	async deleteStudentEssay(id: string): Promise<void> {
		return this.bibleBeeStudents.deleteStudentEssay(id);
	}
	async listGradeRules(yearId?: string): Promise<GradeRule[]> {
		return this.bibleBeeStudents.listGradeRules(yearId);
	}
	// Realtime subscription implementation
	subscribeToTable<T>(table: string, callback: (payload: T) => void): () => void {
		const channel = this.client
			.channel(`public:${table}`)
			.on(
				'postgres_changes',
				{ event: '*', schema: 'public', table },
				(payload) => {
					callback(payload.new as unknown as T);
				}
			)
			.subscribe();

		return () => {
			this.client.removeChannel(channel);
		};
	}

	// Transaction support
	async transaction<T>(callback: () => Promise<T>): Promise<T> {
		// Supabase does not support client-side transactions directly
		// For now, just execute the callback
		// In the future, consider using pg connection to handle transactions
		return callback();
	}

	// Form draft persistence methods
	async getDraft(formName: string, userId: string): Promise<any | null> {
		const id = `${formName}::${userId}`;
		const { data, error } = await this.getClientAny()
			.from('form_drafts')
			.select('payload')
			.eq('id', id)
			.single();

		if (error) {
			if (error.code === 'PGRST116') return null; // No rows returned
			throw error;
		}

		return data ? data.payload : null;
	}

	async saveDraft(formName: string, userId: string, payload: any, version = 1): Promise<void> {
		const id = `${formName}::${userId}`;
		const draft = {
			id,
			form_name: formName,
			user_id: userId,
			payload,
			version,
			updated_at: new Date().toISOString(),
		};

		const { error } = await this.getClientAny()
			.from('form_drafts')
			.upsert(draft);

		if (error) {
			throw error;
		}
	}

	async clearDraft(formName: string, userId: string): Promise<void> {
		const id = `${formName}::${userId}`;
		const { error } = await this.getClientAny()
			.from('form_drafts')
			.delete()
			.eq('id', id);

		if (error) {
			throw error;
		}
	}

	// Localized any-cast helper for tables not yet in generated supabase-types.ts (e.g. form_drafts).
	// See `.github/ISSUES/000-temp-relax-no-explicit-any.md`.
	private getClientAny(): any {
		return this.client as any;
	}
}
