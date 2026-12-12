import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../supabase-types';

export class SupabaseAdapterBase {
	constructor(private readonly getClient: () => SupabaseClient<Database>) {}

	protected get client(): SupabaseClient<Database> {
		return this.getClient();
	}

	// Localized any-cast helper for tables not yet present in generated supabase-types.ts
	// (e.g. registration_cycles, form_drafts). See .github/ISSUES/000-temp-relax-no-explicit-any.md.
	protected getClientAny(): any {
		return this.client as any;
	}
}
