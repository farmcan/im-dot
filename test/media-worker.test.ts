import assert from 'node:assert/strict';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import test from 'node:test';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';

const bundle = build({
  entryPoints: ['test/fixtures/media-worker.ts'], bundle: true, write: false,
  format: 'esm', platform: 'browser', external: ['cloudflare:workers', 'node:*'],
}).then(result => result.outputFiles[0]!.text);

// Synthetic 16x16 fixtures from ffmpeg lavfi color. The H.264 MP4 is three frames at 3 fps, no audio.
const cases = [
  { kind: 'image', type: 2, mediaType: 1, mimeType: 'image/png', data: 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAACXBIWXMAAAABAAAAAQBPJcTWAAAAGUlEQVR4nGNkYPjLQApgIUn1qIZRDUNKAwBmBgE7sGyA7wAAAABJRU5ErkJggg==' },
  { kind: 'video', type: 5, mediaType: 2, mimeType: 'video/mp4', data: 'AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAuxtb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAB73RyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAEAAAABAAAAAAAYttZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAADAAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAE2bWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAAA9nN0YmwAAACqc3RzZAAAAAAAAAABAAAAmmF2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAEAAQAEgAAABIAAAAAAAAAAEVTGF2YzYyLjExLjEwMCBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAA0YXZjQwFkAAr/4QAXZ2QACqzZXsBEAAADAAQAAAMAGDxIllgBAAZo6+PLIsD9+PgAAAAAEHBhc3AAAAABAAAAAQAAABBzdHRzAAAAAAAAAAAAAAAQc3RzYwAAAAAAAAAAAAAAFHN0c3oAAAAAAAAAAAAAAAAAAAAQc3RjbwAAAAAAAAAAAAAAKG12ZXgAAAAgdHJleAAAAAAAAAABAAAAAQAAAAAAAAAAAAAAAAAAAGF1ZHRhAAAAWW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALGlsc3QAAAAkqXRvbwAAABxkYXRhAAAAAQAAAABMYXZmNjIuMy4xMDAAAACAbW9vZgAAABBtZmhkAAAAAAAAAAEAAABodHJhZgAAABx0ZmhkAAIAOAAAAAEAABAAAAAAGQEBAAAAAAAUdGZkdAEAAAAAAAAAAAAAAAAAADB0cnVuAAAKBQAAAAMAAACIAgAAAAAAABkAACAAAAAADAAAMAAAAAAMAAAQAAAAADltZGF0AAAAFWWIhAAT//7q4/zLK6Vc1/dsWUeJsQAAAAhBmiJsQR/+4AAAAAgBnkF5BH+mgQAAAENtZnJhAAAAK3RmcmEBAAAAAAAAAQAAAAAAAAABAAAAAAAAIAAAAAAAAAADCAEBAQAAABBtZnJvAAAAAAAAAEM=' },
] as const;

type Media = { aes_key: string; encrypt_query_param: string };
type SentMessage = {
  to_user_id: string; context_token: string;
  item_list: { type: number; image_item?: { media: Media }; video_item?: { media: Media } }[];
};

for (const sample of cases) test(`workerd: private ${sample.kind} receipt and one encrypted media reply`, { timeout: 15000 }, async () => {
  // Build and verify the wire payloads in Node, independent of the Worker's implementation.
  const original = Buffer.from(sample.data, 'base64');
  const key = randomBytes(16);
  const cipher = createCipheriv('aes-128-ecb', key, null);
  const incoming = Buffer.concat([cipher.update(original), cipher.final()]);
  const encodedKey = (sample.kind === 'image' ? key : Buffer.from(key.toString('hex'))).toString('base64');
  const msg = {
    message_id: '123', from_user_id: 'owner', message_type: 1, context_token: 'private-context',
    item_list: [{ type: sample.type, [sample.kind + '_item']: { media: {
      encrypt_query_param: 'private-source', aes_key: encodedKey, encrypt_type: 1,
    } } }],
  };
  let downloads = 0;
  let redirectDownload = true;
  const uploads: Buffer[] = [];
  const requests: {
    media_type: number; to_user_id: string; filesize: number;
    rawsize: number; rawfilemd5: string; filekey: string; aeskey: string;
  }[] = [];
  const sent: SentMessage[] = [];
  const unexpected: string[] = [];
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, script: await bundle, compatibilityDate: '2026-10-30', compatibilityFlags: ['nodejs_compat'],
    durableObjects: { ACCOUNTS: { className: 'TestAccount', useSQLite: true } },
    async outboundService(request: Request) {
      const url = new URL(request.url);
      if (url.origin === 'https://ilinkai.weixin.qq.com') {
        if (url.pathname.endsWith('/getupdates')) return Response.json({
          msgs: [msg, msg, { ...msg, message_id: '124', from_user_id: 'stranger' },
            { ...msg, message_id: '125', group_id: 'group-chat' }], get_updates_buf: 'next',
        });
        if (url.pathname.endsWith('/getuploadurl')) {
          requests.push(await request.json() as typeof requests[number]);
          return Response.json({ ret: 0, upload_param: 'private-upload' });
        }
        if (url.pathname.endsWith('/sendmessage')) {
          sent.push((await request.json() as { msg: SentMessage }).msg);
          return Response.json({ ret: 0, message_id: '321' });
        }
      }
      if (url.origin === 'https://novac2c.cdn.weixin.qq.com' && !request.headers.has('authorization')) {
        if (request.method === 'GET' && url.pathname === '/c2c/download' &&
            url.searchParams.get('encrypted_query_param') === 'private-source') {
          downloads++;
          if (redirectDownload) return Response.redirect('https://elsewhere.invalid/private-source', 302);
          return new Response(new Uint8Array(incoming));
        }
        if (request.method === 'POST' && url.pathname === '/c2c/upload' &&
            url.searchParams.get('encrypted_query_param') === 'private-upload' &&
            url.searchParams.get('filekey') === requests.at(-1)?.filekey) {
          uploads.push(Buffer.from(await request.arrayBuffer()));
          return new Response(null, { headers: { 'x-encrypted-param': 'private-destination' } });
        }
      }
      unexpected.push(request.method + ' ' + url.pathname);
      return new Response(null, { status: 403 });
    },
  }));

  async function call(path: string, messageId = '123', index = 0, status = 200) {
    const response = await mf.dispatchFetch('https://fixture.test/' + path, {
      method: 'POST', body: JSON.stringify({ messageId, index }),
    });
    const result = await response.json() as Record<string, unknown>;
    assert.deepEqual(unexpected, []);
    const serialized = JSON.stringify(result);
    for (const secret of [encodedKey, key.toString('hex'), 'aes_key', 'private-source', 'private-context', 'private-upload',
      'private-destination', 'fixture-token', 'cdn.weixin.qq.com']) assert.ok(!serialized.includes(secret));
    assert.equal(response.status, status, String(result.error ?? path));
    return result;
  }

  try {
    await call('seed');
    await call('poll');
    await call('poll');
    const messages = (await call('receive')).messages as { messageId: string; senderId: string; attachments: unknown[] }[];
    assert.deepEqual(messages.map(m => [m.messageId, m.senderId]), [['123', 'owner']]);
    assert.deepEqual(messages[0]!.attachments, [{ index: 0, kind: sample.kind }]);
    await call('read-media', '124', 0, 409);
    await call('read-media', '125', 0, 409);
    await call('read-media', '123', 1, 409);
    assert.equal(downloads, 0);
    // A CDN redirect must not be followed, nor can it consume the pending message.
    await call('read-media', '123', 0, 409);
    assert.equal(downloads, 1);
    redirectDownload = false;
    const read = await call('read-media');
    assert.equal(read.mimeType, sample.mimeType);
    assert.equal(read.data, sample.data);
    assert.equal(downloads, 2);

    assert.equal((await call('reply-media')).status, 'sent');
    assert.equal((await call('reply-media')).duplicateSuppressed, true);
    assert.deepEqual((await call('receive')).messages, []);
    await call('read-media', '123', 0, 409);
    await call('diagnostics');
    assert.equal(requests.length, 1);
    const ticket = requests[0]!;
    assert.equal(ticket.media_type, sample.mediaType);
    assert.equal(ticket.to_user_id, 'owner');
    assert.equal(ticket.rawsize, original.length);
    assert.equal(ticket.rawfilemd5, createHash('md5').update(original).digest('hex'));
    assert.equal(uploads.length, 1);
    assert.equal(ticket.filesize, uploads[0]!.length);
    assert.equal(sent.length, 1);
    const reply = sent[0]!;
    assert.equal(reply.to_user_id, 'owner');
    assert.equal(reply.context_token, 'private-context');
    assert.deepEqual(reply.item_list.map(item => item.type), [sample.type]);
    const item = reply.item_list[0]!;
    const media = (sample.kind === 'image' ? item.image_item : item.video_item)!.media;
    assert.equal(media.encrypt_query_param, 'private-destination');
    const raw = Buffer.from(media.aes_key, 'base64');
    const replyKey = raw.length === 16 ? raw : Buffer.from(raw.toString('ascii'), 'hex');
    assert.ok(!replyKey.equals(key));
    assert.ok(replyKey.toString('hex') === ticket.aeskey);
    const decipher = createDecipheriv('aes-128-ecb', replyKey, null);
    assert.deepEqual(Buffer.concat([decipher.update(uploads[0]!), decipher.final()]), original);
  } finally {
    await mf.dispose();
  }
});
