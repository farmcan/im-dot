import { readMedia as download, uploadMedia, type MediaRef } from './media';
import { EventStore } from './event-store';
import {sha256,type OAuthGrant} from './oauth-crypto';
import type { EventSubscribeParams, EventUnsubscribeParams } from './events';
import { DurableObject } from 'cloudflare:workers';
import { WeixinClient, WeixinError, validateWeixinBaseUrl } from './weixin';

type Binding = { token:string; baseUrl:string; owner:string; generation:string; cursor:string };
type Login = { id:string; awaitingPIN?:boolean; pollOrigin?:string; qrcode?:string; qrContent?:string; expires:number };
type Row = { id:string; sender:string; text:string; context:string; state:string; reply:string|null; client_id:string|null; created:number };
const CREATE_MESSAGES = 'CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY,sender TEXT,text TEXT,context TEXT,state TEXT,reply TEXT,client_id TEXT,created INTEGER)';
// Keep private CDN descriptors out of tool results, events, and diagnostic rows.
const CREATE_MEDIA = 'CREATE TABLE IF NOT EXISTS media (id TEXT PRIMARY KEY, refs TEXT NOT NULL)';
const MAX_AGE = 24 * 60 * 60 * 1000;
const SESSION_PAUSE = 60 * 60 * 1000;
export class WeixinAccount extends DurableObject<Env> {
 constructor(ctx:DurableObjectState, env:Env) {
  super(ctx,env);
  ctx.storage.sql.exec(CREATE_MESSAGES);
  ctx.storage.sql.exec(CREATE_MEDIA);
  this.finishInterrupted();
 }
 // A restarted object cannot know whether a previously reserved send reached
 // Weixin. Keep its deduplication record, without retaining the message body.
 private finishInterrupted() {
  this.ctx.storage.transactionSync(()=>{
   this.ctx.storage.sql.exec("DELETE FROM media WHERE id IN (SELECT id FROM messages WHERE state='sending')");
   this.ctx.storage.sql.exec("UPDATE messages SET state='uncertain',text='',context='' WHERE state='sending'");
  });
 }
 private cleanExpired() {
  const cutoff=Date.now()-MAX_AGE;
  this.ctx.storage.transactionSync(()=>{
   this.ctx.storage.sql.exec('DELETE FROM media WHERE id IN (SELECT id FROM messages WHERE created <= ?)',cutoff);
   this.ctx.storage.sql.exec("DELETE FROM messages WHERE created <= ? AND state='pending'",cutoff);
   this.ctx.storage.sql.exec("UPDATE messages SET text='',context='' WHERE created <= ? AND state='sending' AND (text!='' OR context!='')",cutoff);
  });
 }
 private async pausedUntil() {
  const until=await this.ctx.storage.get<number>('pausedUntil');
  return until && until>Date.now() ? until : null;
 }
 private async schedulePause(until:number) {
  // Continue expiring private data even during the one-hour iLink pause.
  const oldest=this.ctx.storage.sql.exec<{created:number|null}>("SELECT MIN(created) AS created FROM messages WHERE state='pending'").one().created;
  await this.ctx.storage.setAlarm(oldest===null ? until : Math.min(until,oldest+MAX_AGE));
 }
 private events() { return new EventStore(this.ctx,(this.env.CALLBACK_HOSTS ?? '').split(',').map(x=>x.trim()).filter(Boolean)); }
 async subscribe(params:EventSubscribeParams,oauthGrant?:string) { return this.events().subscribe(params,oauthGrant); }
 async setOAuthGrant(grant:OAuthGrant|null) {
  return this.ctx.blockConcurrencyWhile(async()=>{
   const old=await this.ctx.storage.get<OAuthGrant|null>('oauthGrant');
   if(grant && old?.id===grant.id)return;
   this.events();
   this.ctx.storage.transactionSync(()=>{
    this.ctx.storage.sql.exec('DELETE FROM subscriptions');
    this.ctx.storage.sql.exec('DELETE FROM outbox');
    this.ctx.storage.sql.exec('DELETE FROM event_revisions');
   });
   await this.ctx.storage.put('oauthGrant',grant);
   const binding=await this.ctx.storage.get<Binding>('binding');
   if(binding){
    this.finishInterrupted();
    await this.ctx.storage.put('binding',{...binding,generation:crypto.randomUUID()});
    await this.ctx.storage.setAlarm(Date.now()+1000);
   }
  });
 }
 async unsubscribe(params:EventUnsubscribeParams) { return this.events().unsubscribe(params); }
 async startLogin() {
  // Reserve before network I/O. A second request must not replace an in-flight QR.
  const id=crypto.randomUUID();
  const reservation=await this.ctx.blockConcurrencyWhile(async()=>{
   if(await this.ctx.storage.get('binding'))return 'Disconnect before rebinding';
   const existing=await this.ctx.storage.get<Login>('login');
   if(existing && existing.expires>Date.now()){
    if(existing.qrContent)return {qrcode_img_content:existing.qrContent};
    return 'Login already pending';
   }
   await this.ctx.storage.put('login',{id,expires:Date.now()+300000} satisfies Login);
   return null;
  });
  if(typeof reservation==='string')throw new Error(reservation);
  if(reservation)return reservation;
  try {
   const result=await new WeixinClient().createLogin();
   const committed=await this.ctx.blockConcurrencyWhile(async()=>{
    const current=await this.ctx.storage.get<Login>('login');
    if(current?.id!==id || current.expires<Date.now())return null;
    await this.ctx.storage.put('login',{...current,qrcode:result.qrcode,qrContent:result.qrcode_img_content});
    return {qrcode_img_content:result.qrcode_img_content};
   });
   if(!committed)throw new Error('Login cancelled or expired');
   return committed;
  }catch(error){
   await this.ctx.blockConcurrencyWhile(async()=>{
    if((await this.ctx.storage.get<Login>('login'))?.id===id)await this.ctx.storage.delete('login');
   });
   throw error;
  }
 }
 async pollLogin(pin?:string) {
  const login=await this.ctx.storage.get<Login>('login');
  if(!login || login.expires<Date.now())return {status:'expired'};
  if(!login.qrcode)return {status:'preparing'};
  if (pin !== undefined && !login.awaitingPIN) return {status:'pin_not_requested'};
  const result=await new WeixinClient({baseUrl:login.pollOrigin}).pollLogin(login.qrcode,pin);
  if(result.status==='confirmed' && (!result.bot_token || !result.ilink_user_id))throw new Error('Incomplete login response');
  const baseUrl=result.status==='confirmed'?validateWeixinBaseUrl(result.baseurl ?? 'https://ilinkai.weixin.qq.com'):undefined;
  return this.ctx.blockConcurrencyWhile(async()=>{
   const current=await this.ctx.storage.get<Login>('login');
   if(current?.id!==login.id || current.expires<Date.now())return {status:'cancelled'};
   if(result.status.endsWith('need_verifycode')){
    await this.ctx.storage.put('login',{...current,awaitingPIN:true});
   } else if(result.status==='scaned_but_redirect' && result.redirect_host) {
    const pollOrigin=validateWeixinBaseUrl('https://'+result.redirect_host);
    await this.ctx.storage.put('login',{...current,pollOrigin,awaitingPIN:false});
   } else if(result.status==='expired'||result.status==='verify_code_blocked'){
    await this.ctx.storage.delete('login');
   } else if(result.status==='confirmed'){
    if(await this.ctx.storage.get('binding'))return {status:'cancelled'};
    const binding:Binding={token:result.bot_token!,owner:result.ilink_user_id!,baseUrl:baseUrl!,generation:crypto.randomUUID(),cursor:''};
    await this.ctx.storage.put('binding',binding);
    await this.ctx.storage.delete('login');
    await this.ctx.storage.setAlarm(Date.now()+1000);
   }
   return {status:result.status};
  });
 }
 async recordCallbackAttempt(hostname:string) {
  // Never accept a URL, path, query, port, or signing material into diagnostics.
  const safe=hostname.length<=253 && hostname.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
  await this.ctx.storage.put('lastCallbackAttempt',{hostname:safe?hostname:null,at:new Date().toISOString()});
 }
 async getCallbackDiagnostics() {
  const messageCounts={pending:0,sending:0,sent:0,uncertain:0};
  for(const row of this.ctx.storage.sql.exec<{state:string;n:number}>('SELECT state,COUNT(*) AS n FROM messages GROUP BY state').toArray()){
   if(Object.hasOwn(messageCounts,row.state))messageCounts[row.state as keyof typeof messageCounts]=row.n;
  }
  return {accountCodeRevision:'message-diagnostics-v3',lastCallbackAttempt:await this.ctx.storage.get('lastCallbackAttempt')??null,messageCounts,lastNonEmptyBatch:await this.ctx.storage.get('lastNonEmptyBatch')??null};
 }
 async status(includeDiagnostics=false) {
  const b=await this.ctx.storage.get<Binding>('binding');
  return {...(includeDiagnostics?{lastCallbackAttempt:await this.ctx.storage.get('lastCallbackAttempt')??null}:{}),...await this.events().summary(),connected:!!b,pausedUntil:await this.pausedUntil(),pending:this.ctx.storage.sql.exec<{n:number}>("SELECT COUNT(*) AS n FROM messages WHERE state='pending' AND created>?",Date.now()-MAX_AGE).one().n,lastPoll:await this.ctx.storage.get('lastPoll') ?? null,lastError:await this.ctx.storage.get('lastError') ?? null};
 }
 async alarm() {
  const grant=await this.ctx.storage.get<OAuthGrant>('oauthGrant');
  if(grant && (grant.expires<=Date.now() || grant.ownerHash!==await sha256(this.env.BRIDGE_TOKEN ?? '')))await this.setOAuthGrant(null);
  const b=await this.ctx.blockConcurrencyWhile(async()=>{
   const binding=await this.ctx.storage.get<Binding>('binding');
   if(!binding)return;
   this.cleanExpired();
   const until=await this.pausedUntil();
   if(until){await this.schedulePause(until);return;}
   await this.ctx.storage.setAlarm(Date.now()+45000);
   return binding;
  });
  if(!b)return;
  let delay=1000;
  try {
   const updates=await new WeixinClient({token:b.token,baseUrl:b.baseUrl,timeoutMs:25000}).getUpdates(b.cursor,undefined,b.owner);
   await this.ctx.blockConcurrencyWhile(async()=>{
    const active=await this.ctx.storage.get<Binding>('binding');
    if(active?.generation!==b.generation)return;
    // Storage writes and validation are gated together; disconnect cannot interleave
    // between validating this binding and committing a cursor from its network call.
    const events=this.events();
    const invalid=updates.invalidMessages ?? 0;
    const batch={at:new Date().toISOString(),total:updates.msgs.length+invalid,accepted:0,inserted:0,duplicates:0,skipped:{type:0,owner:0,id:0,context:0,no_text:0,invalid}};
    this.ctx.storage.transactionSync(()=>{
     for(const msg of updates.msgs){
      if(msg.message_type!==1 || msg.group_id){batch.skipped.type++;continue;}
      if(msg.from_user_id!==b.owner){batch.skipped.owner++;continue;}
      if(!msg.message_id){batch.skipped.id++;continue;}
      if(!msg.context_token){batch.skipped.context++;continue;}
      const items=msg.item_list ?? [];
      const refs=items.flatMap(i=>i.attachment ? [i.attachment] : []).slice(0,4);
      const caption=items.filter(i=>i.type===1).map(i=>i.text_item?.text ?? '').join('\n');
      // Preserve a reply target even for media-only messages we cannot fetch.
      // Rejected items have neither an attachment index nor any CDN credentials.
      const markers=new Set(refs.map((r,index)=>'['+r.kind+' '+index+']'));
      for(const item of items)if(item.unavailable){
       const kind=item.type===2?'图片':'视频';
       markers.add('['+kind+'不可用，'+(item.unavailable==='too_large'?'超过 3 MiB 上限':'附件信息无效')+']');
      }
      const text=[...markers,caption].filter(Boolean).join(' ');
      if(!text.trim()){batch.skipped.no_text++;continue;}
      batch.accepted++;
      const inserted=this.ctx.storage.sql.exec("INSERT OR IGNORE INTO messages VALUES(?,?,?,?,'pending',NULL,NULL,?) RETURNING id",msg.message_id,msg.from_user_id,text.slice(0,16000),msg.context_token,Date.now()).toArray();
      if(inserted.length && refs.length)this.ctx.storage.sql.exec(
       'INSERT INTO media(id,refs) VALUES(?,?)',msg.message_id,JSON.stringify(refs));
      if(inserted.length)batch.inserted++;else batch.duplicates++;
      if(inserted.length)events.enqueue({messageId:msg.message_id},Date.now());
     }
    });
    if(batch.total>0)await this.ctx.storage.put('lastNonEmptyBatch',batch);
    await this.ctx.storage.put('binding',{...active,cursor:updates.get_updates_buf});
    await this.ctx.storage.put('lastPoll',Date.now());await this.ctx.storage.delete(['lastError','pausedUntil']);
   });
  }catch(error){
   if(!(error instanceof WeixinError && error.code==='timeout')){
    delay=30000;
    await this.ctx.blockConcurrencyWhile(async()=>{
     if((await this.ctx.storage.get<Binding>('binding'))?.generation!==b.generation)return;
     const code=error instanceof WeixinError ? error.code : 'poll_failed';
     await this.ctx.storage.put('lastError',code);
     if(code==='api_-14')await this.ctx.storage.put('pausedUntil',Date.now()+SESSION_PAUSE);
    });
   }
  }finally{
   if((await this.ctx.storage.get<Binding>('binding'))?.generation===b.generation && !await this.pausedUntil())await this.events().flush();
   await this.ctx.blockConcurrencyWhile(async()=>{
    if((await this.ctx.storage.get<Binding>('binding'))?.generation!==b.generation)return;
    const until=await this.pausedUntil();
    if(until)await this.schedulePause(until);
    else await this.ctx.storage.setAlarm(Date.now()+delay);
   });
  }
 }
 private references(id:string): MediaRef[] {
  const match=this.ctx.storage.sql.exec<{refs:string}>('SELECT refs FROM media WHERE id=?',id).toArray()[0];
  return match ? JSON.parse(match.refs) : [];
 }
 private attachment(row:Row,index:number) {
  return Number.isInteger(index) && index>=0 && row.created>Date.now()-MAX_AGE ? this.references(row.id)[index] : undefined;
 }
 async readMedia(messageId:string,index:number) {
  // Throwing a business error inside blockConcurrencyWhile resets the whole
  // object, including unrelated in-flight replies. Raise it after releasing the gate.
  const selected=await this.ctx.blockConcurrencyWhile(async()=>{
   const b=await this.ctx.storage.get<Binding>('binding');
   const row=this.ctx.storage.sql.exec<Row>("SELECT * FROM messages WHERE id=? AND state='pending'",messageId).toArray()[0];
   if(!b||!row||row.sender!==b.owner)return;
   const ref=this.attachment(row,index);
   if(ref)return {generation:b.generation,ref,created:row.created};
  });
  if(!selected)throw new Error('Attachment unavailable');
  const media=await download(selected.ref);
  if((await this.ctx.storage.get<Binding>('binding'))?.generation!==selected.generation || selected.created<=Date.now()-MAX_AGE)throw new Error('Attachment unavailable');
  return media;
 }
 async receive(waitSeconds:number) {
  const deadline=Date.now()+Math.max(0,Math.min(20,waitSeconds))*1000;
  do {
   const rows=this.ctx.storage.sql.exec<Row>("SELECT * FROM messages WHERE state='pending' AND created>? ORDER BY created LIMIT 20",Date.now()-MAX_AGE).toArray();
   if(rows.length || Date.now()>=deadline)return {messages:rows.map(r=>{
    const attachments=this.references(r.id).map(({kind},index)=>({index,kind}));
    return {messageId:r.id,senderId:r.sender,text:r.text,...(attachments.length?{attachments}:{})};
   }),delivery:'at-least-once-until-replied'};
   await new Promise(resolve=>setTimeout(resolve,Math.min(500,deadline-Date.now())));
  }while(true);
 }
 async reply(messageId:string,text:string) {
  if(!text.trim() || text.length>4000)throw new Error('Invalid reply');
  return this.send(messageId,{text});
 }
 async replyMedia(messageId:string,index:number) {
  return this.send(messageId,{index});
 }
 private async send(messageId:string,reply:{text:string}|{index:number}) {
  const receipt=await sha256(JSON.stringify(reply));
  const reservation=await this.ctx.blockConcurrencyWhile(async()=>{
   const b=await this.ctx.storage.get<Binding>('binding');if(!b)return {kind:'error' as const,error:'Not connected'};
   const row=this.ctx.storage.sql.exec<Row>('SELECT * FROM messages WHERE id=?',messageId).toArray()[0];
   if(!row || row.sender!==b.owner)return {kind:'error' as const,error:'Message not found'};
   if(row.state==='sent'){
    if(row.reply!==receipt)return {kind:'error' as const,error:'Already replied with different text'};
    return {kind:'sent' as const};
   }
   if(row.state!=='pending')return {kind:'unknown' as const};
   if(row.created<=Date.now()-MAX_AGE)return {kind:'error' as const,error:'Message expired'};
   if(await this.pausedUntil())return {kind:'error' as const,error:'Weixin session paused'};
   const ref='index' in reply ? this.attachment(row,reply.index) : undefined;
   if('index' in reply && !ref)return {kind:'error' as const,error:'Attachment unavailable'};
   const clientId=crypto.randomUUID();
   this.ctx.storage.sql.exec("UPDATE messages SET state='sending',reply=?,client_id=? WHERE id=? AND state='pending'",receipt,clientId,messageId);
   // Persist the non-retryable reservation before any external send. Restarting
   // while sending is treated as unknown, never as permission to resend.
   await this.ctx.storage.sync();
   return {kind:'send' as const,b,row,clientId,ref};
  });
  if(reservation.kind==='error')throw new Error(reservation.error);
  if(reservation.kind==='sent')return {status:'sent',duplicateSuppressed:true};
  if(reservation.kind==='unknown')return {status:'outcome_unknown',retryAllowed:false};
  const {b,row,clientId,ref}=reservation;
  const client=new WeixinClient({token:b.token,baseUrl:b.baseUrl});
  const destination={toUserId:row.sender,contextToken:row.context,clientId};
  let sent=false;
  let submitted=false;
  try {
   if(ref){
    const item=await uploadMedia(ref,row.sender,async fields=>{
     const check=async()=>{if((await this.ctx.storage.get<Binding>('binding'))?.generation!==b.generation || row.created<=Date.now()-MAX_AGE)throw new Error('Binding changed');};
     await check();
     const ticket=await client.requestUpload(fields);
     await check();
     return ticket;
    });
    if((await this.ctx.storage.get<Binding>('binding'))?.generation!==b.generation || row.created<=Date.now()-MAX_AGE)throw new Error('Binding changed');
    submitted=true;
    await client.sendItem(destination,item);
   } else if('text' in reply){
    submitted=true;
    await client.sendText({...destination,text:reply.text});
   }
   sent=submitted;
  } catch { /* Only a pre-send failure can allow a different, explicit reply. */ }
  return this.ctx.blockConcurrencyWhile(async()=>{
   if((await this.ctx.storage.get<Binding>('binding'))?.generation!==b.generation)
    return {status:'outcome_unknown',retryAllowed:false,disconnected:true};
   if(!submitted){
    this.ctx.storage.sql.exec("UPDATE messages SET state='pending',reply=NULL,client_id=NULL WHERE id=? AND client_id=?",messageId,clientId);
    return {status:'attachment_unavailable',retryAllowed:false};
   }
   this.ctx.storage.transactionSync(()=>{
    this.ctx.storage.sql.exec("UPDATE messages SET state=?,text='',context='' WHERE id=? AND client_id=? AND state='sending'",sent?'sent':'uncertain',messageId,clientId);
    this.ctx.storage.sql.exec('DELETE FROM media WHERE id=?',messageId);
   });
   await this.ctx.storage.sync();
   return sent?{status:'sent'}:{status:'outcome_unknown',retryAllowed:false};
  });
 }
 async disconnect() {
  return this.ctx.blockConcurrencyWhile(async()=>{
   const grant=await this.ctx.storage.get<OAuthGrant|null>('oauthGrant');
   await this.ctx.storage.deleteAlarm();await this.ctx.storage.deleteAll();
   if(grant!==undefined)await this.ctx.storage.put('oauthGrant',grant);
   this.ctx.storage.sql.exec(CREATE_MESSAGES);
  this.ctx.storage.sql.exec(CREATE_MEDIA);
   return {connected:false};
  });
 }
}
