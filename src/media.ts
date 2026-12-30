/**
 * iLink CDN wire format only (MIT, see THIRD_PARTY_NOTICES.md).
 * References: cd233ljx/wechat-dot-bridge@3a7595d wechat_dot_bridge/media.py,
 * Arcueid77/dot-weixin-bridge@bb21beb src/media.js and
 * Eric-Zhang1111/dot-wechat-ilink-skill@4c5c6a8 assets/media.mjs.
 */
import { Buffer } from 'node:buffer';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const CDN = 'https://novac2c.cdn.weixin.qq.com/c2c/';
const LIMIT = 3 * 1024 * 1024;
const HEX = /^[a-f0-9]{32}$/i;

// Private binding state only. Never accept these fields from MCP or return them in errors.
export type MediaRef = Readonly<{ kind: 'image' | 'video'; url: string; key: string | null }>;
function requireMedia(ok: unknown): asserts ok {
  if (!ok) throw new Error('invalid_media');
}
function record(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x);
}
function ascii(x: unknown, max = 8192): x is string {
  return typeof x === 'string' && x.length > 0 && x.length <= max && /^[!-~]+$/.test(x);
}
function endpoint(action: 'download' | 'upload', full: unknown, param?: unknown, filekey?: string) {
  const prefix = CDN + action + '?';
  if (full == null || full === '') {
    requireMedia(ascii(param));
    full = prefix + 'encrypted_query_param=' + encodeURIComponent(param) + (filekey ? '&filekey=' + filekey : '');
  }
  requireMedia(ascii(full, 16384) && full.startsWith(prefix) && full.length > prefix.length && !/[#\\]/.test(full));
  return full;
}

// The wire size can include up to one block of padding.
export function oversizedMedia(item: unknown): boolean {
  if (!record(item) || (item.type !== 2 && item.type !== 5)) return false;
  const body = item.type === 2 ? item.image_item : item.video_item;
  if (!record(body)) return false;
  const size = item.type === 2 ? body.mid_size : body.video_size;
  return typeof size === 'number' && size > LIMIT + 16;
}

export function captureMedia(item: unknown): MediaRef | null {
  if (!record(item) || (item.type !== 2 && item.type !== 5)) return null;
  const kind = item.type === 2 ? 'image' : 'video';
  const body = item[kind + '_item'];
  if (!record(body) || !record(body.media)) return null;
  const media = body.media;
  const size = kind === 'image' ? body.mid_size : body.video_size;
  if (size != null && (typeof size !== 'number' || !Number.isSafeInteger(size) || size < 0 || oversizedMedia(item))) return null;
  try {
    const url = endpoint('download', media.full_url, media.encrypt_query_param);
    let key: string | null = null;
    if (kind === 'image' && body.aeskey != null && body.aeskey !== '') {
      requireMedia(typeof body.aeskey === 'string' && HEX.test(body.aeskey));
      key = body.aeskey;
    } else if (media.aes_key != null && media.aes_key !== '') {
      requireMedia(ascii(media.aes_key, 44));
      const bytes = Buffer.from(media.aes_key, 'base64');
      requireMedia(bytes.toString('base64') === media.aes_key);
      key = bytes.toString(bytes.length === 16 ? 'hex' : 'latin1');
      requireMedia(HEX.test(key));
    } else if (kind === 'video' || media.encrypt_type === 1) return null;
    return { kind, url, key };
  } catch { return null; }
}

// Check signatures and basic structure. This is not a decode or transcoding step.
function identify(bytes: Buffer, kind: MediaRef['kind']) {
  requireMedia(bytes.length > 0 && bytes.length <= LIMIT);
  if (kind === 'video') {
    requireMedia(bytes.length >= 32 && bytes.toString('latin1', 4, 8) === 'ftyp' &&
      /^(iso[m2-9]|mp4[12]|avc1|hvc1|M4V |dash|MSNV)$/.test(bytes.toString('latin1', 8, 12)) &&
      bytes.readUInt32BE(0) >= 16 && bytes.readUInt32BE(0) <= bytes.length &&
      bytes.includes('moov') && bytes.includes('vide') && bytes.includes('mdat'));
    return 'video/mp4';
  }
  if (bytes.length >= 45 && bytes.subarray(0, 16).equals(Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex')) &&
      bytes.subarray(-12).equals(Buffer.from('0000000049454e44ae426082', 'hex'))) {
    const w = bytes.readUInt32BE(16), h = bytes.readUInt32BE(20);
    requireMedia(w > 0 && h > 0 && w <= 8192 && h <= 8192 && w * h <= 16777216);
    return 'image/png';
  }
  requireMedia(bytes.length >= 12 && bytes.readUInt16BE(0) === 0xffd8 && bytes[2] === 0xff &&
    bytes.readUInt16BE(bytes.length - 2) === 0xffd9 && bytes.includes(Buffer.from([0xff, 0xda])));
  return 'image/jpeg';
}

async function download(ref: MediaRef) {
  const { kind, url, key } = ref;
  requireMedia((kind === 'image' || kind === 'video') && ((key === null && kind === 'image') ||
    (typeof key === 'string' && HEX.test(key))));
  const response = await fetch(endpoint('download', url), { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  const reader = response.body?.getReader();
  requireMedia(reader);
  const cap = key ? LIMIT + 16 : LIMIT;
  let length = 0;
  const raw = Buffer.alloc(cap);
  try {
    requireMedia(response.status === 200 && Number(response.headers.get('content-length')) <= cap);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      requireMedia(length + value.byteLength <= cap);
      raw.set(value, length);
      length += value.byteLength;
    }
  } finally { await reader.cancel().catch(() => {}); }
  let bytes = raw.subarray(0, length);
  if (key) {
    const cipher = createDecipheriv('aes-128-ecb', Buffer.from(key, 'hex'), null);
    bytes = Buffer.concat([cipher.update(bytes), cipher.final()]);
  }
  return { bytes, kind, mimeType: identify(bytes, kind) };
}

export async function readMedia(ref: MediaRef): Promise<{ mimeType: string; data: string }> {
  try {
    const { bytes, mimeType } = await download(ref);
    return { mimeType, data: bytes.toString('base64') };
  } catch { throw new Error('media_unavailable'); }
}

// Owner and ref must come from the same authenticated inbound message. No arbitrary file input.
export async function uploadMedia(ref: MediaRef, owner: string,
  requestUpload: (payload: Record<string, unknown>) => Promise<Record<string, unknown>>,
): Promise<Record<string, unknown>> {
  try {
    requireMedia(ascii(owner, 512));
    const { bytes, kind } = await download(ref);
    // The CDN requires a new AES-128-ECB key plus an MD5 wire checksum for each upload.
    const key = randomBytes(16), filekey = randomBytes(16).toString('hex');
    const cipher = createCipheriv('aes-128-ecb', key, null);
    const body = Buffer.concat([cipher.update(bytes), cipher.final()]);
    const ticket = await requestUpload({
      filekey, media_type: kind === 'image' ? 1 : 2, to_user_id: owner,
      rawsize: bytes.length, rawfilemd5: createHash('md5').update(bytes).digest('hex'),
      filesize: body.length, no_need_thumb: true, aeskey: key.toString('hex'),
    });
    requireMedia((ticket.ret === undefined || ticket.ret === 0) && (ticket.errcode === undefined || ticket.errcode === 0));
    const url = endpoint('upload', ticket.upload_full_url, ticket.upload_param, filekey);
    const response = await fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/octet-stream' },
      redirect: 'manual', signal: AbortSignal.timeout(20000) });
    await response.body?.cancel().catch(() => {});
    const receipt = response.headers.get('x-encrypted-param');
    requireMedia(response.status === 200 && ascii(receipt));
    const media = { encrypt_query_param: receipt, aes_key: Buffer.from(key.toString('hex')).toString('base64'), encrypt_type: 1 };
    return kind === 'image'
      ? { type: 2, image_item: { media, mid_size: body.length } }
      : { type: 5, video_item: { media, video_size: body.length } };
  } catch { throw new Error('media_upload_failed'); }
}
