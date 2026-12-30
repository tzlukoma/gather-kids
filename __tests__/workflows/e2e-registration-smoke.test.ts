import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = process.cwd();

function extractSupabaseStartRun(workflow: string): string {
	const step = workflow.split('- name: Start local Supabase')[1]?.split('- name:')[0];
	expect(step).toBeDefined();
	const body = step!.split('run: |\n')[1];
	expect(body).toBeDefined();
	const lines = body!.split('\n').filter((l) => l.trim().length > 0);
	const indent = Math.min(...lines.map((l) => l.match(/^ */)![0].length));
	return lines.map((l) => l.slice(indent)).join('\n');
}

function runSupabaseStartStep(
	script: string,
	opts: {
		failFirstStart?: boolean;
		failAllStarts?: boolean;
		leftoverContainers?: string;
	} = {}
) {
	const dir = mkdtempSync(path.join(tmpdir(), 'e2e-reg-supabase-'));
	const bin = path.join(dir, 'bin');
	spawnSync('mkdir', ['-p', bin]);

	const supabaseStub = [
		'#!/bin/bash',
		'echo "$*" >> "$LOG_FILE"',
		'if [ "$1" = "stop" ]; then exit 0; fi',
		'if [ "$1" = "start" ]; then',
		'  count=0',
		'  if [ -f "$START_COUNT_FILE" ]; then count=$(cat "$START_COUNT_FILE"); fi',
		'  count=$((count + 1))',
		'  echo "$count" > "$START_COUNT_FILE"',
		'  if [ "${FAIL_ALL_STARTS:-0}" = "1" ]; then',
		'    echo "failed to bind host port 0.0.0.0:54322/tcp: address already in use" >&2',
		'    exit 1',
		'  fi',
		'  if [ "${FAIL_FIRST_START:-0}" = "1" ] && [ "$count" = "1" ]; then',
		'    echo "failed to bind host port 0.0.0.0:54322/tcp: address already in use" >&2',
		'    exit 1',
		'  fi',
		'  exit 0',
		'fi',
		'exit 99',
	].join('\n');

	const dockerStub = [
		'#!/bin/bash',
		'echo "docker $*" >> "$LOG_FILE"',
		'if [ "$1" = "ps" ]; then',
		'  if [ -n "${LEFTOVER_CONTAINERS:-}" ] && [ ! -f "$CLEANED_MARKER" ]; then',
		'    echo "$LEFTOVER_CONTAINERS"',
		'  fi',
		'  exit 0',
		'fi',
		'if [ "$1" = "rm" ]; then',
		'  touch "$CLEANED_MARKER"',
		'  exit 0',
		'fi',
		'exit 0',
	].join('\n');

	writeFileSync(path.join(bin, 'supabase'), supabaseStub);
	chmodSync(path.join(bin, 'supabase'), 0o755);
	writeFileSync(path.join(bin, 'docker'), dockerStub);
	chmodSync(path.join(bin, 'docker'), 0o755);

	const scriptPath = path.join(dir, 'step.sh');
	writeFileSync(scriptPath, script);
	const logFile = path.join(dir, 'calls.log');

	const result = spawnSync('bash', ['--noprofile', '--norc', '-e', scriptPath], {
		cwd: dir,
		encoding: 'utf8',
		env: {
			...process.env,
			PATH: `${bin}:/usr/bin:/bin`,
			LOG_FILE: logFile,
			START_COUNT_FILE: path.join(dir, 'start-count'),
			CLEANED_MARKER: path.join(dir, 'cleaned'),
			FAIL_FIRST_START: opts.failFirstStart ? '1' : '0',
			FAIL_ALL_STARTS: opts.failAllStarts ? '1' : '0',
			LEFTOVER_CONTAINERS: opts.leftoverContainers ?? '',
		},
	});

	const calls = existsSync(logFile)
		? readFileSync(logFile, 'utf8').trim().split('\n').filter(Boolean)
		: [];
	return { result, calls };
}

const currentStartRun = () =>
	extractSupabaseStartRun(
		readFileSync(path.join(root, '.github/workflows/e2e-registration-smoke.yml'), 'utf8')
	);

describe('issue #612: e2e-registration-smoke Supabase startup hardening', () => {
	it('stops and cleans leftover supabase_* containers before starting on the happy path', () => {
		const { result, calls } = runSupabaseStartStep(currentStartRun(), {
			leftoverContainers: 'abc123 def456',
		});
		expect(result.status).toBe(0);
		expect(calls[0]).toBe('stop --no-backup');
		expect(calls).toContain('docker rm -f abc123 def456');
		expect(calls.filter((c) => c.startsWith('start '))).toHaveLength(1);
	});

	it('cleans up and retries once when the initial start hits a port-54322 bind conflict', () => {
		const { result, calls } = runSupabaseStartStep(currentStartRun(), {
			failFirstStart: true,
		});
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('::warning::');
		expect(calls.filter((c) => c.startsWith('start '))).toHaveLength(2);
		expect(calls.filter((c) => c === 'stop --no-backup')).toHaveLength(2);
	});

	it('fails loudly when both startup attempts fail', () => {
		const { result, calls } = runSupabaseStartStep(currentStartRun(), {
			failAllStarts: true,
		});
		expect(result.status).not.toBe(0);
		expect(calls.filter((c) => c.startsWith('start '))).toHaveLength(2);
	});
});
