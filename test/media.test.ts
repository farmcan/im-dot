import assert from 'node:assert/strict';
import { createCipheriv, createDecipheriv, createHash } from 'node:crypto';
import test from 'node:test';
import { captureMedia, readMedia, uploadMedia } from '../src/media';

const cdn = 'https://novac2c.cdn.weixin.qq.com/c2c/';
const query = { encrypt_query_param: 'token+/' };
const rawKey = Buffer.alloc(16, 35);
const encrypted = { ...query, aes_key: rawKey.toString('base64'), encrypt_type: 1 };
const source = { type: 2, image_item: { media: query } };
const limit = 3 * 1024 * 1024;

// Tiny synthetic fixtures, generated once with ffmpeg lavfi color (16x16, two frames for video).
const samples = [
  { mime: 'image/png', data: 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAACXBIWXMAAAABAAAAAQBPJcTWAAAAGUlEQVR4nGNkYPjLQApgIUn1qIZRDUNKAwBmBgE7sGyA7wAAAABJRU5ErkJggg==' },
  { mime: 'image/jpeg', data: '/9j/4AAQSkZJRgABAgAAAQABAAD//gAQTGF2YzYyLjExLjEwMAD/2wBDAAgEBAQEBAUFBQUFBQYGBgYGBgYGBgYGBgYHBwcICAgHBwcGBgcHCAgICAkJCQgICAgJCQoKCgwMCwsODg4RERT/xABMAAEBAAAAAAAAAAAAAAAAAAAABwEBAQAAAAAAAAAAAAAAAAAABQcQAQAAAAAAAAAAAAAAAAAAAAARAQAAAAAAAAAAAAAAAAAAAAD/wAARCAAQABADASIAAhEAAxEA/9oADAMBAAIRAxEAPwCOAL+Kf//Z' },
  { mime: 'video/mp4', data: 'AAAAIGZ0eXBpc29tAAACAGlzb21pc282aXNvMm1wNDEAAAMsbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAAAAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAi90cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAHLbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAAABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABdm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAATZzdGJsAAAA6nN0c2QAAAAAAAAAAQAAANptcDR2AAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABE0xhdmM2Mi4xMS4xMDAgbXBlZzQAAAAAAAAAAAAAAAAAGP//AAAAYGVzZHMAAAAAA4CAgE8AAQAEgICAQSARAAAAAAMNQAADDUAFgICALwAAAbABAAABtYkTAAABAAAAASAAxI2IABUAhAIUYwAAAbJMYXZjNjIuMTEuMTAwBoCAgAECAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAADDUAAAw1AAAAAEHN0dHMAAAAAAAAAAAAAABBzdHNjAAAAAAAAAAAAAAAUc3RzegAAAAAAAAAAAAAAAAAAABBzdGNvAAAAAAAAAAAAAAAobXZleAAAACB0cmV4AAAAAAAAAAEAAAABAAAAAAAAAAAAAAAAAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2Mi4zLjEwMAAAAHhtb29mAAAAEG1maGQAAAAAAAAAAQAAAGB0cmFmAAAAJHRmaGQAAAA5AAAAAQAAAAAAAANMAAAgAAAAABQBAQAAAAAAFHRmZHQBAAAAAAAAAAAAAAAAAAAgdHJ1bgAAAgUAAAACAAAAgAIAAAAAAAAUAAAABwAAACNtZGF0AAABswAQBwAAAbYWBRgqG2B4Ba8AAAG2XwI3AAAAQ21mcmEAAAArdGZyYQEAAAAAAAABAAAAAAAAAAEAAAAAAAAAAAAAAAAAAANMAQEBAAAAEG1mcm8AAAAAAAAAQw==' },
];

for (const { mime, data } of samples) test('iLink re-uploads original bytes using a fresh ticket: ' + mime, async t => {
  const original = Buffer.from(data, 'base64');
  const cipher = createCipheriv('aes-128-ecb', rawKey, null);
  const incoming = Buffer.concat([cipher.update(original), cipher.final()]);
  const video = mime === 'video/mp4';
  const item = video ? { type: 5, video_item: { media: encrypted } }
    : { type: 2, image_item: { aeskey: rawKey.toString('hex'), media: query, unrelated: 'ignored' } };
  const ref = captureMedia(item);
  assert.ok(ref);
  assert.deepEqual(Object.keys(ref).sort(), ['key', 'kind', 'url']);
  assert.equal(ref.url, cdn + 'download?encrypted_query_param=token%2B%2F');
  let ticket: Record<string, unknown> = {};
  let upload: Buffer | undefined;
  const calls: [string, string | undefined][] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    calls.push([String(url), options.redirect]);
    if (!options.body) return new Response(incoming);
    upload = Buffer.from(options.body as Uint8Array);
    return new Response(null, { headers: { 'x-encrypted-param': 'receipt' } });
  });
  assert.deepEqual(await readMedia(JSON.parse(JSON.stringify(ref))), { mimeType: mime, data });
  const sent = await uploadMedia(ref, 'me', async payload => {
    ticket = payload;
    return { ret: 0, upload_param: 'ticket+' };
  });
  assert.deepEqual(calls, [[ref.url, 'manual'], [ref.url, 'manual'],
    [cdn + 'upload?encrypted_query_param=ticket%2B&filekey=' + ticket.filekey, 'manual']]);
  assert.equal(ticket.to_user_id, 'me');
  assert.equal(ticket.rawsize, original.length);
  assert.equal(ticket.rawfilemd5, createHash('md5').update(original).digest('hex'));
  assert.equal(ticket.media_type, video ? 2 : 1);
  assert.ok(upload);
  assert.equal(ticket.filesize, upload.length);
  assert.equal(sent.type, video ? 5 : 2);
  const outgoing = captureMedia(sent);
  assert.equal(outgoing?.url, cdn + 'download?encrypted_query_param=receipt');
  assert.equal(outgoing.key, ticket.aeskey);
  assert.notEqual(outgoing.key, ref.key);
  const decoder = createDecipheriv('aes-128-ecb', Buffer.from(String(outgoing.key), 'hex'), null);
  assert.deepEqual(Buffer.concat([decoder.update(upload), decoder.final()]), original);
});

test('reject invalid keys, oversized media, mismatched CDN host or operation and unsupported item types', () => {
  for (const full_url of ['https://other.invalid/c2c/download?x', cdn + 'upload?x', cdn + 'x/../download?x',
    cdn + 'download?x#frag', cdn + 'download?x\n', cdn + 'download']) {
    assert.equal(captureMedia({ type: 2, image_item: { media: { ...query, full_url } } }), null);
  }
  for (const item of [null, source.image_item, { ...source, type: 4 },
    { type: 2, image_item: { media: query, mid_size: limit + 17 } },
    { type: 5, video_item: { media: query } },
    { type: 5, video_item: { media: { ...encrypted, aes_key: 'bad' } } },
    { type: 2, image_item: { media: { ...query, encrypt_type: 1 } } },
    { type: 2, image_item: { media: { ...query, aes_key: Buffer.alloc(32, 0xe1).toString('base64') } } },
  ]) assert.equal(captureMedia(item), null);
});

test('revalidate stored refs, stream cap, signatures, redirects and error privacy', async t => {
  const ref = captureMedia(source)!;
  let next: () => Response = () => { throw new Error('secret-query'); };
  const mock = t.mock.method(globalThis, 'fetch', async () => next());
  await assert.rejects(readMedia({ ...ref, url: 'https://invalid.test/' }), /^Error: media_unavailable$/);
  assert.equal(mock.mock.callCount(), 0);
  await assert.rejects(readMedia(ref), /^Error: media_unavailable$/);
  const png = Buffer.from(samples[0].data, 'base64');
  let cancelled = false;
  next = () => new Response(new ReadableStream({
    start(c) { c.enqueue(png); c.enqueue(new Uint8Array(limit)); }, cancel() { cancelled = true; },
  }));
  await assert.rejects(readMedia(ref), /media_unavailable/);
  assert.ok(cancelled);
  for (const response of [new Response(png, { status: 302 }), new Response('not a picture'),
    new Response(Buffer.from(samples[2].data, 'base64')), new Response(png, { headers: { 'Content-Length': String(limit + 1) } })]) {
    next = () => response;
    await assert.rejects(readMedia(ref), /media_unavailable/);
  }
  next = () => new Response(png);
  assert.equal((await readMedia(ref)).mimeType, 'image/png');
  await assert.rejects(uploadMedia(ref, 'me', async () => ({ upload_full_url: 'https://elsewhere.test/?x' })), /media_upload_failed/);
  await assert.rejects(uploadMedia(ref, 'me', async () => ({ upload_param: 'x', ret: -1 })), /media_upload_failed/);
  await assert.rejects(uploadMedia(ref, 'me', async () => ({ upload_param: 'x' })), /media_upload_failed/);
  await assert.rejects(uploadMedia(ref, 'me', async () => {
    next = () => new Response(null, { status: 307, headers: {
      location: 'https://elsewhere.test/', 'x-encrypted-param': 'receipt' } });
    return { upload_param: 'ticket' };
  }), /media_upload_failed/);
});
