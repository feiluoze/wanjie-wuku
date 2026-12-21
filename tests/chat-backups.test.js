import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { ChatStore, scope } from '../src/host.js';
import { MODULE_ID, emptyState } from '../src/core.js';

const { IDBFactory } = createRequire(import.meta.url)('fake-indexeddb');
function setup() {
  const database = new IDBFactory(), items = new Map();
  const ctx = {userHandle:'one',characterId:1,chatId:'a',chatMetadata:{},chat:[]};
  const storageImpl = {
    get length(){return items.size;}, key:i=>[...items.keys()][i],
    getItem:k=>items.get(k), removeItem:k=>items.delete(k),
    setItem(){throw new DOMException('Full','QuotaExceededError');}
  };
  const open = () => new ChatStore({context:()=>ctx, database, storageImpl,lockManager:null});
  return {ctx,items,open,store:open()};
}

test('full localStorage, no server, new page recovers the latest chat',async()=>{
  const {ctx,store,open}=setup();
  const saved=await store.transact(s=>{s.syncCursor=7;});
  assert.equal(saved.save.indexed,true);
  ctx.chatMetadata={};
  const next=open();await next.loadBackup();
  assert.equal(next.read().syncCursor,7);
  ctx.chatId='b';ctx.chatMetadata={};await next.loadBackup();
  assert.notEqual(next.read().id,saved.state.id);
});

test('migration retains original on error and ignores other accounts',async()=>{
  const {ctx,store,items}=setup(), key=scope(ctx).key, name=store.backupKey({key});
  const state=emptyState();state.writeVersion=3;
  items.set(name,JSON.stringify({chatKey:key,state}));
  items.set(MODULE_ID+':chat:user:other|a','other');
  const put=store.backups.put.bind(store.backups);
  store.backups.put=async()=>{throw Error('aborted');};
  await store.migrateBackups();assert(items.has(name));
  store.backups.put=put;await store.migrateBackups();
  assert(!items.has(name));assert.equal(items.size,1);
  await store.loadBackup();assert.equal(store.read().id,state.id);
});

test('clean only confirmed copies of other chats of this account',async()=>{
  const {ctx,store}=setup();
  ctx.saveChat=async()=>{};
  ctx.getRequestHeaders=()=>({});
  store.fetchImpl=async()=>({ok:true,json:async()=>[{chat_metadata:ctx.chatMetadata}]});
  for(const id of ['a','b','c']){
    ctx.chatId=id;ctx.chatMetadata={};
    if(id==='b')delete ctx.saveChat;
    if(id==='c')ctx.saveChat=async()=>{};
    await store.transact(s=>{s.syncCursor=1;});
  }
  const before=await store.backupUsage();
  assert.equal(before.count,3);assert(before.bytes>0);
  const after=await store.backupUsage(true);
  assert.equal(after.removed,1);assert.equal(after.count,2);
  for(const id of ['b','c']){
    ctx.chatId=id;assert(await store.backups.read(scope(ctx).key));
  }
});
