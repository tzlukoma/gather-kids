import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import reactHooks from 'eslint-plugin-react-hooks';

const eslintConfig = defineConfig([
	...nextVitals,
	{
		plugins: {
			'react-hooks': reactHooks,
		},
		rules: {
			'react-hooks/set-state-in-effect': 'error',
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: '@supabase/supabase-js',
							message:
								'Use the DAL/dbAdapter only. Direct database imports are not allowed outside the DAL layer.',
						},
						{
							name: 'pg',
							message:
								'Use the DAL/dbAdapter only. Direct database imports are not allowed outside the DAL layer.',
						},
					],
				},
			],
		},
	},
	{
		files: [
			'src/lib/database/**/*.ts',
			'src/lib/db.ts',
			'src/lib/supabaseAdmin.ts',
			'src/lib/supabaseClient.ts',
			'src/app/api/**/*.ts',
			'scripts/**/*.js',
			'scripts/**/*.mjs',
			'scripts/**/*.ts',
			'e2e/**/*.ts',
			'__tests__/**/*.ts',
			'__tests__/**/*.tsx',
		],
		rules: {
			'no-restricted-imports': 'off',
		},
	},
	globalIgnores([
		'.next/**',
		'out/**',
		'build/**',
		'storybook-static/**',
		'.storybook/public/mockServiceWorker.js',
		'next-env.d.ts',
		'node_modules/**',
		'jest.setup.js',
		'.worktrees/**',
		'.claude/**',
		'tmp/**',
		'playwright-report/**',
	]),
]);

export default eslintConfig;
