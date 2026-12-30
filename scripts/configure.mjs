import { randomBytes } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual, parseArgs } from 'node:util';

const trustedHost = 'connectors.api.openai.com';
const usage = 'npm run configure -- --origin https://im-dot.<你的子域>.workers.dev [--callback-host ' + trustedHost + ']';
const fail = message => { console.error(message); process.exit(1); };
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const save = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n', { flag: 'wx', mode: 0o600 });

function configure() {
  let args;
  try {
    const value = { type: 'string', multiple: true };
    args = parseArgs({ options: { origin: value, 'callback-host': value, help: { type: 'boolean' } } }).values;
  } catch { fail(usage); }
  if (args.help) return console.log(usage);
  if (args.origin?.length !== 1 || args['callback-host']?.length > 1) fail(usage);
  const host = args['callback-host']?.[0];
  if (host !== undefined && host !== trustedHost) fail('只允许经过核对的回调主机 ' + trustedHost);
  const input = args.origin[0];
  const match = /^https:\/\/([a-z0-9-]{1,63})\.([a-z0-9-]{1,63})\.workers\.dev\/?$/.exec(input);
  if (!match || match.slice(1).some(label => /^-|-$|--/.test(label))) fail(usage);
  const origin = new URL(input).origin;

  const root = new URL('../', import.meta.url);
  const local = new URL('.local/', root);
  const configFile = new URL('wrangler.jsonc', local);
  const secretsFile = new URL('secrets.json', local);
  const config = read(new URL('wrangler.jsonc', root));
  Object.assign(config, {
    name: match[1], main: '../' + config.main, workers_dev: true, preview_urls: false, logpush: false,
    observability: { enabled: false, logs: { enabled: false }, traces: { enabled: false } },
  });
  Object.assign(config.vars, { APP_ORIGIN: origin, EVENTS_DISCOVERY_ENABLED: 'true', CALLBACK_HOSTS: '' });

  const directory = new URL('.local', root);
  if (!lstatSync(directory, { throwIfNoEntry: false })) mkdirSync(directory, { mode: 0o700 });
  const dir = lstatSync(directory);
  if (!dir.isDirectory() || (dir.mode & 0o077)) fail('请使用权限为 0700 的本地 .local 目录。');
  const [cfg, key] = [configFile, secretsFile].map(path => lstatSync(path, { throwIfNoEntry: false }));
  if (!!cfg !== !!key) fail('本地配置或密钥缺失，请恢复原来成对的文件，未自动更换密钥。');
  if (cfg) {
    if (!cfg.isFile() || !key.isFile() || cfg.nlink !== 1 || key.nlink !== 1 || (key.mode & 0o777) !== 0o600)
      fail('请检查 .local 配置文件类型与密钥文件权限（0600）。');
    const secrets = read(secretsFile);
    if (Object.keys(secrets).length !== 1 || typeof secrets.BRIDGE_TOKEN !== 'string' || !/^[a-f0-9]{64}$/.test(secrets.BRIDGE_TOKEN))
      fail('原密钥文件异常，请从备份恢复。');
    const current = read(configFile);
    if (current.vars?.CALLBACK_HOSTS === trustedHost) config.vars.CALLBACK_HOSTS = trustedHost;
    if (!isDeepStrictEqual(current, config)) fail('已有部署目标或配置不一致，已停止以免覆盖。');
  } else {
    config.vars.CALLBACK_HOSTS = host ?? '';
    save(secretsFile, { BRIDGE_TOKEN: randomBytes(32).toString('hex') });
    save(configFile, config);
  }
  if (host && !config.vars.CALLBACK_HOSTS) {
    config.vars.CALLBACK_HOSTS = host;
    const tmp = new URL('wrangler.jsonc.tmp', local);
    save(tmp, config);
    renameSync(tmp, configFile);
  }
  console.log('本地配置已就绪，尚未部署。请保管 .local/secrets.json，切勿提交或分享。');
  if (!config.vars.CALLBACK_HOSTS) console.log('尚未允许事件回调。核对实际主机后，用相同命令追加 --callback-host ' + trustedHost);
}

try { configure(); } catch { fail('无法安全读写本地配置，请检查模板、目录权限和已有文件。'); }
