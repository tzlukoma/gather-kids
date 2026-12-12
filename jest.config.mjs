// jest.config.mjs
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
	// Provide the path to your Next.js app to load next.config.js and .env files in your test environment
	dir: './',
});

// Add any custom config to be passed to Jest
/** @type {import('jest').Config} */
const config = {
	// Add more setup options before each test is run
	setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
	testEnvironment: 'jest-environment-jsdom',
	preset: 'ts-jest',
	moduleNameMapper: {
		'^@/(.*)$': '<rootDir>/src/$1',
	},
	// Exclude Playwright tests from Jest
	testPathIgnorePatterns: [
		'<rootDir>/.next/',
		'<rootDir>/node_modules/',
		'<rootDir>/.worktrees/',
		'<rootDir>/.claude/',
		'<rootDir>/tests/playwright/',
		'<rootDir>/playwright-tests/'
	],
	testMatch: [
		'<rootDir>/__tests__/**/*.(test|spec).(js|jsx|ts|tsx)',
		'<rootDir>/src/**/*.(test|spec).(js|jsx|ts|tsx)'
	],
	// Enable coverage reporting
	collectCoverage: false, // Set to true when you want coverage reports
	collectCoverageFrom: [
		'src/lib/database/**/*.ts',
		'src/test-utils/**/*.ts',
		'!src/lib/database/supabase-types.ts',
		'!**/*.d.ts',
	],
	coverageDirectory: 'coverage',
	coverageReporters: ['text', 'lcov', 'clover'],
	coverageThreshold: {
		global: {
			branches: 60,
			functions: 70,
			lines: 70,
			statements: 70
		}
	}
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default async () => {
	const jestConfig = await createJestConfig(config)();
	const nextAllowList =
		'(geist|next/dist/client|next/dist/shared/lib|next/src/client|next/src/shared/lib)';
	const nextAllowListWithUuid = `${nextAllowList}|uuid`;

	const transformIgnorePatterns = (jestConfig.transformIgnorePatterns ?? []).map(
		(pattern) => {
			const text = String(pattern);
			if (text.includes(nextAllowList)) {
				return text.replaceAll(nextAllowList, nextAllowListWithUuid);
			}
			return pattern;
		}
	);

	return {
		...jestConfig,
		transformIgnorePatterns,
	};
};
