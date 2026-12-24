import { render, screen } from '@testing-library/react';
import NotFound from '@/app/not-found';

describe('NotFound', () => {
	it('renders without requiring a BrandingProvider', () => {
		render(<NotFound />);

		expect(screen.getByText('Page Not Found')).toBeInTheDocument();
		expect(screen.getByText('gatherKids')).toBeInTheDocument();
	});
});
