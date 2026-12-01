import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = process.cwd();

// PROD step run-block exactly as it was on main before the fix (27f9205).
// Kept verbatim so the exit-127 regression of issue #627 stays reproducible.
const PRE_FIX_PROD_RUN = [
	'echo "Running PROD daily digest..."',
	'if [ -n "${SENTRY_DSN:-}" ]; then',
	'  echo "Sentry cron check-in: monitor slug daily-digest"',
	'  ./node_modules/.bin/sentry-cli monitors run \\',
	'    --environment production \\',
	'    --schedule "0 11 * * *" \\',
	'    --timezone "UTC" \\',
	'    --check-in-margin 15 \\',
	'    --max-runtime 30 \\',
	'    daily-digest \\',
	'    -- node scripts/dailyDigest.js',
	'else',
	'  node scripts/dailyDigest.js',
	'fi',
].join('\n');

function extractProdRun(workflow: string): string {
	const step = workflow.split('- name: Run daily digest (PROD)')[1]?.split('- name:')[0];
	expect(step).toBeDefined();
	const body = step!.split('run: |\n')[1];
	expect(body).toBeDefined();
	const lines = body!.split('\n').filter((l) => l.trim().length > 0);
	const indent = Math.min(...lines.map((l) => l.match(/^ */)![0].length));
	return lines.map((l) => l.slice(indent)).join('\n');
}

// Runs a step script the way GitHub Actions does on Linux with no explicit
// `shell:` — bash -e {0} — inside an empty checkout (no node_modules), with
// stubbed `node`/`npx` first on PATH. Stubs count invocations so tests can
// assert the digest is never re-run after it has started.
function runStep(
	script: string,
	opts: { dsn?: string; npxMode?: string; digestExit?: number; npxFinalExit?: number } = {}
) {
	const dir = mkdtempSync(path.join(tmpdir(), 'daily-digest-step-'));
	const bin = path.join(dir, 'bin');
	spawnSync('mkdir', ['-p', bin]);
	const nodeStub = [
		'#!/bin/bash',
		'if [ "$1" = "scripts/dailyDigest.js" ]; then',
		'  echo run >> "$DIGEST_COUNT_FILE"',
		'  exit "${DIGEST_EXIT:-0}"',
		'fi',
		'exit 99',
	].join('\n');
	const npxStub = [
		'#!/bin/bash',
		'echo call >> "$NPX_COUNT_FILE"',
		'if [ "${NPX_MODE:-passthrough}" = "fail-before" ]; then exit 1; fi',
		'shift 2 # --yes @sentry/cli@<pin>',
		'while [ "$1" != "--" ]; do shift; done',
		'shift',
		'"$@"',
		'rc=$?',
		'if [ "${NPX_MODE}" = "fail-after" ]; then exit "${NPX_FINAL_EXIT:-1}"; fi',
		'exit "$rc"',
	].join('\n');
	for (const [name, text] of [['node', nodeStub], ['npx', npxStub]] as const) {
		const p = path.join(bin, name);
		writeFileSync(p, text);
		chmodSync(p, 0o755);
	}
	const scriptPath = path.join(dir, 'step.sh');
	writeFileSync(scriptPath, script + '\n');
	const result = spawnSync('bash', ['--noprofile', '--norc', '-e', scriptPath], {
		cwd: dir,
		encoding: 'utf8',
		env: {
			...process.env,
			PATH: `${bin}:/usr/bin:/bin`,
			ENVIRONMENT: 'PROD',
			DRY_RUN: 'false',
			TEST_MODE: 'false',
			SENTRY_DSN: opts.dsn ?? '',
			NPX_MODE: opts.npxMode ?? 'passthrough',
			DIGEST_EXIT: String(opts.digestExit ?? 0),
			NPX_FINAL_EXIT: String(opts.npxFinalExit ?? 1),
			DIGEST_COUNT_FILE: path.join(dir, 'digest-count'),
			NPX_COUNT_FILE: path.join(dir, 'npx-count'),
		},
	});
	const count = (f: string) =>
		existsSync(path.join(dir, f))
			? readFileSync(path.join(dir, f), 'utf8').trim().split('\n').length
			: 0;
	return { result, digestRuns: count('digest-count'), npxCalls: count('npx-count') };
}

const currentRun = () =>
	extractProdRun(readFileSync(path.join(root, '.github/workflows/daily-digest.yml'), 'utf8'));

describe('issue #627 regression: pre-fix PROD step', () => {
	it('exits 127 without running the digest when sentry-cli is absent (DSN set)', () => {
		const { result, digestRuns } = runStep(PRE_FIX_PROD_RUN, { dsn: 'https://example.invalid/1' });
		expect(result.status).toBe(127);
		expect(result.stderr).toContain('./node_modules/.bin/sentry-cli: No such file or directory');
		expect(digestRuns).toBe(0);
	});
});

describe('daily-digest PROD step with pinned npx CLI and fallback', () => {
	it('no longer relies on ./node_modules/.bin/sentry-cli and pins an exact CLI version', () => {
		const workflow = readFileSync(path.join(root, '.github/workflows/daily-digest.yml'), 'utf8');
		expect(workflow).not.toContain('./node_modules/.bin/sentry-cli');
		expect(workflow).toMatch(/npx --yes @sentry\/cli@\d+\.\d+\.\d+ monitors run/);
	});

	it('falls back to a direct digest run when the wrapper fails before the digest starts', () => {
		const { result, digestRuns } = runStep(currentRun(), {
			dsn: 'https://example.invalid/1',
			npxMode: 'fail-before',
		});
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('::warning::');
		expect(digestRuns).toBe(1);
	});

	it('propagates the digest exit code without re-running when the digest started then failed', () => {
		const { result, digestRuns } = runStep(currentRun(), {
			dsn: 'https://example.invalid/1',
			digestExit: 3,
		});
		expect(result.status).toBe(3);
		expect(digestRuns).toBe(1);
	});

	it('does not re-run the digest when the wrapper fails after a successful digest (known limitation: step fails, email was sent)', () => {
		// Real sentry-cli exits with the program's code even if the final
		// check-in envelope fails (monitors/run.rs), so this is conservative.
		const { result, digestRuns } = runStep(currentRun(), {
			dsn: 'https://example.invalid/1',
			npxMode: 'fail-after',
			npxFinalExit: 1,
		});
		expect(result.status).toBe(1);
		expect(digestRuns).toBe(1);
	});

	it('succeeds with a check-in when wrapper and digest both succeed', () => {
		const { result, digestRuns, npxCalls } = runStep(currentRun(), {
			dsn: 'https://example.invalid/1',
		});
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('completed with Sentry cron check-in');
		expect(digestRuns).toBe(1);
		expect(npxCalls).toBe(1);
	});

	it('runs the digest directly without npx when SENTRY_DSN is missing', () => {
		const { result, digestRuns, npxCalls } = runStep(currentRun(), { dsn: '' });
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('::notice::SENTRY_DSN is not set');
		expect(digestRuns).toBe(1);
		expect(npxCalls).toBe(0);
	});

	it('propagates a digest failure on the missing-DSN path', () => {
		const { result, digestRuns } = runStep(currentRun(), { dsn: '', digestExit: 3 });
		expect(result.status).toBe(3);
		expect(digestRuns).toBe(1);
	});
});
