import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UatChildCardPage from '@/app/uat-fixtures/child-card/page';
import { isUatFixtureRouteEnabled } from '@/lib/uat-fixtures';
import {
	FULL_CHILD_FIXTURE,
	EMPTY_CHILD_FIXTURE,
} from '@/app/uat-fixtures/child-card/fixture';

jest.mock('server-only', () => ({}));
jest.mock('@/lib/uat-fixtures', () => ({
	isUatFixtureRouteEnabled: jest.fn(),
}));
jest.mock('next/navigation', () => ({
	notFound: jest.fn(() => {
		throw new Error('NEXT_NOT_FOUND');
	}),
}));

const mockGate = isUatFixtureRouteEnabled as jest.MockedFunction<
	typeof isUatFixtureRouteEnabled
>;

const page = (variant?: string | string[]) =>
	UatChildCardPage({ searchParams: Promise.resolve({ variant }) });

/** The Info trigger has no aria-label yet (P2 note on PR #600). */
async function openInfoPopover(container: HTMLElement) {
	const infoIcon = container.querySelector('[data-icon="Info"]');
	const trigger = infoIcon?.closest('button');
	expect(trigger).toBeTruthy();
	await userEvent.click(trigger as HTMLElement);
}

beforeEach(() => {
	jest.clearAllMocks();
	mockGate.mockReturnValue(true);
});

describe('/uat-fixtures/child-card', () => {
	it('calls notFound() and renders nothing when the gate is off', async () => {
		mockGate.mockReturnValue(false);
		await expect(page()).rejects.toThrow('NEXT_NOT_FOUND');
		expect(document.body.textContent).toBe('');
	});

	it('renders the real ChildCard with the full synthetic fixture', async () => {
		const { container } = render(await page());
		expect(screen.getByText('Jordan Example')).toBeInTheDocument();
		await openInfoPopover(container);
		expect(screen.getByText('Self-Checkout Allowed')).toBeInTheDocument();
		expect(screen.getByText('(555) 123-4567')).toBeInTheDocument();
		expect(screen.getByText('Alex Example (Parent)')).toBeInTheDocument();
		expect(screen.getByText('Taylor Example (Aunt)')).toBeInTheDocument();
	});

	it('renders the empty-state copy for variant=empty', async () => {
		const { container } = render(await page('empty'));
		expect(screen.getByText('Riley Example')).toBeInTheDocument();
		await openInfoPopover(container);
		expect(
			screen.getByText('No guardian information available.')
		).toBeInTheDocument();
		expect(
			screen.getByText('No emergency contact available.')
		).toBeInTheDocument();
		expect(
			screen.queryByText('Self-Checkout Allowed')
		).not.toBeInTheDocument();
	});

	it.each(['bogus', '', 'FULL', ['empty', 'full']])(
		'falls back to the full fixture for unknown variant %p',
		async (variant) => {
			render(await page(variant as string | string[]));
			expect(screen.getByText('Jordan Example')).toBeInTheDocument();
			expect(screen.queryByText('Riley Example')).not.toBeInTheDocument();
		}
	);

	it('uses only synthetic contact data (555 phones, @example.com emails)', () => {
		for (const child of [FULL_CHILD_FIXTURE, EMPTY_CHILD_FIXTURE]) {
			const phones = [
				child.child_mobile,
				...child.guardians.map((g) => g.mobile_phone),
				child.emergencyContact?.mobile_phone,
			].filter(Boolean);
			for (const phone of phones) {
				expect(phone).toMatch(/^555\d{7}$/);
			}
			const emails = [
				...child.guardians.map((g) => g.email),
				child.household?.primary_email,
			].filter(Boolean);
			for (const email of emails) {
				expect(email).toMatch(/@example\.com$/);
			}
		}
	});
});
