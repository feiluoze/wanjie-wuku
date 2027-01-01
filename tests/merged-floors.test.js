import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './mvu-fixture.js';
import {createPower,importBook} from '../src/core.js';
import {groupedReader,reviewHistory} from '../src/archive-history.js';
import {requestSlice,normalizeArchiveRange} from '../src/archive-scope.js';

const response=sources=>({changes:[],message:'',floorReviews:sources.map(({index})=>({sourceIndex:index,status:'reviewed',changeCount:0}))});
test('character cap, count cap and invalid settings',()=>{
 const sources=Array.from({length:6},(_,index)=>({index,content:'文'.repeat(1900)}));
 assert.equal(requestSlice(sources,{}).length,3);
 assert.equal(requestSlice(sources,{archiveReadRange:normalizeArchiveRange({mode:'recent',mergeChars:4000,mergeCount:5})}).length,2);
 assert.throws(()=>normalizeArchiveRange({mode:'recent',mergeCount:13}));
});
test('missing reports halve the group before staging, preserving chronological source IDs',async()=>{
 const sources=[1,3,5,7].map(index=>({index,content:'剧情'})),calls=[];
 const read=groupedReader(sources,{archiveReadRange:{mergeCount:4}},async part=>{
   calls.push(part.length);
   const data=response(part);
   if(part.length===4)data.floorReviews.pop();
   data.changes=part.map(s=>({sourceIndex:s.index})).reverse();
   for(const r of data.floorReviews)r.changeCount=1;
   return {data};
 },()=>{});
 const out=await reviewHistory(sources,read);
 assert.deepEqual(calls,[4,2,2]);
 assert.deepEqual(out.data.changes.map(c=>c.sourceIndex),[1,3,5,7]);
});
for(const mode of ['manual','auto','combined'])test(mode+' merges character replies, skipping player inputs',async()=>{
 const f=fixture(),calls=[];
 f.app.settings.mode='st'; f.app.ui.showArchiveReview=()=>{};
 for(let i=1;i<4;i++)f.ctx.chat.push({is_user:true,mes:'继续'},{is_user:false,mes:'第'+i+'段新的剧情已经完成。'});
 await f.store.transact(s=>{
   if(mode==='combined'){
     const other=createPower(importBook({entries:{2:{comment:'另一能力',content:'记录剧情中明确完成的另一类成果。'}}},'自编规则')[0]);
     s.powers[other.id]=other;
   }
   for(const p of Object.values(s.powers))Object.assign(p,{autoArchiveReview:true,autoArchiveSave:true,autoArchiveStart:0,archiveAuto:{every:4,context:0,combine:mode==='combined'}});
 });
 f.app.model.request=async prompt=>{
   const {sources,entries}=JSON.parse(prompt.user);
   calls.push(sources.map(s=>s.index));
   const data=response(sources);
   return JSON.stringify(entries?{entry1:data,entry2:data}:data);
 };
 if(mode==='manual')await f.app.reviewArchives({rescan:true});
 else {
   f.app.schedulePlayerReview('normal');clearTimeout(f.app.playerReviewTimer);f.app.playerReviewTimer=null;
   await f.app.runPlayerReview();
 }
 assert.deepEqual(calls,[[0,2,4],[6]]);
 if(mode!=='manual')for(const p of Object.values(f.store.read().powers))assert.equal(p.archiveReviewed.length,4);
});
