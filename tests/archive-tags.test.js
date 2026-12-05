import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveReadText, validateState} from '../src/core.js';
import {normalizeArchiveRange} from '../src/archive-scope.js';
import {applyArchiveChanges, archivePrompt, archiveSources, normalizeArchiveBatch} from '../src/archive-review.js';
import {archiveBatchSources, createArchiveBatch} from '../src/archive-batch.js';
import {archiveContextCurrent} from '../src/archives.js';
import {fixture} from './mvu-fixture.js';

const dialogue = mes => ({mes,is_user:false,swipe_id:0});
const range = (tagMode,tagNames) => ({mode:'recent',recent:24,tagMode,tagNames});

test('tag modes handle repeated, nested and custom tags and preserve settlement evidence', () => {
  const raw = '旁白\n<STORY title="1 > 0">进城。</STORY>\n<summary>旧回顾<summary>下一段</summary>回顾结尾</summary>\n<角色状态>私有界面</角色状态>\n<MMLC-settle>取得工坊。</MMLC-settle>\n<WJWK-status>余额：5</WJWK-status>';
  const only = normalizeArchiveRange(range('only','story')).tagFilter;
  const skip = normalizeArchiveRange(range('skip','<summary>、角色状态')).tagFilter;
  const included = archiveReadText(raw,{readFilter:only});
  assert.match(included,/^进城。/);
  assert.doesNotMatch(included,/旁白|旧回顾|下一段|私有界面/);
  assert.match(included,/<MMLC-settle>/);
  assert.match(included,/<WJWK-status>/);
  const excluded = archiveReadText(raw,{readFilter:skip});
  assert.match(excluded,/旁白/);
  assert.doesNotMatch(excluded,/旧回顾|下一段|回顾结尾|私有界面/);
  assert.equal(archiveReadText('<story>标签未闭合', {readFilter:only}),'');
  const code = '`<summary>这是标签示例</summary>`';
  assert.equal(archiveReadText(code,{readFilter:skip}),code);
});

test('preview, automatic context, batch resume and stored source share the reading settings', async () => {
  const {ctx,app,store,power} = fixture();
  ctx.chat = [dialogue('<story>前文。</story><summary>旧回顾</summary>'),dialogue('<story>建成客栈。</story><summary>多余内容</summary>')];
  app.ui.showArchiveRange = () => {};
  let samples;
  app.ui.showArchiveTagPreview = value => { samples = value; };
  app.model.request = () => assert.fail('preview called the model');
  app.openArchiveRange(true);
  const values = range('only','story');
  app.previewArchiveTagRead({values});
  assert.deepEqual(samples.map(row => row.excerpt),['前文。','建成客栈。']);
  await app.saveArchiveRange({values});
  const state=store.read(), p=state.powers[power.id];
  const auto = archiveSources(ctx.chat,state,{...p,autoArchiveStart:1},{automatic:true});
  const payload = JSON.parse(archivePrompt(p,auto,ctx.chat,'',{automatic:true,state}).user);
  assert.equal(payload.sources[0].content,'建成客栈。');
  assert.equal(payload.context[0].content,'前文。');
  assert.doesNotMatch(JSON.stringify(payload.sources),/多余内容/);

  const plan=createArchiveBatch(ctx.chat,p.archiveReadRange,archiveReadText);
  const batch=archiveBatchSources(plan,ctx.chat,archiveReadText);
  assert.equal(batch[1].content,'建成客栈。');
  const candidate={type:'record',name:'客栈',status:'active',fields:{description:'客栈已经建成。'},sourceIndex:1,quote:'建成客栈。'};
  const normalized=normalizeArchiveBatch({changes:[candidate]},p,auto,ctx.chat);
  assert.deepEqual(normalized.issues,[]);
  const [saved]=applyArchiveChanges(p,normalized.changes,auto,new Map([[0,null]]),ctx.chat);
  p.archiveReadRange=normalizeArchiveRange(range('all',''));
  assert(archiveContextCurrent(saved,ctx.chat));
  assert.deepEqual(archiveSources(ctx.chat,state,{...p,autoArchiveStart:1},{automatic:true}),[]);
  assert.equal(archiveBatchSources(plan,ctx.chat,archiveReadText)[1].content,'建成客栈。');
  validateState(state);
});

