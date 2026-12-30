import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test, { type TestContext } from 'node:test';

const origin = 'https://im-dot.sample123.workers.dev';
const callback = ['--callback-host', 'connectors.api.openai.com'];
function fixture(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'im-dot-config-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'scripts'));
  for (const path of ['scripts/configure.mjs', 'wrangler.jsonc'])
    copyFileSync(new URL('../' + path, import.meta.url), join(cwd, path));
  const run = (...args: string[]) => spawnSync(process.execPath, ['scripts/configure.mjs', '--origin', ...args], { cwd, encoding: 'utf8' });
  return { run, config: join(cwd, '.local/wrangler.jsonc'), secrets: join(cwd, '.local/secrets.json'), cwd };
}
const read = (path: string) => readFileSync(path, 'utf8');

test('configure creates a private Worker config, preserves the token and only opts in to an exact callback', t => {
  const { run, config, secrets, cwd } = fixture(t);
  const result = run(origin);
  assert.equal(result.status, 0, result.stderr);
  const data = JSON.parse(read(config));
  const secret = JSON.parse(read(secrets)).BRIDGE_TOKEN;
  assert.match(secret, /^[0-9a-f]{64}$/);
  assert.equal(statSync(secrets).mode & 0o777, 0o600);
  assert.ok(![read(config), result.stdout, result.stderr].some(s => s.includes(secret)));
  assert.equal(data.name, 'im-dot');
  assert.equal(data.main, '../src/index.ts');
  assert.deepEqual(data.migrations, JSON.parse(read(join(cwd, 'wrangler.jsonc'))).migrations);
  assert.equal(data.vars.APP_ORIGIN, origin);
  assert.equal(data.vars.CALLBACK_HOSTS, '');
  assert.equal(data.vars.EVENTS_DISCOVERY_ENABLED, 'true');
  assert.equal(data.observability.enabled, false);
  assert.equal(data.preview_urls, false);
  assert.match(result.stdout, /--callback-host/);
  assert.equal(run(origin, ...callback).status, 0);
  assert.equal(run(origin).status, 0);
  assert.equal(JSON.parse(read(config)).vars.CALLBACK_HOSTS, callback[1]);
  assert.ok(JSON.parse(read(secrets)).BRIDGE_TOKEN === secret);
});

test('invalid inputs never create deployment files', t => {
  const { run, cwd } = fixture(t);
  for (const args of [[origin + '.evil.com'], [origin + '/mcp'], [origin + '?secret'], [origin + ':443'],
    ['http://im-dot.example.workers.dev'], ['https://a@b.c.workers.dev'], ['https://bad--preview.a.workers.dev'],
    [origin, '--origin', origin], [origin, '--callback-host', '*.openai.com'], [origin, '--callback-host', callback[1] + '.evil.com']])
    assert.notEqual(run(...args).status, 0);
  assert.ok(!existsSync(join(cwd, '.local')));
});

test('refuses conflicting targets and incomplete or insecure credentials without replacement', t => {
  const { run, config, secrets } = fixture(t);
  assert.equal(run(origin, ...callback).status, 0);
  const configBefore = read(config);
  const before = read(secrets);
  assert.notEqual(run('https://else.sample123.workers.dev').status, 0);
  assert.equal(read(config), configBefore);
  assert.ok(read(secrets) === before);
  chmodSync(secrets, 0o644);
  assert.notEqual(run(origin).status, 0);
  chmodSync(secrets, 0o600);
  writeFileSync(secrets, 'malformed-sensitive-data');
  const bad = run(origin);
  assert.notEqual(bad.status, 0);
  assert.ok(!(bad.stdout + bad.stderr).includes('malformed-sensitive-data'));
  unlinkSync(secrets);
  assert.notEqual(run(origin).status, 0);
  assert.ok(!existsSync(secrets));
  symlinkSync(config, secrets);
  assert.notEqual(run(origin).status, 0);
  assert.equal(read(config), configBefore);
});

test('refuses a symlinked deployment directory', t => {
  const { run, cwd } = fixture(t);
  symlinkSync(cwd, join(cwd, '.local'));
  assert.notEqual(run(origin).status, 0);
  assert.ok(!existsSync(join(cwd, 'secrets.json')));
});

test('Deploy to Cloudflare imports a clean template and never calls the local deployment',()=>{
  const files=(file:string)=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const config=JSON.parse(files('wrangler.jsonc')), pkg=JSON.parse(files('package.json'));
  assert.equal(files('.dev.vars.example').trim(),'BRIDGE_TOKEN=');
  assert.ok(pkg.cloudflare.bindings.BRIDGE_TOKEN.description);
  assert.equal(pkg.scripts.deploy,undefined,'button defaults to npx wrangler deploy');
  assert.doesNotMatch(pkg.scripts.build,/\.local/);
  assert.match(pkg.scripts.ship,/npm run deploy:configured/);
  assert.match(pkg.scripts['deploy:configured'],/--config \.local/);
  assert.equal(config.workers_dev,true);
  assert.equal(config.preview_urls,false);
  assert.equal(config.vars.APP_ORIGIN,'workers.dev');
  assert.equal(config.vars.CALLBACK_HOSTS,'connectors.api.openai.com');
  assert.equal(config.vars.EVENTS_DISCOVERY_ENABLED,'true');
  assert.equal(config.vars.BRIDGE_TOKEN,undefined);
  assert.equal(config.account_id,undefined);
  assert.deepEqual(config.durable_objects.bindings.map((b:{name:string})=>b.name),['ACCOUNTS','OAUTH']);
});
