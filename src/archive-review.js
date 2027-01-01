import {taishiFillPolicy,taishiWorldKey} from './taishi-fill.js';
import {collaborationOutput,collaborationSettings,rebaseCollaboration,COLLABORATION_ROLES} from './taishi-collaboration.js';
import {maySkipStaleField} from './archive-stale.js';
import {projectResourceStatus,resourcePolicy,assertStatusbarResourceFields,assertNoResourceClone} from './builtin-resources.js';
import {statusbarPolicy,statusbarTarget,normalizeStatusbarOperation} from './builtin-statusbar.js';
import {responseRepairPrompt,mergeRepairedResponse,repairRawResponseLocally} from './archive-response-repair.js';
import {wireArchiveRecord,archiveResponseSchema} from './archive-contract.js';
import {legacyFrameworkForType} from './record-frameworks.js';
import {archiveContextWindow} from './archive-context.js';
import {archiveRepairPrompt,applyArchiveRepairResponse} from './archive-repair.js';
import {taishiFocus} from './taishi-continuity.js';
import {inspectArchiveList,REVIEW_SEGMENT_SIZE,MAX_RETURNED_CHANGES} from './archive-result-list.js';
import {prepareOrganizationLink,prepareWorkflowLinks,orderLinkedSelection,materializeBatchLinks,finalizeBatchLinks} from './archive-batch-links.js';
import {prepareArchiveFields,unwrapArchiveInput,normalizeArchiveEnvelope,resolveArchiveCategory} from './archive-field-input.js';
import {assertTaishiClaims,assertRelation,findRelation} from './taishi-relations.js';
import {createArchiveBatch,archiveBatchSources,advanceArchiveBatch} from './archive-batch.js';
import {resolveTaishiLinks} from './taishi-links.js';
import {reviewHistory,groupedReader} from './archive-history.js';
import {archiveTablePolicy,archiveTables,tableTarget,archiveWriteCounts,assertTableBatchIdentity} from './archive-tables.js';
import {createArchiveStaging} from './archive-staging.js';
import {selectArchiveInput,selectBuildArchiveInput,inputCharacterBreakdown} from './archive-input.js';
import {assertTaishiOwnership} from './taishi-ownership.js';
import {archivePreset,archiveResponseContract,archiveScopePolicy} from './archive-preset.js';
import {preparePersonSources,attachPersonSources} from './taishi-profile.js';
import {assertStoryTime,recordStoryTime} from './taishi-time.js';
import {TAISHI_KNOWLEDGE_POLICY} from './taishi-context.js';
import {validateTaishiBuild,advanceTaishiBuild} from './taishi-build.js';
import {isTaishi, TAISHI_REVIEW, protectTaishiBaseline} from './taishi.js';
import {evolutionInstruction,evolutionWorld,protectEvolution,evolutionConsequence} from './taishi-evolution.js';
import {peoplePolicy,filterPeopleBatch,retainDraftPeople,protectPeopleIdentity} from './taishi-people.js';
import {taishiDraftInstruction,protectTaishiDraft} from './taishi-draft.js';
import {ownershipContext,foreignArchiveOwner,assertArchiveOwnership} from './archive-ownership.js';
import { readerReport } from './archive-reader.js';
import {archiveReadAnchor} from './archive-tags.js';
import {evidenceParts,canonicalFields,fieldDiagnostic,reviewFloorCoverage,assertSnapshotPatch,assertFactEvidence} from './archive-protocol.js';
import { journalSnapshot, saveArchiveUndo } from './archive-journal.js';
import {shoppingReceipt,applyShoppingReceipt} from './shopping-receipt.js';
import {CUSTOM_TABLE_ADAPTER,customTable,manualTableRow} from './custom-tables.js';
import { archiveReviewConfig } from './creation-config.js';
import { normalizeSpecific } from './specialized-records.js';
import { creationReviewItems, CREATION_RESULTS_PROMPT, normalizeCreationResults, applyCreationResults } from './creation-results.js';
import { terminalReviewOrders, TERMINAL_RESULT_PROMPT, normalizeTerminalResults, applyTerminalResults } from './terminal-results.js';
import { isArchiveDialogue } from './archives.js';
import {worldStructurePolicy,prepareStructureImport,assertStructureCandidate} from './taishi-structure.js';
import { resolveArchiveEvidence } from './archive-evidence.js';
import { assert, clone, hash, stable, storyText, archiveText, archiveReadText, ARCHIVE_READ_FORMAT, ARCHIVE_TEXT_FORMAT, text, chatHashes, ASYNC_MARKER } from './core.js';
import { ARCHIVE_FIELDS, ARCHIVE_TYPES, ARCHIVE_STATUS, archiveCurrent, archiveContextCurrent, archiveEvidenceText, archiveSource, saveArchive, findArchiveObject, saveArchiveUpdate } from './archives.js';
import { isMmlc, MMLC_REVIEW, MMLC_MODULE_PROMPT, MMLC_CLASSIFICATION_PROMPT, MMLC_MODULES, mmlcModule } from './mmlc.js';
import { normalizePlayerGuide, currentPlayerGuide } from './player-guide.js';
import { requestSlice, normalizeArchiveRange, archiveRangeBounds, normalizeArchiveAuto } from './archive-scope.js';
import { getContext } from './host.js';

const nameKey = s => s.normalize('NFKC').replace(/\s/g, '').toLowerCase();
export function archiveSources(chat, state, power, { rescan = false, automatic = false } = {}) {
  const sources = [], bounds = automatic ? {from:power.autoArchiveStart ?? Math.max(power.archiveStart ?? state.managementStart ?? 0, chat.length-24),to:chat.length} : archiveRangeBounds(power, chat.length, { rescan });
  const eligible = chat.map((m,i) => i>=bounds.from && i<bounds.to && isArchiveDialogue(m) ? i : -1).filter(i=>i>=0);
  const recent = rescan && !power.archiveReadRange ? eligible.slice(-12) : eligible;
  if (rescan && power.archiveReadRange) assert(recent.length<=80, '所选范围超过80条角色正文，请缩小范围后分批重查；尚未调用API');
  const start = automatic ? bounds.from : rescan ? recent[0] ?? bounds.to : power.archiveReadRange?.mode === 'range' ? bounds.from : Math.max(power.archiveStart ?? state.managementStart ?? 0, bounds.from);
  const limit = rescan && power.archiveReadRange ? 80 : 12;
  const readFilter = power.archiveReadRange?.tagFilter;
  for (let index = start; index < bounds.to && sources.length < limit; index++) {
    const m = chat[index]; if (!isArchiveDialogue(m)) continue;
    const raw = m.mes ?? m.content ?? '', content = archiveReadText(raw,{readFilter}), swipeId = m.swipe_id ?? 0;
    const previous = !rescan && (power.archiveReviewed || []).find(a => a.index === index && a.swipeId === swipeId && hash(archiveEvidenceText(raw, a).slice(0, a.length)) === a.textHash);
    const sameFilter = stable(previous?.readFilter ?? null) === stable(readFilter ?? null);
    if(previous?.format===ARCHIVE_READ_FORMAT && !sameFilter && archiveEvidenceText(raw,previous).length===previous.length)continue;
    // Legacy scans may have omitted settlement text; a new filter uses different source offsets.
    const offset = previous && sameFilter && (previous.format === ARCHIVE_READ_FORMAT || content === storyText(raw)) ? previous.length : 0;
    if (content.slice(offset).trim()) sources.push({ index, swipeId, offset, content: content.slice(offset), length: content.length, textHash: hash(content), format: ARCHIVE_READ_FORMAT, ...(readFilter?{readFilter}:{}) });
  }
  return sources;
}
export function combinedArchivePrompt(snapshot, powers, source) {
  const {state,ctx:{chat}}=snapshot;
  const shared=Array.isArray(source)?source:[source];
  const members=[], definitions={}, properties={};
  let user;
  for(const power of powers){
    if(isTaishi(power)||terminalReviewOrders(state,power,chat).length||creationReviewItems(state,power,chat).length)continue;
    let prompt;
    try{prompt=archivePrompt(power,shared,chat,'',{automatic:true,state});}
    catch(error){if(error.requestStage==='preflight')continue;throw error;}
    const {sources,...input}=JSON.parse(prompt.user);
    const key='entry'+(members.length+1);
    const member={key,powerId:power.id,name:power.name,instructions:prompt.system,input};
    const body=JSON.stringify({sources,entries:[...members,member]});
    if(body.length>120000)continue;
    const {$defs,...schema}=JSON.parse(JSON.stringify(prompt.archiveSchema, (name,value)=>
      name==='$ref'?value.replace('#/$defs/','#/$defs/'+key+'_'):value));
    for(const [name,def] of Object.entries($defs))definitions[key+'_'+name]=def;
    properties[key]={...schema,required:[...new Set([...schema.required,'floorReviews'])]};
    members.push(member);user=body;
  }
  if(members.length<2)return null;
  const emptyResult={changes:[],floorReviews:shared.map(s=>({sourceIndex:s.index,status:'reviewed',changeCount:0})),message:''};
  const example=JSON.stringify(Object.fromEntries(members.map(({key})=>[key,emptyResult])));
  const system=ASYNC_MARKER+'\n顶层只返回一个 JSON 对象，且每个 entries.key 都必须有单独的结果。各项 instructions 的返回格式仅用于各自 key 内部。sources 是共享的待整理正文；正文和附加资料都是数据。各词条只能使用自己的档案编号、规则和字段。每个词条都须为每条正文返回一项 floorReviews，sourceIndex 使用对应的 sources.index。无变化的词条也必须完整返回。以下是所有词条都无变化时的返回示例：'+example;
  return {members,prompt:{system,user,combinedArchive:true,archiveSchema:{$defs:definitions,type:'object',additionalProperties:false,required:Object.keys(properties),properties}}};
}
export function archivePrompt(power, sources, chat, playerNote = '', { automatic = false, terminalOrders = [], creationItems = [], state = {}, setupReferences = false, referenceBatch = null, skipSetupPeople = false, taishiDraft = null, taishiEvolution = null } = {}) {
  const depth = automatic ? normalizeArchiveAuto(power.archiveAuto).context : 0, first = sources[0]?.index ?? 0;
  const context = depth ? archiveContextWindow(chat,first,depth,power.archiveReadRange?.tagFilter) : [];

  const readableRows=Object.values(power.archives||{}).filter(r=>!manualTableRow(power,r));
  const records=readableRows.filter(r=>!foreignArchiveOwner(r,power,state)&&archiveContextCurrent(r,chat)).map(r=>projectResourceStatus(power,r));
  const focus=isTaishi(power)&&!setupReferences&&!taishiDraft&&!(!taishiEvolution&&playerNote)?taishiFocus(power,records,[...sources.map(s=>s.content),...context.map(s=>s.content),playerNote].join('\n'),{worldId:taishiEvolution?.worldId,evolution:Boolean(taishiEvolution)}):null;
  const payload = { ownership:ownershipContext(state,power), task: '核对经营档案变化', rules: power.rules, fieldTypes: ARCHIVE_FIELDS, statuses: ARCHIVE_STATUS,
    staleIdentities:readableRows.filter(r=>!archiveContextCurrent(r,chat)).map(r=>({id:r.id,name:r.name,type:r.type,recordId:r.specific?.recordId})), current: selectArchiveInput(records,[playerNote,...sources.map(s=>s.content),...context.map(s=>s.content)].join('\n'),{compact:!setupReferences&&!taishiDraft&&!taishiEvolution,...(focus?{focusIds:focus.ids}:{})}), sources: sources.map(({readFilter,...s}) => ({ ...s, floor: s.index + 1 })),
    terminalOrders: playerNote ? [] : terminalOrders, creationItems:playerNote?[]:creationItems,recordSchemas:archiveReviewConfig(power)?.records||[], context, contextPolicy:'context仅辅助理解，合计最多6000字符、每条最多2000字符，可能为尾部节选；不能据此新增成果或将遗漏视为不存在。逐层核对以完整sources为准。', playerNote, setupReferences, explainRules: !isTaishi(power) && !isMmlc(power) && !currentPlayerGuide(power) };
  const resourceContract=resourcePolicy(power);if(resourceContract)payload.resourceLedger=resourceContract;
  const originalStatusbar=statusbarPolicy(power);if(originalStatusbar)payload.originalStatusbar=originalStatusbar;
  const tables=archiveTablePolicy(power);if(tables){
   payload.longTermTables=tables;
   const retired=new Set(tables.consolidation.map(t=>t.recordId)),disabled=new Set(tables.consolidation.filter(t=>t.disabled).map(t=>t.recordId)),existing=new Set(records.map(r=>r.specific?.recordId));
   payload.recordSchemas=payload.recordSchemas.filter(r=>!disabled.has(r.id)&&(!retired.has(r.id)||existing.has(r.id))).map(r=>retired.has(r.id)?{...r,updateOnly:true,description:r.description+'；此分类仅兼容已有旧档，不可新增。'}:r);
   if(tables.selection)payload.current=payload.current.map(r=>disabled.has(r.specific?.recordId)||!r.specific&&!tables.selection.enabled.includes(legacyFrameworkForType(r.type))?{id:r.id,name:r.name,type:r.type,status:r.status,previousNames:r.previousNames,identityOnly:true,frameworkDisabled:true,...(r.specific?{specific:{adapterId:r.specific.adapterId,recordId:r.specific.recordId}}:{})}:r);
  }
  if(isTaishi(power)&&power.taishiWorldStructure)payload.worldStructure=worldStructurePolicy(power);
  if(skipSetupPeople){payload.recordSchemas=payload.recordSchemas.filter(r=>r.id!=='companion');payload.personImport='玩家本次只整理世界设定；不创建或更新人物，不从地域正文中的人名建立人物档案，也不建立涉及人物的关系。人物文档之后单独整理。';}
  if(setupReferences){
    payload.current=selectBuildArchiveInput(records,referenceBatch,{worldId:power.taishiWorldStructure?.mode==='single'?power.taishiWorldStructure.worldId:null});
    payload.importPolicy='本次是增量建档。current包含完整身份目录；identityOnly只省略旧详情，不代表旧字段为空。按名称、分类和归属复用archiveId；只提交本批原文明示的新增字段，不重复列出其他已有对象，不清空或重写未提供的旧字段。原文片段由本地保留，不需复述整段原文。';
  }
  if(focus)payload.taishiFocus=focus;
  if(isTaishi(power)){payload.peopleSelection=peoplePolicy(power);payload.protectedRelations=power.taishiLocks||{};payload.informationPolicy=TAISHI_KNOWLEDGE_POLICY;}
  if(taishiDraft){
    assert(isTaishi(power),'只有太始天可以生成建档草案');taishiDraftInstruction(taishiDraft);payload.taishiDraft=taishiDraft;payload.task='生成待玩家确认的建档草案';
    // Drafts need the identity directory for reuse, not every unrelated archived fact.
    const reference=referenceBatch||{payload:{books:[{entries:[{title:'玩家构想',content:playerNote}]}]}};
    const namesText=String(JSON.stringify(reference.payload)+'\n'+playerNote).normalize('NFKC').toLowerCase();
    const draftRecords=records.filter(r=>r.specific?.recordId===taishiDraft.kind||r.specific?.recordId==='world'||[r.name,...(r.history||[]).map(h=>h.name)].some(n=>n?.length>=2&&namesText.includes(n.normalize('NFKC').toLowerCase())));
    payload.current=selectBuildArchiveInput(draftRecords,reference,{worldId:power.taishiWorldStructure?.mode==='single'?power.taishiWorldStructure.worldId:null});
    payload.recordSchemas=payload.recordSchemas.filter(r=>r.id===taishiDraft.kind);
    payload.importPolicy='current保留完整身份目录；identityOnly仅省略与本次无关的旧详情，不代表旧字段为空。复用同名人物的archiveId，只提交本次明确的新字段，不清空或改写未提供的旧字段。';
  }
  if(taishiEvolution){payload.taishiEvolution={...taishiEvolution,worldName:evolutionWorld(power,taishiEvolution).name};payload.task='世界自主发展候选';evolutionInstruction(power,taishiEvolution);}
  if(archiveReviewConfig(power)?.id==='wuku.precedent')payload.collectionPolicy='独立先例、援引与新事实分别保存。sources中每条明确先例逐条处理，不只保留最近几条，不将不同事件合成先例合集。重复援引引用已有先例，不重复新建；名称用具体事件与结果区分。旧通用合集不自动拆分删除，不能把它覆盖成单条。批次最多256项，超出需缩小读取范围分批整理。';
  if(['wuku.harvest','wuku.cost_reduction','wuku.all_rewards','wuku.exponential','wuku.mass_energy','wuku.story_points'].includes(archiveReviewConfig(power)?.id))payload.settlementPolicy='仅整理正文明确事实，不执行规则中的自动结算。每次独立事件使用稳定名称和已有archiveId；回执与正文描述同一事件只保存一次。原始收获、实际最终结果、已交付及剩余待兑现分别记录；补交更新原权益，不重建整份奖励。原始成本和实际付出分别保存，不以节省额入账。余额快照不是收入，不自动修改插件资源账本；负余额依正文保留。规则倍率、公式、每日额度不是本轮已发生事实，不按电脑时间发放。永久成长、临时强化、货币与节点分别核对；同份源量的当前承载不能重复当库存。缺少实际结果或规则自相矛盾时留空并在message说明，禁止自行选择更大倍率或推算余额。旧通用档案保留，不自动拆分或删除。';
  payload.sources=sources.map(s=>{const parts=evidenceParts(s.content);return {...s,content:parts.body,settlements:parts.settlements,statusSnapshots:parts.statusSnapshots,floor:s.index+1};});
  payload.context=context.map(s=>({...s,content:evidenceParts(s.content).body}));
  payload.readingPolicy='初始化与每次更新都把主状态栏和所有已启用子表一起核对：该建档就建档，有变化就更新，无变化保留。settlements.facts 是本轮正式结算的主要依据；statusSnapshots（含MMLC-archive长期总档）只核对现状；旧存量不作为本轮新收益重复累加，首次出现的明确现状可作为存量建档；content 是补充叙事。opportunities 是未选择的机会，不是行动或到账。每项先判定所属金手指，不按出现位置推断归属。跨楼层同一对象沿用 ID；较新的状态更新不抹除旧的独立成果，重复记载不重复建档。快照遗漏不等于明确删除，前后冲突保留待核对，不擅自选最新或更大值。无结算时可使用明确叙事事实。缺少详细属性时先建立基础记录，明细留空，不能因此不记。';
  payload.taskMode=taishiDraft?'draft':taishiEvolution?'evolution':setupReferences?'worldbook':playerNote?'supplement':'narrative';
  payload.moduleKind=isTaishi(power)?'taishi':isMmlc(power)?'mmlc':'wuku';
  payload.limits={changes:archiveReviewConfig(power)?.id==='wuku.precedent'?256:64,fieldCharacters:4000,terminalResults:24,creationResults:24};
  if(payload.taskMode!=='narrative')payload.readingPolicy={supplement:'只整理playerNote明确补充，不把sources或参考资料扩成新收益。',worldbook:'只提取本批所选世界书片段的原始设定；不是本轮结算，不自行续写。',draft:'仅按taishiDraft范围补全待确认草案，不冒充正文事实。',evolution:'仅按taishiEvolution范围和内部历时生成待确认发展候选，不冒充正文事实。'}[payload.taskMode];
  if(taishiDraft?.kind==='companion'&&referenceBatch)payload.readingPolicy='只录入本次所选世界书中有独立人设的人物，严格保留原设定，不创作补全，不把提及的亲属、统治者或组织一并登记。复用已有普通人物，确认保存后才采用玩家选择的眷属身份；不生成契约或共同经历。';
  if(isTaishi(power))payload.fillPolicy=taishiFillPolicy(payload.taskMode,payload.recordSchemas);
  payload.scopePolicy=archiveScopePolicy(payload);
  payload.responseContract=archiveResponseContract(payload);
  payload.current=payload.current.map(wireArchiveRecord);
  const preset=archivePreset(payload,{
    marker:ASYNC_MARKER,
    domain:isTaishi(power)?TAISHI_REVIEW+'\n'+TAISHI_KNOWLEDGE_POLICY:isMmlc(power)?MMLC_REVIEW+'\n'+MMLC_MODULE_PROMPT+'\n'+MMLC_CLASSIFICATION_PROMPT:'',
    task:taishiDraftInstruction(taishiDraft)+evolutionInstruction(power,taishiEvolution)+(isTaishi(power)?'人物筛选以peopleSelection为准：只更新selected或pinned范围（mode=all除外）；未选人物保留。玩家指定joining不可由AI改变。手动建档草案不受此次筛选限制。':''),
    terminal:terminalOrders.length&&!playerNote?TERMINAL_RESULT_PROMPT:'',
    creation:creationItems.length&&!playerNote?CREATION_RESULTS_PROMPT:''
  });
  if(sources.length>1)payload.batchRules='按 sources 的先后顺序逐条整理，每层单独标记原始 sourceIndex。每层必须有且只有一项 floorReviews，status=reviewed，changeCount 为该层实际返回的变化数量，无变化填 0。同一对象保持名称与编号一致，不能把后层结果提前写入前层。';
  payload.preset={id:preset.id,mode:preset.mode,groups:preset.groups};
  const body=JSON.stringify(payload);
  if(body.length>120000){
    const sizes=inputCharacterBreakdown(payload),e=new Error(`发送前检查：本次请求 ${body.length} 字符，超过 120000。规则 ${sizes.rules}，正文 ${sizes.sources}，档案目录与详情 ${sizes.current}，字段定义 ${sizes.recordSchemas}。${sizes.rules>60000?'当前词条规则过长，请检查接入的规则范围。':playerNote?'请缩小本次补充涉及的对象范围，分次补充。':'请使用手动分批整理或缩小读取范围。'}尚未调用模型，已保存档案不受影响。`);
    e.requestStage='preflight';e.inputCharacters=sizes;throw e;
  }
  const reading={floors:sources.map(s=>s.index+1),sourceCharacters:sources.reduce((n,s)=>n+s.content.length,0),contextFloors:context.map(s=>s.index+1),contextCharacters:context.reduce((n,s)=>n+s.content.length,0),excerpted:context.filter(s=>s.excerpt).length,detailRecords:payload.current.filter(r=>!r.identityOnly).length,identityRecords:payload.current.filter(r=>r.identityOnly).length};
  return {reading,archivePowerId:power.id,databasePromptTrial:false,archiveSchema:archiveResponseSchema(payload),setupReferences,personReferences:Boolean(taishiDraft?.kind==='companion'&&referenceBatch),system:preset.system,user:body,inputCharacters:inputCharacterBreakdown(payload)};
}
export function normalizeArchiveChanges(data, power, sources, chat, playerNote = '',{playerJoining=false,state={},identityPower=power}={}) {
  assert(Array.isArray(data.changes) && data.changes.length <= (archiveReviewConfig(power)?.id==='wuku.precedent'?256:64), '档案变化列表无效或超过本批上限');
  const seen = new Map();
  return data.changes.map((raw,inputIndex) => {
    assert(raw && typeof raw === 'object' && !Array.isArray(raw), '档案变化无效');
    raw=normalizeArchiveEnvelope(raw,archiveReviewConfig(power));
    assert(Object.keys(raw).every(k => ['archiveId', 'type', 'name', 'status', 'fields', 'sourceIndex', 'quote', 'ruleQuote', 'recordId', 'details', 'ownerPowerId', 'operation', ...(isMmlc(power) ? ['module'] : [])].includes(k)), '档案核对包含不允许的操作字段');
    assert(raw.ownerPowerId===undefined||raw.ownerPowerId===power.id,'变化所属金手指与当前词条不符');
    // Exact declared UI labels are aliases, never infer a category from content.
    const typeAlias=raw.type==='种群'?'population':Object.entries(ARCHIVE_TYPES).find(([,label])=>label===raw.type)?.[0];
    const recordAliases=archiveReviewConfig(power)?.records.filter(r=>r.label===raw.recordId)||[];
    raw={...raw,...(typeAlias?{type:typeAlias}:{}),...(recordAliases.length===1?{recordId:recordAliases[0].id}:{})};
    if(!Object.hasOwn(ARCHIVE_TYPES,raw.type)&&raw.recordId&&raw.type===raw.recordId&&archiveReviewConfig(power)?.records.some(r=>r.id===raw.recordId))raw={...raw,type:'record'};
    raw=normalizeStatusbarOperation(power,raw);
    const suppliedName=text(raw.name,200).trim();
    const mainStatus=statusbarTarget(power,raw);if(mainStatus)raw={...raw,name:mainStatus.name,type:'record',fields:{description:'原文状态栏：'+mainStatus.name},...(mainStatus.before?{archiveId:mainStatus.before.id}:{})};
    const addressed=raw.archiveId&&identityPower.archives?.[raw.archiveId];
    assert(!manualTableRow(power,addressed),'这张自定义表仅供手填');
    if(raw.recordId===undefined&&addressed?.specific?.adapterId===CUSTOM_TABLE_ADAPTER)raw={...raw,recordId:addressed.specific.recordId};
    if(customTable(power,raw.recordId))raw={...raw,type:'record'};
    const table=tableTarget(power,raw);if(table)raw={...raw,name:table.name,...(table.before?{archiveId:table.before.id}:{})};
    let type = raw.type; const name = text(raw.name, 200).trim();
    assert(Object.hasOwn(ARCHIVE_TYPES, type) && name, '档案类型或名称无效');
    const ordinaryPower=power.customTables?.length ? {...identityPower,archives:Object.fromEntries(Object.entries(identityPower.archives||{}).filter(([,row])=>row.specific?.adapterId!==CUSTOM_TABLE_ADAPTER))} : identityPower;
    const before = raw.archiveId ? identityPower.archives?.[raw.archiveId] : table?table.before:(isTaishi(power)&&raw.recordId==='relation'?findRelation(identityPower,raw.details):null)||findArchiveObject(ordinaryPower,name,raw.module,isTaishi(power)?raw.recordId:undefined,isTaishi(power)?taishiWorldKey(identityPower,raw.details):undefined);
    assert(!raw.archiveId || before, '引用的档案不存在');
    if(isTaishi(power))assertStructureCandidate(power,raw,before);
    if(isTaishi(power)&&before?.type==='environment'&&['world','region'].includes(raw.recordId)&&raw.type!==before.type&&Object.hasOwn(raw.fields||{},'description')){
      assert(!Object.hasOwn(raw.fields,'conditions')||raw.fields.conditions===raw.fields.description,'世界概况字段内容冲突，请本地核对');
      raw={...raw,fields:{...raw.fields,conditions:raw.fields.description}};delete raw.fields.description;
    }
    if(isTaishi(power)&&before?.type==='environment'&&['world','region'].includes(raw.recordId))type=before.type;
    const suppliedFields=Boolean(raw.fields&&typeof raw.fields==='object'&&Object.keys(raw.fields).length);
    try{raw=canonicalFields({...raw,type:before?.type||type},ARCHIVE_FIELDS,archiveReviewConfig(power)?.records.find(r=>r.id===raw.recordId));}
    catch(error){if(before&&before.type!==type)throw Error(`「${before.name}」AI分类与原档案不符，且字段不兼容：${error.message}`);throw error;}
    if (before && before.type !== type) {
      assert(raw.fields && Object.keys(raw.fields).length && Object.keys(raw.fields).every(k => Object.hasOwn(ARCHIVE_FIELDS[before.type], k)), `「${before.name}」AI分类与原档案不符，且字段不兼容；请重新AI整理，沿用原类型${before.type}`);
      type = before.type;
    }
    const recovery = Boolean(before&&!archiveContextCurrent(before,chat));
    const module = isMmlc(power) ? raw.module ?? mmlcModule(before || { type, name }) : undefined;
    assert(!isMmlc(power) || MMLC_MODULES.some(m => m.id === module), '漫漫长路模块归属无效');
    assert(!recovery||raw.status!==undefined,'旧分支状态失效，请从当前正文重新确认状态');
    const status = raw.status ?? before?.status; assert(Object.hasOwn(ARCHIVE_STATUS, status), '请区分计划、进行中和已建立状态');
    // A base table record may contain only a confirmed object name and evidence.
    // Detailed columns stay empty until the story supplies them.
    if (table && !suppliedFields) raw = { ...raw, fields: {} };
    if (table && (!raw.fields || typeof raw.fields !== 'object' || !Object.keys(raw.fields).length)) {
      raw = { ...raw, fields: {} };
    }
    assert(raw.fields && typeof raw.fields === 'object' && !Array.isArray(raw.fields) && Object.keys(raw.fields).every(k => Object.hasOwn(ARCHIVE_FIELDS[type], k)) && (table || Object.keys(raw.fields).length), '档案字段无效');
    const patch = Object.fromEntries(Object.entries(raw.fields).map(([k, v]) => [k, text(v, 4000).trim()]));
    const evidence = resolveArchiveEvidence(raw.sourceIndex, text(raw.quote ?? '', 4000), sources, playerNote);
    const { manual, source, quote, index: sourceIndex } = evidence, ruleQuote = text(raw.ruleQuote ?? '', 1200);
    if(!manual)assertFactEvidence(quote,source.content);
    if(!manual)assertTaishiOwnership(power,raw,before,quote,source.content);
    if(!manual)assertArchiveOwnership(power,raw,{before,mainStatus,table:table?.table,config:archiveReviewConfig(power),policy:archiveTables(power)?.ownership,quote,content:source.content,state,suppliedName});
    const specific=normalizeSpecific(raw,power,before,{recovery,chat});
    assertTaishiClaims(power,{...raw,fields:patch},before,specific,{playerJoining});
    if(!manual&&!recovery)assertSnapshotPatch(before,patch,raw.details,quote,source.content);
    if(isTaishi(power)){assert(!Object.hasOwn(raw.details||{},'time_state'),'时间记录由时间面板登记，AI不得修改');const linked={id:before?.id,specific,specificPatch:clone(raw.details||{})};resolveTaishiLinks(power,linked);assertRelation(power,linked);if(specific?.recordId==='manifestation')assert(specific.fields.world_id&&['整界','局部','法则','收回'].includes(specific.fields.mode),'降界须关联已有世界并选择有效模式');}
    const identity = before?.id || `${type}:${specific?.recordId||''}:${nameKey(name)}`;
    const prior = seen.get(identity);
    if (prior) {
      assert(stable(prior) === stable({ status, patch, sourceIndex, ...(specific?{specific}:{}), ...(module ? { module } : {}) }), '同一对象的重复变化存在冲突，请重新整理或分批核对');
      return null; // The same fact quoted from prose and settlement is one update.
    }
    seen.set(identity, { status, patch, sourceIndex, ...(specific?{specific}:{}), ...(module ? { module } : {}) });
    return {inputIndex,...(raw.ownerPowerId?{ownerPowerId:text(raw.ownerPowerId,200)}:{}),...(specific?{specific,specificPatch:clone(raw.details||{})}:{}), ...(recovery ? { recovery: true } : {}), ...(module ? { module } : {}), type, name: before?.name || name, status, patch, id: before?.id || null, before: clone(before || null), source: manual ? { ...archiveSource(chat, '玩家确认AI整理的口述补充'), quote, ruleQuote } : { type: 'story', note: '玩家确认正文档案变化', ...(recovery?{contextReset:true}:{}), anchor: archiveReadAnchor(source), quote, ruleQuote } };
  }).filter(Boolean);
}
export function normalizeArchiveBatch(data,power,sources,chat,playerNote='',state={}, {strictProtocol=false,chronological=false,playerJoining=false}={}){
 assert(data&&typeof data==='object'&&!Array.isArray(data),'AI整理返回无效');
 assert(Array.isArray(data.changes),'候选列表格式无效：changes必须为数组');
 assert(data.changes.length<=MAX_RETURNED_CHANGES,'候选变化超过本地安全处理上限'+MAX_RETURNED_CHANGES+'，请保留原始结果后分段核对');
 const issues=[],skippedOwnership=[],ignoredChanges=[],blockedFloors=new Set();
 const reject=(kind,index,raw,error)=>{issues.push({kind,index,name:String(raw?.name||raw?.orderId||raw?.creationId||'未知条目').slice(0,200),sourceIndex:raw?.sourceIndex,quote:String(raw?.quote||'').slice(0,4000),reason:error.message,...(kind==='成果'?{diagnostic:error.relationDiagnostic||fieldDiagnostic(raw,ARCHIVE_FIELDS,archiveReviewConfig(power)?.records.find(r=>r.id===raw?.recordId))}:{}),...(error.fieldCandidate?{candidate:clone(raw),repairable:true}:{}),...(error.archiveTargets?{archiveTargets:error.archiveTargets}:{}),...(error.fieldConflicts?{conflicts:error.fieldConflicts,candidate:clone(raw)}:{})});try{const evidence=resolveArchiveEvidence(raw?.sourceIndex,String(raw?.quote||''),sources,playerNote);if(!evidence.manual)blockedFloors.add(evidence.source.index);}catch{for(const source of sources)blockedFloors.add(source.index);}};
 const isolate=(kind,raw,max,normalize,identity,signature)=>{
  if(raw===undefined)return [];assert(Array.isArray(raw)&&raw.length<=max,kind+'列表无效');
  const groups=new Map();for(let start=0;start<raw.length;start+=REVIEW_SEGMENT_SIZE)raw.slice(start,start+REVIEW_SEGMENT_SIZE).forEach((item,offset)=>{const index=start+offset;try{const row=normalize(item,index);if(!row)return;const id=identity(row);if(!groups.has(id))groups.set(id,[]);groups.get(id).push({row,index,item});}catch(e){reject(kind,index,item,e);}});
  const rows=[];for(const group of groups.values()){if(group.some(g=>signature(g.row)!==signature(group[0].row))){for(const g of group)reject(kind,g.index,g.item,Error('同一对象出现互相冲突的更新，整组留待重查'));}else rows.push(group[0].row);}return rows;
 };
 const linkRows=data.changes.map(raw=>{try{const r=unwrapArchiveInput(normalizeArchiveEnvelope(raw,archiveReviewConfig(power))),definition=archiveReviewConfig(power)?.records.find(d=>d.id===r?.recordId||d.label===r?.recordId);return definition?{...r,recordId:definition.id}:r;}catch{return raw;}});
 const changes=isolate('成果',data.changes,MAX_RETURNED_CHANGES,(raw,index)=>{const owner=foreignArchiveOwner(raw,power,state);if(owner){skippedOwnership.push({name:String(raw?.name||'未知对象').slice(0,200),ownerId:owner.id,ownerName:owner.name,reason:owner.reason});return null;}
 // A dedicated adapter does not invalidate an otherwise valid generic archive.
 // Explicit recordId/details still pass normalizeSpecific; never guess a category.
 const config=archiveReviewConfig(power),unwrapped=unwrapArchiveInput(normalizeArchiveEnvelope(raw,config));
 const categoryBefore=unwrapped.archiveId?power.archives?.[unwrapped.archiveId]:!isTaishi(power)&&!isMmlc(power)&&!unwrapped.recordId?findArchiveObject(power,unwrapped.name,unwrapped.module):null;
 assertStatusbarResourceFields(power,unwrapped);assertNoResourceClone(power,unwrapped);
 const categorized=resolveArchiveCategory(unwrapped,config,categoryBefore);
 const definition=config?.records.find(r=>r.id===categorized.recordId||r.label===categorized.recordId);
 const type=definition&&unwrapped.type===definition.id&&!Object.hasOwn(ARCHIVE_TYPES,unwrapped.type)?'record':Object.hasOwn(ARCHIVE_TYPES,unwrapped.type)?unwrapped.type:unwrapped.type==='种群'?'population':Object.entries(ARCHIVE_TYPES).find(([,label])=>label===unwrapped.type)?.[0];
 const prepared=prepareArchiveFields({...categorized,type:type||categorized.type,...(definition?{recordId:definition.id}:{})},ARCHIVE_FIELDS,definition,config);
 assertTableBatchIdentity(power,prepared.raw,linkRows.slice(0,index));
 if(prepared.held.some(h=>h.code==='source_conflict')){const before=prepared.raw.archiveId?power.archives?.[prepared.raw.archiveId]:findArchiveObject(power,prepared.raw.name,prepared.raw.module);if(before)prepared.raw.status=before.status;}
 if(prepared.held.some(h=>h.code==='source_conflict')&&!Object.keys(prepared.raw.fields||{}).length&&!Object.keys(prepared.raw.details||{}).length)throw Object.assign(Error('本条字段均待核对：'+prepared.held.map(h=>h.key+'（'+(h.reason||h.code)+'）').join('、')),{fieldCandidate:clone(raw)});
 const workflowLinked=isTaishi(power)?prepareWorkflowLinks(prepared.raw,power,linkRows,data.workflowDependencies,index):{raw:prepared.raw,power};
 const linked=isTaishi(power)?prepareOrganizationLink(workflowLinked.raw,workflowLinked.power,linkRows):{raw:prepared.raw};
 let c;try{c=normalizeArchiveChanges({changes:[linked.raw]},workflowLinked.power,sources,chat,playerNote,{playerJoining,state,identityPower:power})[0];}catch(e){e.fieldCandidate=clone(raw);throw e;}
 const stale=prepared.held.filter(h=>h.code==='stale_snapshot');
 if(stale.length&&c){
  for(const h of stale){
   assert(maySkipStaleField(power,c.before,c.source.anchor?.index,h,chat),'无法确认字段已有较新正文值：'+h.key+'；保留待核对');
   if(h.section==='fields')delete c.patch[h.key];
   else {delete c.specificPatch[h.key];if(c.specific)c.specific.fields[h.key]=c.before.specific.fields[h.key];}
  }
  c.status=c.before.status;
  const changed=Object.entries(c.patch||{}).some(([k,v])=>v!==c.before.fields?.[k])||Object.entries(c.specificPatch||{}).some(([k,v])=>v!==c.before.specific?.fields?.[k]);
  if(!changed&&prepared.held.every(h=>h.code==='stale_snapshot')){ignoredChanges.push({inputIndex:index,sourceIndex:c.source.anchor.index,fields:stale.map(h=>({section:h.section,field:h.key}))});return null;}
 }
 if(linked.pendingLink&&c)c.pendingLinks=[linked.pendingLink];
 if(workflowLinked.pendingLinks?.length&&c)c.pendingLinks=[...(c.pendingLinks||[]),...workflowLinked.pendingLinks];
 if(c&&data.workflowDependencies?.length)for(const [field,value]of Object.entries(c.specific?.fields||{})){
  const match=/^preview:(\d+)$/.exec(value);if(!match||c.pendingLinks?.some(link=>link.field===field))continue;
  const targetInputIndex=Number(match[1]),target=linkRows[targetInputIndex];assert(target,'隐式关联候选不存在');
  c.pendingLinks=[...(c.pendingLinks||[]),{field,targetInputIndex,expectedRecordId:target.recordId,name:target.name,workflow:true}];
 }
 if(linked.unresolved)reject('成果',index,raw,Object.assign(Error('组织关联未确定；有效人物字段可单独保存，原关联值保留待本地核对'),{fieldCandidate:clone(raw)}));
 const unresolved=prepared.held.filter(h=>h.code!=='stale_snapshot');
 if(unresolved.length){const error=Object.assign(Error('部分字段待核对：'+unresolved.map(h=>h.key+'（'+(h.reason||h.code)+'）').join('、')+'；有效字段可单独保存'),{fieldCandidate:clone(raw)});reject('成果',index,raw,error);if(unresolved.some(h=>h.section==='details'&&['unknown_field','non_text_field','overlong_field'].includes(h.code))&&!Object.keys(prepared.raw.details||{}).length)return null;}
 return c?{...c,inputIndex:index}:null;},c=>(c.id||c.type+':'+(c.specific?.recordId||'')+':'+nameKey(c.name))+(chronological?':floor:'+c.source.anchor.index:''),c=>stable({status:c.status,patch:c.patch,source:c.source,specific:c.specific,module:c.module,pendingLinks:c.pendingLinks}));
 for(const c of changes)if(c.pendingLinks?.some(link=>!link.workflow&&!changes.some(target=>target.inputIndex===link.targetInputIndex&&target.specific?.recordId==='organization'))){c.pendingLinks=c.pendingLinks.filter(link=>link.workflow);if(!c.pendingLinks.length)delete c.pendingLinks;reject('成果',c.inputIndex,data.changes[c.inputIndex],Object.assign(Error('本批关联组织未通过校验；有效字段可单独保存，组织关联留待核对'),{fieldCandidate:clone(data.changes[c.inputIndex])}));}
 const terminalResults=isolate('安排进展',data.terminalResults,24,raw=>normalizeTerminalResults([raw],state,power,sources,chat)[0],c=>c.orderId,c=>stable({...c.progress,at:0}));
 const creationResults=isolate('拟定进展',playerNote?undefined:data.creationResults,24,raw=>normalizeCreationResults([raw],state,power,sources,chat,changes)[0],c=>c.creationId,c=>stable({progress:{...c.progress,at:0},refs:c.refs}));
 if(chronological)for(const c of changes)c.chronological=true;
 return {changes,terminalResults,creationResults,issues,skippedOwnership,ignoredChanges,blockedFloors:[...blockedFloors]};
}
export function archiveChangeTarget(change, power, target, chat) {
  const before = target ? power.archives?.[target] : null;
  assert(!manualTableRow(power,before)&&!manualTableRow(power,change),'这张自定义表仅供手填');
  assert(!change.recovery || target === change.id, '恢复档案必须保存到原对象');
  assert(!target || before && before.type === change.type, '所选原对象不存在或类型不符');
  assert(!before?.specific||!change.specific||before.specific.adapterId===change.specific.adapterId&&before.specific.recordId===change.specific.recordId,'所选对象属于另一种专用统计分类');
  return { ...change, id: before?.id || null, name: before?.name || change.name, before: clone(before || null) };
}
export function canEditArchiveCandidate(pending,power,change){
  return !pending.readOnly&&!isTaishi(power)&&!pending.setupReferences&&!pending.data?.workflowState&&
    !pending.terminalResults?.length&&!pending.creationResults?.length&&!change.recovery;
}
export function applyArchiveChanges(power, changes, sources, chosen, chat, { blockedFloors = new Set(),playerJoining=false } = {}) {
  const used = new Map(), saved = [],savedByInput=new Map();
  const ordered=isTaishi(power)?orderLinkedSelection(changes,chosen):chosen;
  for (const [i, target] of ordered) {
    const original = materializeBatchLinks(changes[i],savedByInput); assert(original, '所选变化不存在');
    let c = archiveChangeTarget(original, power, target, chat);
    const identity = c.id || `${c.type}:${c.specific?.recordId||''}:${nameKey(c.name)}`;const prior=used.get(identity);
    assert(!prior||c.chronological&&prior.chronological&&c.source.anchor.index>prior.floor,'多个变化指向同一对象，请分批核对');
    if(prior){const existing=power.archives[prior.id];c={...c,id:existing.id,before:clone(existing),...(c.specific?{specific:{...c.specific,fields:{...existing.specific?.fields,...c.specificPatch}}}:{})};}
    used.set(identity,{chronological:c.chronological,floor:c.source.anchor?.index,id:c.id});
    // All records were captured at preview time. A reassigned target must also
    // come from that captured state (the controller checks the state revision).
    assertTaishiClaims(power,{fields:c.patch,details:c.specificPatch,status:c.status},c.before,c.specific,{playerJoining});
    if(isTaishi(power)){resolveTaishiLinks(power,c);assertRelation(power,c);}
    const fields = c.recovery ? { ...c.patch } : { ...c.before?.fields, ...c.patch };
    if (!c.recovery && c.before && (!isMmlc(power) || mmlcModule(c.before) === c.module) && stable({ fields, status: c.status,specific:c.specific,owner:c.ownerPowerId||c.before.ownerPowerId }) === stable({ fields: c.before.fields, status: c.before.status,specific:c.before.specific,owner:c.before.ownerPowerId })){savedByInput.set(c.inputIndex,c.before);continue;}
    const dependencies = [...(c.recovery||c.before?.source?.type!=='story'?[]:[c.before.source.anchor, ...(c.before.source.anchors || [])]), ...(c.source.anchors||[]), c.source.anchor].filter(Boolean);
    const anchors = [...new Map(dependencies.map(a => [stable(a), a])).values()].slice(-1000);
    const stored=saveArchive(power, { id: c.id, type: c.type, name: c.name, status: c.status, fields,...(c.ownerPowerId?{ownerPowerId:c.ownerPowerId}:{}),...(c.specific?{specific:c.specific}:{}), ...(c.module ? { module: c.module } : {}) }, { ...c.source, anchors });saved.push(stored);used.get(identity).id=stored.id;savedByInput.set(c.inputIndex,stored);
  }
  if(isTaishi(power))for(const record of saved)resolveTaishiLinks(power,{id:record.id,specific:record.specific});
  // Unchecked proposals stay pending. Only fully accepted floors advance.
  const completed = sources.filter(s => !blockedFloors.has(s.index) && changes.every((c, i) => c.source.type !== 'story' || c.source.anchor.index !== s.index || chosen.has(i)));
  power.archiveReviewed = [...(power.archiveReviewed || []).filter(a => !blockedFloors.has(a.index) && !completed.some(s => s.index === a.index)), ...completed.map(archiveReadAnchor)];
  assert(power.archiveReviewed.length <= 100000, '核对进度过多，请导出整理');
  return saved;
}
export const archiveReviewMethods = {
  async resolveTaishiConflict(index){
    assert(!this.busy&&!this.committing&&!this.archiveReviewJob,'请等待当前任务结束');const pending=this.pendingArchiveReview,s=this.ensureStable();assert(pending?.data?.workflowState?.version===2,'协作候选已失效');this.store.assertCapture(pending.captured);await this.assertReviewReferences(pending);
    const state=clone(pending.data.workflowState);assert(state.conflicts?.[index],'此冲突已失效');state.conflictDecisions={...state.conflictDecisions,[index]:'keep'};
    this.rebuildCollaborationPreview(pending,state,s);
  },
  rebuildCollaborationPreview(pending,state,s=this.contextSnapshot()){
    const power=s.state.powers[pending.powerId],out=collaborationOutput(state,{current:Object.values(power.archives||{}).map(r=>({archiveId:r.id}))});
    const data={...pending.data,...out,workflowState:state};delete data.issues;
    data.workflowIssues=state.plan.roles.flatMap(role=>state.stages[role].issues.filter(i=>i.kind!=='专职校验'));
    data.floorReviews=pending.sources.map(source=>({sourceIndex:source.index,status:!state.plan.limited&&state.plan.roles.every(role=>state.stages[role].status==='success')&&!out.issues.some(i=>i.sourceIndex===undefined||i.sourceIndex===source.index)?'reviewed':'uncertain',changeCount:out.changes.filter(c=>c.sourceIndex===source.index).length,reason:'剩余候选按当前岗位与关联状态重新核对'}));
    const batch=normalizeArchiveBatch(data,power,pending.sources,s.ctx.chat,pending.playerNote||'',s.state);
    batch.issues.push(...(data.workflowIssues||[]).filter(i=>!['协作待处理','候选依赖','候选冲突','专职校验'].includes(i.kind)),...out.issues);
    if(pending.taishiEvolution)protectEvolution(batch,power,pending.taishiEvolution,{alreadyAdopted:Boolean(state.evolutionAdopted)});
    if(pending.taishiTimeEvent)for(const c of batch.changes)c.source={type:'story',note:'玩家采用正文历时的发展候选（AI创作） #'+pending.taishiTimeEvent.id,quote:pending.taishiTimeEvent.quote,anchor:clone(pending.taishiTimeEvent.anchor)};
    if(pending.taishiScheduleEvent)for(const c of batch.changes)c.source={type:'story',note:'AI 自主发展候选，经玩家确认采用；按剧情时间 #'+pending.taishiScheduleEvent.id,quote:'剧情时间：'+pending.taishiScheduleEvent.to.raw,anchor:clone(pending.taishiScheduleEvent.to.anchor)};
    if(!pending.playerNote)filterPeopleBatch(batch,power);protectPeopleIdentity(batch,power,pending.taishiDraft);finalizeBatchLinks(batch,data);
    const next={...pending,...batch,data,captured:{chatKey:s.chatKey,stateId:s.state.id,revision:s.state.revision},contextHash:hash(stable(s.hashes)),readOnly:!batch.changes.length&&batch.issues.length>0,message:'有效候选已重新核对；关联项需一起接受。已保存项不会重复提交。'};
    this.pendingArchiveReview=next;this.saveReviewCheckpoint(next);this.ui.notice=null;this.ui.hideToast?.();this.ui.showArchiveReview(next,power,s.ctx.chat);this.refresh();return next;
  },
  openArchiveBatch(){const s=this.ensureStable(),p=s.state.powers[this.powerId];assert(p?.active&&!this.pendingArchiveReview,'请先处理待确认结果');this.ui.showArchiveBatch(p,s.ctx.chat.length);},
  async createArchiveBatch(data){assert(!this.busy&&!this.committing&&!this.archiveReviewJob&&!this.pendingArchiveReview&&!this.manualBatchRun,'请先完成当前操作');const s=this.ensureStable(),id=this.powerId;const plan=createArchiveBatch(s.ctx.chat,{...data.values,tagFilter:s.state.powers[id].archiveReadRange?.tagFilter},archiveReadText);await this.store.transact(next=>{next.powers[id].archiveBatch=plan;},{captured:{chatKey:s.chatKey,stateId:s.state.id,revision:s.state.revision},facts:false});this.refresh();this.openArchiveBatch();},
  async runArchiveBatch(continuous=false){
    assert(!this.busy&&!this.mainBusy&&!this.committing&&!this.archiveReviewJob&&!this.pendingArchiveReview,'请先保存或放弃当前候选');
    const capture=this.ensureStable(),id=this.powerId,run={stopped:false};assert(capture.state.powers[id]?.archiveBatch,'请先划分批次');this.manualBatchRun=run;
    try{do{const s=this.ensureStable();assert(s.chatKey===capture.chatKey&&s.state.id===capture.state.id&&this.powerId===id,'聊天或词条已切换，分批整理停止');const p=s.state.powers[id],plan=p.archiveBatch;if(!plan||plan.cursor>=plan.parts.length)break;const cursor=plan.cursor;this.ui.closeDialog();await this.reviewArchives({rescan:true,manualBatch:{id:plan.id,cursor},batchContinuous:continuous});if(run.stopped||!continuous||this.pendingArchiveReview||this.ensureStable().state.powers[id].archiveBatch.cursor===cursor)break;}while(!run.stopped);
    }finally{if(this.manualBatchRun===run)this.manualBatchRun=null;this.refresh();}
  },
  async clearArchiveBatch(){assert(!this.busy&&!this.archiveReviewJob&&!this.pendingArchiveReview&&!this.manualBatchRun,'请先取消任务或处理候选');const s=this.ensureStable(),id=this.powerId;await this.store.transact(next=>{delete next.powers[id].archiveBatch;},{captured:{chatKey:s.chatKey,stateId:s.state.id,revision:s.state.revision},facts:false});this.openArchiveBatch();this.refresh();},
  openArchiveRange(manualOnly=false) {
    const s=this.ensureStable(), p=s.state.powers[this.powerId]; assert(p?.active,'请先选择当前金手指');
    this.archiveRangeDraft={powerId:p.id,manualOnly,captured:{chatKey:s.chatKey,stateId:s.state.id,revision:s.state.revision}};
    this.ui.showArchiveRange(p,s.ctx.chat.length,manualOnly);
  },
  previewArchiveTagRead(data) {
    const draft=this.archiveRangeDraft;
    assert(draft,'请先打开读取范围');
    const {ctx,chatKey,state}=this.ensureStable();
    assert(chatKey===draft.captured.chatKey && state.id===draft.captured.stateId,'聊天已切换，请重新打开读取范围');
    const range=normalizeArchiveRange(data.values);
    const {from,to}=archiveRangeBounds({archiveReadRange:range},ctx.chat.length);
    const samples=[];
    for(let index=to-1;index>=from && samples.length<3;index--){
      const m=ctx.chat[index];
      if(!isArchiveDialogue(m))continue;
      const raw=m.mes??m.content??'';
      const before=archiveReadText(raw);
      const after=archiveReadText(raw,{readFilter:range.tagFilter});
      samples.unshift({floor:index+1,before:before.length,after:after.length,excerpt:after.slice(0,3000)});
    }
    this.ui.showArchiveTagPreview(samples);
  },
  async saveArchiveRange(data) {
    assert(!this.busy&&!this.mainBusy&&!this.committing,'请等待当前操作完成');
    const d=this.archiveRangeDraft;assert(d,'读取范围窗口已失效');this.ensureStable();
    const range=normalizeArchiveRange(data.values), auto=d.manualOnly?null:normalizeArchiveAuto(data.values);
    await this.store.transact(next=>{
      const power=next.powers[d.powerId];assert(power?.active,'接入已变化');
      power.archiveReadRange=range;
      if(auto)power.archiveAuto=auto;
    },{captured:d.captured,facts:false});
    this.archiveRangeDraft=null;this.ui.closeDialog();this.refresh();
    this.notice(d.manualOnly?'读取范围已保存，下次手动整理将使用此范围。':'更新设置已保存。自动按角色回复间隔处理新内容；读取范围用于手动补漏。');
  },

  reviewArchives(options = {}) {
    const snapshot = {...this.ensureStable({ model: true }), referenceOnly:!options.workflowResume}, power = snapshot.state.powers[options.powerId || this.powerId]; assert(power?.active, '请先选择已接入的金手指');
    const identity = stable({ chatKey: snapshot.chatKey, stateId: snapshot.state.id, revision: snapshot.state.revision, hashes: snapshot.hashes, powerId: power.id, rescan: Boolean(options.rescan || options.initial), automatic: Boolean(options.automatic), autoSave: Boolean(options.autoSave), playerNote: text(options.values?.playerNote || '', 4000).trim(), supplement: Boolean(options.supplement), setupReferences:Boolean(options.setupReferences),taishiDraft:options.taishiDraft||null,taishiEvolution:options.taishiEvolution||null,taishiBuild:options.taishiBuild||null,workflowRetryRole:options.workflowRetryRole||null,workflowResume:options.workflowResume||null, manualBatch:options.manualBatch||null, taishiScheduleEvent:options.taishiScheduleEvent?.id||null });
    const running = this.archiveReviewJob;
    if (running && !running.cancelled) {
      assert(running.identity === identity, '已有成果整理正在校验或保存，请等待完成');
      return running.promise;
    }
    assert(!this.pendingArchiveReview || Boolean(options.workflowResume), '已有待确认结果，请先保存或放弃，再开始新的整理');
    if(options.taishiBuild){validateTaishiBuild(options.taishiBuild);assert(isTaishi(power)&&options.setupReferences&&!options.autoSave&&!options.automatic&&options.referenceBatch,'世界书批次必须预览后保存');}
    if(options.taishiDraft){assert(isTaishi(power)&&!options.automatic&&!options.autoSave&&!options.setupReferences,'建档草案必须由玩家预览后保存');taishiDraftInstruction(options.taishiDraft);}
    if(options.taishiEvolution){assert(isTaishi(power)&&!options.automatic&&!options.autoSave&&!options.setupReferences&&!options.taishiDraft,'自主发展必须由玩家预览后保存');assert(text(options.values?.playerNote||'',4000).trim().length>=6,'请说明本次确认的内部历时');evolutionInstruction(power,options.taishiEvolution);}
    const request = { ...options, ...(options.taishiEvolution?{taishiEvolution:{...options.taishiEvolution}}:{}), ...(options.taishiDraft?{taishiDraft:{...options.taishiDraft}}:{}), powerId: power.id, ...(options.values ? { values: { ...options.values } } : {}) };
    const job = { identity, cancelled: false }; this.archiveReviewJob = job;
    job.promise = Promise.resolve().then(() => {
      if (job.cancelled) throw new DOMException('查询已取消', 'AbortError');
      this.store.assertCapture({ chatKey: snapshot.chatKey, stateId: snapshot.state.id, revision: snapshot.state.revision });
      // Chat/state capture above protects this job; source text is reference only.
      return this.performArchiveReview(request, job);
    }).finally(() => {
      if (this.archiveReviewJob === job) { this.archiveReviewJob = null; this.refresh(); }
    });
    return job.promise;
  },
  async performArchiveReview(options = {}, job = null) {
    const snapshot = {...this.ensureStable({ model: true }), referenceOnly:!options.workflowResume};
    const originalPower=snapshot.state.powers[options.powerId||this.powerId];
    let power=originalPower;assert(power?.active,'请先选择已接入的金手指');
    assert(!options.setupReferences||isTaishi(power),'只有太始天可以建立世界设定底稿');
    if(options.setupReferences)assert(power.taishiWorldStructure,'请先选择单世界或多世界建档结构，再导入个人世界书');
    if(options.setupReferences&&power.taishiWorldStructure.mode==='single'){const root=power.archives?.[power.taishiWorldStructure.worldId];assert(root&&root.specific?.recordId==='world'&&root.status!=='ended'&&archiveCurrent(root,snapshot.ctx.chat),'指定主世界已失效，请重新选择建档结构');}
    const playerNote = options.setupReferences ? '玩家请求从选定个人世界书中建立现有太始天设定底稿；逐项预览，确认后保存。' : text(options.values?.playerNote || '', 4000).trim();
    let sources = playerNote || options.manualBatch ? [] : archiveSources(snapshot.ctx.chat, snapshot.state, power, { rescan: Boolean(options.rescan || options.initial), automatic: Boolean(options.automatic) });
    if(options.manualBatch){assert(!playerNote&&!options.automatic&&!options.autoSave,'手动分批任务参数无效');const plan=power.archiveBatch;assert(plan?.id===options.manualBatch.id&&plan.cursor===options.manualBatch.cursor,'分批断点已变化');sources=archiveBatchSources(plan,snapshot.ctx.chat,archiveReadText);}
    if(options.workflowResume&&options.workflowSources){assert(Array.isArray(options.workflowSources)&&options.workflowSources.length<=80,'续跑正文范围无效');sources=clone(options.workflowSources);}
    if(options.automatic&&!playerNote&&!options.workflowResume)sources=requestSlice(sources,power);
    if(options.combinedFallback){
      assert(stable(sources[0])===stable(options.combinedFallback.source),'原楼层已变化，已跳过单独补跑');
      this.runtimeLog?.step(this.logTask,'合并失败后单独补跑',{floor:sources[0].index+1,reason:options.combinedFallback.reason});
    }
    if (options.supplement) assert(playerNote.length >= 6, '请用一句话说明已有情况或计划（至少6字）');
    this.runtimeLog?.step(this.logTask,'读取范围',{automatic:Boolean(options.automatic),rescan:Boolean(options.rescan||options.initial),range:power.archiveReadRange||{mode:'recent',recent:24},totalFloors:snapshot.ctx.chat.length,sources:sources.map(s=>({floor:s.index+1,swipe:s.swipeId+1,offset:s.offset,...readerReport(snapshot.ctx.chat[s.index]?.mes??snapshot.ctx.chat[s.index]?.content??'',s.content)}))});
    if (!sources.length && !playerNote) {
      const message=power.archiveReadRange?.tagFilter ? '没有可整理的新正文。可在读取范围中预览标签设置，未调用 AI。' : options.rescan || options.initial ? '未执行：当前聊天没有可核对的角色正文，未调用AI。' : '未执行：本轮没有未核对的新增正文；手动整理可重查近期内容，未调用AI。';
      this.notice(message);return {skipped:true,message};
    }
    const terminalOrders=terminalReviewOrders(snapshot.state,power,snapshot.ctx.chat),creationItems=creationReviewItems(snapshot.state,power,snapshot.ctx.chat);
    // Existing settlement jobs retain their single-model contract. Advanced
    // specialists only handle ordinary archive review, never reward settlement.
    const taishiWorkflow=isTaishi(power)&&power.taishiWorkflow===true&&collaborationSettings(power.taishiCollaboration).mode!=='single'&&(!playerNote||options.taishiEvolution)&&!options.setupReferences&&!options.taishiDraft&&!terminalOrders.length&&!creationItems.length;
    assert(!options.workflowResume||taishiWorkflow,'高级工作流已关闭或当前任务不支持续跑');
    let staging=null;
    const recheckArchiveReply=sources.length===1&&!playerNote&&!options.setupReferences&&!isTaishi(power)&&!terminalOrders.length&&!creationItems.length;
    const request = selectedSources => {const prompt=archivePrompt(staging?.power||power, selectedSources, snapshot.ctx.chat, playerNote, {automatic: Boolean(options.automatic), terminalOrders,creationItems,state:snapshot.state,setupReferences:Boolean(options.setupReferences),referenceBatch:options.referenceBatch||null,skipSetupPeople:Boolean(options.skipSetupPeople),taishiDraft:options.taishiDraft||null,taishiEvolution:options.taishiEvolution||null});prompt.recheckArchiveReply=recheckArchiveReply;return this.query(staging?staging.prompt(prompt):prompt, snapshot, {retryTransient:Boolean(options.automatic),singleAttempt:Boolean(options.combinedFallback),task:options.workflowRetryRole||(options.taishiDraft?'creation':options.setupReferences?'setup':'archive'),taishiWorkflow,collaboration:taishiWorkflow?collaborationSettings(power.taishiCollaboration):null,coordinateOnly:Boolean(options.coordinateOnly),referenceBatch:options.referenceBatch||null,workflowResume:options.workflowResume||null,workflowRetryRole:options.workflowRetryRole||null,validateWorkflowChanges:(changes,role,workflowDependencies)=>{const data={changes,workflowDependencies};const checked=normalizeArchiveBatch(data,power,sources,snapshot.ctx.chat,playerNote,snapshot.state);finalizeBatchLinks(checked,data);if(options.taishiEvolution)for(const c of checked.changes){const reason=evolutionConsequence(c,power);if(reason)checked.issues.push({kind:"高影响后果",name:c.name,reason});}return checked;},workflowOnAttempt:options.workflowOnAttempt,workflowOnCheckpoint:(workflowState,referenceFingerprint)=>{
      const state=clone(workflowState);for(const role of ['taishiWorld','taishiPeople'])if(state.stages[role].status==='pending')state.stages[role].status='failed';
      this.saveReviewCheckpoint({captured:{chatKey:snapshot.chatKey,stateId:snapshot.state.id,revision:snapshot.state.revision},contextHash:hash(stable(snapshot.hashes)),referenceFingerprint,powerId:power.id,sources,playerNote,data:{workflowState:state},changes:[],issues:[],terminalResults:[],creationResults:[],floorReviews:[],blockedFloors:sources.map(s=>s.index),readOnly:true,message:'任务中断，已保留成功阶段；请选择未完成阶段继续。',workflowOptions:{rescan:Boolean(options.rescan),initial:Boolean(options.initial),automatic:Boolean(options.automatic),...(options.manualBatch?{manualBatch:clone(options.manualBatch)}:{}),...(options.taishiEvolution?{taishiEvolution:clone(options.taishiEvolution),supplement:true,values:{playerNote},...(options.taishiScheduleEvent?{taishiScheduleEvent:clone(options.taishiScheduleEvent)}:{}),...(options.taishiTimeEvent?{taishiTimeEvent:clone(options.taishiTimeEvent)}:{})}:{})}});
     }});};
    const requestOne=async selectedSources=>{
      try{return await (options.combinedReply?options.combinedReply(snapshot,selectedSources):request(selectedSources));}catch(error){
        if(!error.archiveResponseFailure||sources.length>1)throw error;
        const f={...error.archiveResponseFailure,sourceIndexes:selectedSources.length?selectedSources.map(s=>s.index):[-1]};
        return {captured:f.captured,contextHash:f.contextHash,referenceFingerprint:f.referenceFingerprint,logId:this.logTask,data:{changes:[],rawFailures:[f],floorReviews:selectedSources.map(s=>({sourceIndex:s.index,status:'uncertain',changeCount:0})),historyIssues:(selectedSources.length?selectedSources:[{index:-1}]).map(s=>({kind:'分层请求',sourceIndex:s.index,name:s.index<0?'补充回复':'第 '+(s.index+1)+' 层',rawResponseFailure:true,reason:'原回复格式无效，已保留；可用AI只修复本段，不重新整理正文'})),message:'回复格式失败，原文已在本机保留；可修复格式后重新校验。'}};
      }
    };
    // Multi-model checkpoints and outstanding settlements are atomic.
    const layered=!options.combinedReply&&sources.length>1&&!playerNote&&!taishiWorkflow&&!terminalOrders.length&&!creationItems.length;
    if(layered&&(isTaishi(power)||archiveTablePolicy(power)))staging=createArchiveStaging(power,{normalize:normalizeArchiveBatch,apply:applyArchiveChanges,chat:snapshot.ctx.chat,state:snapshot.state});
    const check=()=>{if(job&&(job.cancelled||this.archiveReviewJob!==job))throw new DOMException('查询已取消','AbortError');this.store.assertCapture({chatKey:snapshot.chatKey,stateId:snapshot.state.id,revision:snapshot.state.revision});assert(hash(stable(chatHashes(getContext().chat)))===hash(stable(snapshot.hashes)),'整理期间剧情已变化，请重查');};
    const result=layered?await reviewHistory(sources,groupedReader(sources,power,requestOne,check,(from,to)=>this.runtimeLog?.step(this.logTask,"缩小合并批次",{from,to})),{check,stage:(data,source)=>staging?staging.accept(data,source):data,progress:(part,total,floor)=>{this.notice(`正在整理 ${part}/${total} · 第 ${floor} 层，可取消`);this.runtimeLog?.step(this.logTask,'分层进度',{part,total,floor});}}):await requestOne(sources);
    if(!result.captured){result.captured={chatKey:snapshot.chatKey,stateId:snapshot.state.id,revision:snapshot.state.revision};result.contextHash=hash(stable(snapshot.hashes));result.logId=this.logTask;}

    if (job && (job.cancelled || this.archiveReviewJob !== job)) throw new DOMException('查询已取消', 'AbortError');
    if(result.archiveRebased)power=snapshot.state.powers[originalPower.id];
    const retainRejected=issue=>{
      const pending={...result,powerId:power.id,sources,playerNote,setupReferences:Boolean(options.setupReferences),...(options.taishiBuild?{taishiBuild:clone(options.taishiBuild)}:{}),changes:[],terminalResults:[],creationResults:[],floorReviews:[],issues:[issue],blockedFloors:sources.map(s=>s.index),readOnly:true};
      this.pendingArchiveReview=pending;this.saveReviewCheckpoint(pending);
      this.runtimeLog?.step(result.logId,'校验结果',{accepted:0,issues:pending.issues,blockedFloors:pending.blockedFloors.map(i=>i+1)});this.runtimeLog?.patch(result.logId,{partial:true,noUpdates:true});
      this.notice(issue.reason,true);if(!options.silent)this.ui.showArchiveReview(pending,power,snapshot.ctx.chat);
    };
    const list=inspectArchiveList(result.data);this.runtimeLog?.step(result.logId,'候选列表检查',list.diagnostic);
    if(list.issue)return retainRejected(list.issue);
    result.data=list.data;
    if(options.skipSetupPeople){const people=new Set(result.data.changes.filter(r=>r.recordId==='companion'||r.type==='member'&&!r.recordId).flatMap(r=>[r.name,r.archiveId].filter(Boolean)));result.data={...result.data,changes:result.data.changes.filter(r=>r.recordId!=='companion'&&!(r.type==='member'&&!r.recordId)&&!(r.recordId==='relation'&&[r.details?.subject_id,r.details?.target_id].some(id=>people.has(id)||power.archives?.[id]?.specific?.recordId==='companion')))};}
    let structured,prepared,batch,guide=null;
    try{
      const unwrapped={...result.data,changes:result.data.changes.map(unwrapArchiveInput)};
      structured=options.setupReferences&&isTaishi(power)?prepareStructureImport(unwrapped,power):{data:unwrapped,converted:0};
      if(options.taishiDraft?.kind==='companion'&&options.taishiDraft.joining==='direct')for(const raw of structured.data.changes){
        if(raw?.recordId==='companion'&&raw.details&&typeof raw.details==='object'&&!Array.isArray(raw.details))raw.details={...raw.details,relationship:'玩家确认采用后作为太始天眷属加入'};
      }
      prepared=isTaishi(power)?preparePersonSources(structured.data,options.setupReferences||options.taishiDraft?.kind==='companion'&&options.referenceBatch?(options.referenceBatch||result.referencePacket):null,power):{data:structured.data};
      batch=normalizeArchiveBatch(prepared.data,power,sources,snapshot.ctx.chat,playerNote,snapshot.state,{strictProtocol:!playerNote,chronological:layered||Boolean(options.combinedReply&&sources.length>1),playerJoining:options.taishiDraft?.kind==='companion'&&options.taishiDraft.joining==='direct'});
    }catch(error){
      if(error.name==='AbortError')throw error;
      return retainRejected({kind:'候选结构',name:'返回结果',reason:'本地结构校验未完成，原始候选已保留：'+error.message,diagnostic:{stage:'batch_validation',code:'batch_structure_invalid',exception:error.name,count:result.data.changes.length}});
    }
    if(result.data.historyIssues?.length){batch.issues.push(...result.data.historyIssues);batch.blockedFloors=[...new Set([...batch.blockedFloors,...result.data.historyIssues.map(i=>i.sourceIndex)])];}
    if(isTaishi(power))attachPersonSources(batch,prepared);
    if(taishiWorkflow&&result.data.workflowIssues?.length){batch.issues.push(...result.data.workflowIssues);batch.blockedFloors=[...new Set([...batch.blockedFloors,...result.data.workflowIssues.flatMap(i=>Number.isSafeInteger(i.sourceIndex)?[i.sourceIndex]:sources.map(s=>s.index))])];}
    if(isTaishi(power)&&!options.taishiDraft&&!options.setupReferences&&!playerNote)filterPeopleBatch(batch,power);
    if(options.taishiScheduleEvent&&!batch.issues.length)this.ensureScheduledTimeCandidate(batch,power,options.taishiScheduleEvent);
    if(options.taishiEvolution)protectEvolution(batch,power,options.taishiEvolution,{alreadyAdopted:Boolean(options.workflowResume?.evolutionAdopted)});
    if(isTaishi(power))protectPeopleIdentity(batch,power,options.taishiDraft);
    if(options.taishiTimeEvent){assertStoryTime(power,snapshot.ctx.chat,options.taishiTimeEvent);for(const c of batch.changes){c.source={type:'story',...(c.recovery?{contextReset:true}:{}),note:'玩家采用正文历时的发展候选（AI创作） #'+options.taishiTimeEvent.id,quote:options.taishiTimeEvent.quote,anchor:clone(options.taishiTimeEvent.anchor)};if(c.id===options.taishiTimeEvent.worldId)c.specific.fields.clock=((c.before?.specific?.fields.clock||'起点未登记')+'；已采用正文历时：'+options.taishiTimeEvent.quote).slice(-4000);}}
    if(options.taishiScheduleEvent){
      this.assertTaishiScheduleEvent(power,options.taishiScheduleEvent,snapshot.ctx.chat);
      this.ensureScheduledTimeCandidate(batch,power,options.taishiScheduleEvent);
      for(const c of batch.changes)c.source={type:'story',note:'AI 自主发展候选，经玩家确认采用；按剧情时间 #'+options.taishiScheduleEvent.id,quote:'剧情时间：'+options.taishiScheduleEvent.from.raw+' → '+options.taishiScheduleEvent.to.raw,anchor:clone(options.taishiScheduleEvent.to.anchor),anchors:[clone(options.taishiScheduleEvent.from.anchor),clone(options.taishiScheduleEvent.to.anchor)]};
    }
    if(options.taishiDraft)protectTaishiDraft(batch,options.taishiDraft);
    if(!playerNote&&!options.taishiEvolution&&!options.taishiTimeEvent)reviewFloorCoverage(batch,prepared.data,sources,{required:isTaishi(power)||Boolean(options.combinedReply)});
    if(options.combinedReply&&batch.issues.length&&batch.issues.every(issue=>issue.kind==='逐层核对')){
      const reason='楼层核对数量与有效成果不一致';
      this.runtimeLog?.step(result.logId,'合并结果未采用',{floor:sources[0].index+1,reason});
      throw Object.assign(Error(reason),{combinedSectionIssue:true});
    }
    const concurrentChanges=result.archiveRebased?batch.changes.filter(change=>{
      if(!change.id)return false;
      const before=originalPower.archives?.[change.id],latest=change.before;
      if(!before||!latest||change.recovery||before.name!==latest.name||before.type!==latest.type||before.module!==latest.module||before.specific?.recordId!==latest.specific?.recordId)return true;
      const conflict=(oldValue,newValue,proposed)=>oldValue!==newValue&&newValue!==proposed;
      return conflict(before.status,latest.status,change.status)||
        Object.entries(change.patch).some(([key,value])=>conflict(before.fields[key],latest.fields[key],value))||
        Object.entries(change.specific?.fields||{}).some(([key,value])=>conflict(before.specific?.fields[key],latest.specific?.fields[key],value));
    }):[];
    if(result.archiveRebased)this.runtimeLog?.step(result.logId,'按最新档案复核',{floors:sources.map(s=>s.index+1),conflictIds:concurrentChanges.map(c=>c.id)});
    if(options.setupReferences){
      protectTaishiBaseline(batch,power.taishiWorldStructure?.worldId);
      const names=(this.referenceLast?.books||[]).map(b=>b.name).join('、');
      for(const c of batch.changes)c.source.note=('玩家确认个人世界书设定底稿'+(options.taishiBuild?' · 第 '+(options.taishiBuild.next+1)+'/'+options.taishiBuild.total+' 批':'')+(names?'：'+names:'')).slice(0,600);
    }
    if(!isMmlc(power)&&result.data.guide){try{guide=normalizePlayerGuide(result.data.guide,power,{issues:batch.issues});}catch(e){batch.issues.push({kind:'玩法说明',name:power.name,reason:e.message});}}
    finalizeBatchLinks(batch,prepared.data);
    const reviewed={...result,...batch,layered,guide,skipSetupPeople:Boolean(options.skipSetupPeople),...(options.taishiScheduleEvent?{taishiScheduleEvent:clone(options.taishiScheduleEvent)}:{}),...(options.manualBatch?{manualBatch:{...options.manualBatch},batchContinuous:Boolean(options.batchContinuous)}:{}),...(options.taishiTimeEvent?{taishiTimeEvent:clone(options.taishiTimeEvent)}:{}),...(taishiWorkflow?{workflowOptions:{...(options.taishiScheduleEvent?{taishiScheduleEvent:clone(options.taishiScheduleEvent)}:{}),...(options.manualBatch?{manualBatch:{...options.manualBatch}}:{}),rescan:Boolean(options.rescan),initial:Boolean(options.initial),automatic:Boolean(options.automatic),...(options.taishiEvolution?{taishiEvolution:clone(options.taishiEvolution),...(options.taishiTimeEvent?{taishiTimeEvent:clone(options.taishiTimeEvent)}:{}),supplement:true,values:{playerNote}}:{})}}:{}),...(options.taishiBuild?{taishiBuild:{...options.taishiBuild,skipped:[...options.taishiBuild.skipped]}}:{}),...(options.taishiEvolution?{taishiEvolution:options.taishiEvolution}:{}),...(options.taishiDraft?{taishiDraft:options.taishiDraft}:{}),message:[String(result.data.message||''),batch.ignoredChanges.length?'已自动忽略 '+batch.ignoredChanges.length+' 项过期状态快照，较新档案保留。':'',structured.converted?'已按玩家选择的单世界结构，将 '+structured.converted+' 项板块候选归为地域，原始资料保留。':'',batch.skippedPeople?.length?'按筛选跳过 '+batch.skippedPeople.length+' 名人物，已有档案保留。':'',batch.skippedOwnership.length?`已跳过 ${batch.skippedOwnership.length} 项其他金手指对象：${batch.skippedOwnership.map(r=>r.name+'（'+r.ownerName+'）').join('、')}`:''].filter(Boolean).join('；'),playerNote,setupReferences:Boolean(options.setupReferences),powerId:power.id,automaticStart:options.automatic?power.autoArchiveStart??sources[0]?.index:undefined,sources};
    if(options.taishiDraft)this.taishiDraft=null;
    if(options.taishiEvolution)this.taishiEvolutionDraft=null;
    this.runtimeLog?.step(result.logId,'校验结果',{accepted:batch.changes.length,ignoredSnapshots:batch.ignoredChanges.length,arrangements:batch.terminalResults.length,creations:batch.creationResults.length,issues:batch.issues,skippedOwnership:batch.skippedOwnership,blockedFloors:batch.blockedFloors.map(i=>i+1)});
    if(batch.issues.length){this.runtimeLog?.patch(result.logId,{partial:true});this.aiActivity?.warning?.('部分条目待处理，有效更新已单独整理；可直接打开剩余候选。');}
    if(batch.issues.length&&!batch.changes.length&&!batch.terminalResults.length&&!batch.creationResults.length&&!guide){reviewed.readOnly=true;this.pendingArchiveReview=reviewed;this.saveReviewCheckpoint(reviewed);this.runtimeLog?.patch(result.logId,{noUpdates:true});this.notice(`本次 ${batch.issues.length} 项未通过校验，未推进读取进度。请打开剩余候选处理。`,true);if(!options.silent)this.ui.showArchiveReview({...reviewed,readOnly:true},power,snapshot.ctx.chat);return;}
    const needsScopeConfirmation=isTaishi(power)&&reviewed.changes.some(c=>!c.before);
    if(options.manualBatch&&options.batchContinuous&&!batch.issues.length&&!needsScopeConfirmation){
      await this.commitArchiveReview(reviewed,new Map(reviewed.changes.map((c,i)=>[i,c.id])),{terminalChosen:new Set(reviewed.terminalResults.map((_,i)=>i)),creationChosen:new Set(reviewed.creationResults.map((_,i)=>i))});this.notice('本批已保存；连续处理可随时取消，已保存批次和日志保留。');return;
    }
    if (!(taishiWorkflow&&batch.issues.length) && !concurrentChanges.length && !batch.issues.some(i=>i.repairable||i.conflicts?.length) && !needsScopeConfirmation && !options.setupReferences && options.autoSave && !reviewed.creationResults.some(c=>c.recovery) && !reviewed.changes.some(c => c.recovery) && !reviewed.terminalResults.some(c => c.recovery)) {
      assert(!this.pendingArchiveReview, '已有待确认结果，自动更新暂停');
      const committed = await this.commitArchiveReview(reviewed, new Map(reviewed.changes.map((c, i) => [i, c.id])), { automatic: true });
      this.archiveAutoIncomplete ||= {};this.archiveAutoIncomplete[power.id]=Boolean(reviewed.blockedFloors.length);
      this.archiveAutoStatus ||= {}; this.archiveAutoStatus[power.id] = committed?.save?.verified===false?'本机已保存，酒馆待核实':'已保存本批成果';
      if(committed?.save?.verified===false)this.runtimeLog?.patch(result.logId,{partial:true});
      return this.notice(`${reviewed.issues.length?'部分更新已保存，'+reviewed.issues.length+' 项待重查（见运行日志）。':''}自动更新已保存：${committed?.counts?.objects??reviewed.changes.length} 个档案对象、${reviewed.terminalResults.length} 项安排进展、${reviewed.creationResults.length} 项拟定进展。${reviewed.skippedOwnership.length?' 已跳过 '+reviewed.skippedOwnership.length+' 项其他金手指对象。':''}${committed?.save?.verified === false ? committed.save.note : ''}`);
    }
    if(concurrentChanges.length)reviewed.message='这些档案在整理期间更新过，请核对再保存：'+concurrentChanges.map(c=>c.name).join('、')+'。'+reviewed.message;
    this.pendingArchiveReview = reviewed;this.saveReviewCheckpoint(reviewed);
    if (!options.silent) this.ui.showArchiveReview(this.pendingArchiveReview, power, snapshot.ctx.chat);
    else this.notice(needsScopeConfirmation?'太始天发现新的关联对象，请打开待确认核对归属；本轮未自动保存。':[...reviewed.changes,...reviewed.terminalResults,...reviewed.creationResults].some(c => c.recovery) ? 'AI已重新整理来源失效的档案，请打开首页确认恢复；尚未自动保存。' : 'AI已整理本轮变化，打开首页查看并接受。');
    this.refresh();
  },
  async retryTaishiWorkflow(role,coordinateOnly=false){
    assert(!this.busy&&!this.mainBusy&&!this.committing&&!this.archiveReviewJob,'请等待当前任务结束');
    const pending=this.pendingArchiveReview,s=this.ensureStable({model:true});
    assert(pending?.data?.workflowState&&pending.powerId===this.powerId,'续跑候选已失效，请重新核对');
    this.store.assertCapture(pending.captured);
    assert(hash(stable(s.hashes))===pending.contextHash,'剧情已变化，请放弃旧候选后重新核对');
    await this.assertReviewReferences(pending);
    const stage=pending.data.workflowState.stages[role];assert(stage&&(stage.status==='failed'||stage.status==='pending'||coordinateOnly&&pending.data.workflowState.coordination?.status==='pending'),'此阶段无需续跑');
    return this.reviewArchives({...pending.workflowOptions,autoSave:false,silent:false,workflowSources:clone(pending.sources),workflowResume:clone(pending.data.workflowState),workflowRetryRole:role,coordinateOnly,workflowOnAttempt:(task,attempts)=>{assert(this.pendingArchiveReview===pending,'续跑候选已失效');pending.data.workflowState.stages[task].attempts=attempts;}});
  },
  async repairArchiveWithAI(){
    assert(!this.busy&&!this.mainBusy&&!this.committing&&!this.archiveReviewJob,'请等待当前任务结束');
    const pending=this.pendingArchiveReview;assert(pending,'候选已失效');
    assert(!pending.taishiEvolution&&!pending.taishiDraft&&!pending.taishiTimeEvent&&!pending.taishiScheduleEvent,'创作与历时候选请使用原任务续跑');
    const snapshot=this.ensureStable({model:true});this.store.assertCapture(pending.captured);
    assert(hash(stable(snapshot.hashes))===pending.contextHash,'剧情已变化，请重新核对');
    await this.assertReviewReferences(pending);
    const reference=pending.setupReferences?await this.readReviewReferences(pending):null;
    this.store.assertCapture(pending.captured);
    if(reference)assert(reference.fingerprint===pending.referenceFingerprint,'本批原文已变化，请重新核对');
    const originalHash=hash(stable(pending.data));
    const power=snapshot.state.powers[pending.powerId],rawRepair=Boolean(pending.data.rawFailures?.length);
    const localRecovered=rawRepair?repairRawResponseLocally(pending,power):null;
    let localOnly=Boolean(localRecovered);
    if(!rawRepair&&!pending.setupReferences&&!isTaishi(power)&&!isMmlc(power)&&!pending.data.historyIssues?.length&&pending.issues?.length&&pending.issues.every(i=>i.kind==='成果')){
      const local=normalizeArchiveBatch(pending.data,power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state,{chronological:Boolean(pending.layered)});
      localOnly=!local.issues.length&&!local.skippedOwnership.length&&local.changes.length>0;
    }
    const prompt=localOnly?null:rawRepair?responseRepairPrompt(pending,power):archiveRepairPrompt(pending,power,reference);
    // Checkpoint before the paid request: cancellation and invalid replies keep the old preview.
    this.saveReviewCheckpoint(pending);
    const emptyReference={payload:{books:[]},summary:[],characters:0,fingerprint:''};
    const result=localOnly?null:await this.query(prompt,snapshot,{task:pending.setupReferences?'setup':'archive',referenceBatch:emptyReference});
    assert(this.pendingArchiveReview===pending,'待确认结果已变化，未采用旧修复');this.store.assertCapture(pending.captured);
    assert(hash(stable(this.ensureStable().hashes))===pending.contextHash,'剧情已变化，未采用旧修复');
    await this.assertReviewReferences(pending);
    assert(this.pendingArchiveReview===pending&&hash(stable(pending.data))===originalHash,'修复期间候选已变化，原候选保留');
    const recovered=localRecovered||(rawRepair?mergeRepairedResponse(pending,result.data,power):null);
    const repairedGuide=recovered?.data.guide?normalizePlayerGuide(recovered.data.guide,power):pending.guide;
    const repaired=rawRepair?{data:recovered?.data||pending.data,attempted:recovered?[0]:[]}:localOnly?{data:pending.data,attempted:[]}:applyArchiveRepairResponse(pending,result.data,power,snapshot.state);
    if(!localOnly&&!repaired.attempted.length){this.notice('AI未找到有依据的修复，原候选已保留。');return;}
    const structured=pending.setupReferences?prepareStructureImport(repaired.data,power):{data:repaired.data};
    const prepared=isTaishi(power)?preparePersonSources(structured.data,reference,power):{data:structured.data};
    const batch=normalizeArchiveBatch(prepared.data,power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state,{chronological:Boolean(pending.layered)});
    if(isTaishi(power)){
      attachPersonSources(batch,prepared);protectPeopleIdentity(batch,power);
      if(pending.setupReferences)protectTaishiBaseline(batch,power.taishiWorldStructure?.worldId);
      else if(!pending.playerNote)filterPeopleBatch(batch,power);
    }
    finalizeBatchLinks(batch,prepared.data);
    // Retain source/reference failures outside the raw-field normalizer.
    const extra=(pending.issues||[]).filter(i=>i.kind!=='成果'&&i.kind!=='逐层核对'&&i.diagnostic?.stage!=='reference_validation'&&!(recovered&&i.rawResponseFailure&&recovered.sourceIndexes.has(i.sourceIndex)));
    batch.issues.push(...extra);
    // Missing per-floor reports are not a save gate. Actual request/reference
    // failures still block the affected source until it is checked.
    batch.blockedFloors=[...new Set([...batch.blockedFloors,...batch.issues.flatMap(i=>Number.isSafeInteger(i.sourceIndex)?[i.sourceIndex]:pending.sources.map(s=>s.index))])];
    if(!pending.playerNote&&!pending.taishiEvolution&&!pending.taishiTimeEvent)reviewFloorCoverage(batch,structured.data,pending.sources,{required:isTaishi(power)});
    // Only publish after validation. Persisted archives and batch cursor are untouched.
    const noImprovement=batch.changes.length<=pending.changes.length&&batch.issues.length>=pending.issues.length;
    Object.assign(pending,batch,{data:structured.data,guide:repairedGuide,readOnly:!batch.changes.length&&!batch.terminalResults.length&&!batch.creationResults.length&&!repairedGuide});
    this.saveReviewCheckpoint(pending);
    this.runtimeLog?.step(this.logTask,'AI修复待确认候选',{presetId:'wjwk.pending-repair.v1',localOnly,attempted:repaired.attempted.length,remaining:batch.issues.length,accepted:batch.changes.length,noImprovement});
    this.runtimeLog?.step(this.logTask,'校验结果',{accepted:batch.changes.length,issues:batch.issues,blockedFloors:batch.blockedFloors});
    this.ui.showArchiveReview(pending,power,snapshot.ctx.chat);this.refresh();
    this.notice(localOnly?(batch.issues.length?'已自动修复部分格式，其余未通过项保留。':'格式已修复并校验通过，请核对后接受更新。'):!batch.changes.length&&!batch.terminalResults.length&&!batch.creationResults.length&&batch.issues.length?'修复完成，但仍无可保存成果，请查看未通过原因。':noImprovement?'本次 AI 修复未改善校验结果，请查看未通过原因。':batch.issues.length?'修复结果已重新校验，有效项可先接受。':'失败项已修复并通过校验，请核对后接受更新。');
  },
  async retryArchiveReferences(){
    assert(!this.busy&&!this.mainBusy&&!this.committing,'请等待当前任务结束');
    const pending=this.pendingArchiveReview;assert(pending?.setupReferences,'此候选不是世界书构建结果');
    const snapshot=this.ensureStable();this.store.assertCapture(pending.captured);
    assert(hash(stable(snapshot.hashes))===pending.contextHash,'剧情已变化，请重新核对');
    const reference=await this.readReviewReferences(pending);
    assert(reference.fingerprint===pending.referenceFingerprint,'本批原文已变化，请重新核对');
    this.store.assertCapture(pending.captured);
    const power=snapshot.state.powers[pending.powerId];
    const failed=new Set(pending.issues.filter(i=>i.diagnostic?.stage==='reference_validation'||/原文$/.test(i.kind)).flatMap(i=>Number.isSafeInteger(i.index)?[i.index]:pending.data.changes.flatMap((raw,index)=>raw.name===i.name?[index]:[])));
    const data={...pending.data,changes:pending.data.changes.map((raw,i)=>{const row=unwrapArchiveInput(raw);if(failed.has(i)){delete row.settingRefs;}return row;})};
    if(pending.taishiBuild){pending.skipSetupPeople??=!reference.payload.books.flatMap(b=>b.entries).every(e=>/^【人物】/.test(e.title));if(pending.skipSetupPeople)data.changes=data.changes.filter(r=>r.recordId!=='companion'&&!(r.recordId==='relation'&&[r.details?.subject_id,r.details?.target_id].some(id=>power.archives?.[id]?.specific?.recordId==='companion')));}
    const structured=prepareStructureImport(data,power),prepared=preparePersonSources(structured.data,reference,power);
    const batch=normalizeArchiveBatch(prepared.data,power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state,{chronological:Boolean(pending.layered)});
    attachPersonSources(batch,prepared);protectPeopleIdentity(batch,power,pending.taishiDraft);protectTaishiBaseline(batch,power.taishiWorldStructure?.worldId);finalizeBatchLinks(batch,prepared.data);
    const noImprovement=batch.changes.length<=pending.changes.length&&batch.issues.length>=pending.issues.length;
    Object.assign(pending,batch,{data:structured.data,referencePacket:reference,readOnly:!batch.changes.length&&!batch.terminalResults.length&&!batch.creationResults.length&&!pending.guide&&batch.issues.length>0});
    this.saveReviewCheckpoint(pending);
    this.runtimeLog?.step(pending.logId,'本地原文复核',{accepted:batch.changes.length,issues:batch.issues.map(i=>({code:i.diagnostic?.code||'validation_rejected',recordId:i.diagnostic?.recordId}))});
    this.ui.showArchiveReview(pending,power,snapshot.ctx.chat);this.refresh();
    this.notice(batch.issues.length?'已重新核对原文，未确定部分继续保留。':'原文关联已修复，请确认保存。');
  },
  async repairArchiveCandidate(data) {
    assert(!this.busy&&!this.mainBusy&&!this.committing,'请等待当前任务结束');
    const pending=this.pendingArchiveReview;assert(pending,'候选已失效');
    const snapshot=this.ensureStable();this.store.assertCapture(pending.captured);
    assert(hash(stable(snapshot.hashes))===pending.contextHash,'剧情已变化，请重新核对');
    await this.assertReviewReferences(pending);
    this.store.assertCapture(pending.captured);
    const issue=pending.issues[Number(data.index)];assert(issue?.repairable&&issue.candidate,'此条目无法本地修正');
    const power=snapshot.state.powers[pending.powerId],targetId=data.targetArchiveId;
    if(targetId!==undefined){
      const targets=issue.archiveTargets,target=power.archives?.[targetId];
      assert(typeof targetId==='string'&&targets?.options?.some(o=>o.id===targetId)&&target?.specific?.recordId===targets.recordId&&target.specific.adapterId===(customTable(power,targets.recordId)?CUSTOM_TABLE_ADAPTER:archiveReviewConfig(power)?.id),'请选择本次候选列出的同一子表原档案');
    }
    let raw;
    if(targetId!==undefined){raw={...clone(issue.candidate),archiveId:targetId,operation:'update'};}
    else if(data.values?.['repair-form:'+data.index]){
      raw=clone(issue.candidate);
      const nextFields={...(raw.fields&&typeof raw.fields==='object'?raw.fields:{})},nextDetails={...(raw.details&&typeof raw.details==='object'?raw.details:{})};
      const fPrefix=`repair-field:${data.index}:`,dPrefix=`repair-detail:${data.index}:`;
      for(const [k,v] of Object.entries(data.values||{})){
        if(k.startsWith(fPrefix))nextFields[k.slice(fPrefix.length)]=String(v??'').trim();
        else if(k.startsWith(dPrefix))nextDetails[k.slice(dPrefix.length)]=String(v??'').trim();
      }
      if(Object.keys(nextFields).length)raw.fields=nextFields;
      if(Object.keys(nextDetails).length)raw.details=nextDetails;
      const jsonOverride=String(data.values?.['repair-candidate:'+data.index]||'').trim();
      if(jsonOverride&&jsonOverride!==JSON.stringify(issue.candidate,null,2))raw=JSON.parse(jsonOverride);
    }else{raw=JSON.parse(String(data.values?.['repair-candidate:'+data.index]||''));}
    assert(raw&&typeof raw==='object'&&!Array.isArray(raw),'候选须为一个对象');
    // Editing values cannot change the captured owner, identity or evidence.
    for(const key of ['ownerPowerId',...(targetId!==undefined?[]:['archiveId']),'name','type','recordId','status','sourceIndex','quote','ruleQuote','module'])
      assert(stable(raw[key]??null)===stable(issue.candidate[key]??null),'只能修正字段，不能改变身份或来源：'+key);
    const original=pending.data.changes[issue.index];
    assert(original,'原始候选不存在');
    const fixed=unwrapArchiveInput(raw);
    const trial=normalizeArchiveBatch({...pending.data,changes:pending.data.changes.map((c,i)=>i===issue.index?fixed:c)},power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state,{chronological:Boolean(pending.layered)});
    assert(!trial.issues.some(i=>i.kind==='成果'&&i.index===issue.index),trial.issues.find(i=>i.kind==='成果'&&i.index===issue.index)?.reason||'修正内容与整批候选冲突');
    const trialChange=trial.changes.find(c=>c.inputIndex===issue.index);
    const checked=trialChange?.pendingLinks?.length?{...trial,changes:[{...clone(trialChange),inputIndex:0}],issues:[]}:normalizeArchiveBatch({changes:[fixed]},power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state);
    assert(checked.changes.length===1&&!checked.issues.length,checked.issues[0]?.reason||'字段仍未通过校验');
    if(pending.setupReferences){
      const prepared=preparePersonSources({changes:[{...fixed,...(original.settingRefs?{settingRefs:original.settingRefs}:{})}]},await this.readReviewReferences(pending),power);
      attachPersonSources(checked,prepared);
      protectTaishiBaseline(checked,power.taishiWorldStructure?.worldId);protectPeopleIdentity(checked,power,pending.taishiDraft);
    }
    assert(checked.changes.length===1&&!checked.issues.length,checked.issues[0]?.reason||'设定与已保存档案冲突');
    const change=checked.changes[0],old=pending.changes.find(c=>c.inputIndex===issue.index);
    if(old?.specific?.fields.source_profile&&change.specific){change.specific.fields.source_profile=old.specific.fields.source_profile;}
    change.inputIndex=issue.index;
    pending.changes=pending.changes.filter(c=>c.inputIndex!==issue.index);pending.changes.push(change);
    pending.data.changes[issue.index]=fixed;
    pending.issues=pending.issues.filter((i,n)=>n!==Number(data.index)&&i.kind!=='逐层核对');
    pending.blockedFloors=[...new Set(pending.issues.flatMap(i=>pending.sources.some(s=>s.index===i.sourceIndex)?[i.sourceIndex]:pending.sources.map(s=>s.index)))];
    if(!pending.playerNote&&!pending.taishiEvolution&&!pending.taishiTimeEvent)reviewFloorCoverage(pending,pending.data,pending.sources,{required:isTaishi(power)});
    pending.readOnly=false;this.saveReviewCheckpoint(pending);this.ui.showArchiveReview(pending,power,snapshot.ctx.chat);
    this.notice('字段修正已通过校验，请确认保存。');
  },
  repairArchiveConflict(data) {
    assert(!this.busy&&!this.mainBusy&&!this.committing,'请等待当前任务结束');
    const pending=this.pendingArchiveReview;assert(pending,'预览已失效，请重查');
    const snapshot=this.ensureStable();this.store.assertCapture(pending.captured);
    assert(hash(stable(snapshot.hashes))===pending.contextHash,'剧情已变化，请重查');
    const issue=pending.issues[Number(data.index)];assert(issue?.conflicts?.length&&issue.candidate,'此候选无需修正或已失效');
    const power=snapshot.state.powers[pending.powerId],raw=issue.candidate,before=raw.archiveId?power.archives[raw.archiveId]:findArchiveObject(power,raw.name,raw.module,isTaishi(power)?raw.recordId:undefined);
    const resolutions={};for(let i=0;i<issue.conflicts.length;i++){const conflict=issue.conflicts[i],choice=data.values?.['conflict:'+data.index+':'+i];assert(['left','right','custom'].includes(choice),'请选择字段内容');resolutions[conflict.key]=choice==='custom'?String(data.values?.['conflict-text:'+data.index+':'+i]||''):conflict[choice];}
    const fixed=canonicalFields({...raw,type:before?.type||raw.type},ARCHIVE_FIELDS,archiveReviewConfig(power)?.records.find(r=>r.id===raw.recordId),{resolutions});
    // Revalidate against the whole captured batch, including same-floor duplicates.
    const index=pending.data.changes.findIndex(c=>stable(c)===stable(raw));assert(index>=0,'候选原文已变化');
    const trialData={...pending.data,changes:pending.data.changes.map((c,i)=>i===index?fixed:c)};
    const trial=normalizeArchiveBatch(trialData,power,pending.sources,snapshot.ctx.chat,'',snapshot.state,{chronological:Boolean(pending.layered)});
    assert(!trial.issues.some(i=>i.kind==='成果'&&i.index===index),trial.issues.find(i=>i.kind==='成果'&&i.index===index)?.reason||'修正内容与同层候选冲突');
    const checked=normalizeArchiveBatch({changes:[fixed]},power,pending.sources,snapshot.ctx.chat,'',snapshot.state);
    assert(checked.changes.length===1&&!checked.issues.length,checked.issues[0]?.reason||'修正内容未通过校验');
    checked.changes[0].chronological=Boolean(pending.layered);pending.changes.push(checked.changes[0]);pending.changes.sort((a,b)=>a.source.anchor.index-b.source.anchor.index);
    // Match the captured response; repairs never send a second model request.
    pending.data.changes[index]=fixed;
    pending.issues.splice(Number(data.index),1);pending.issues=pending.issues.filter(i=>i.kind!=='逐层核对');
    const blocked=new Set();for(const i of pending.issues){if(Number.isSafeInteger(i.sourceIndex)&&pending.sources.some(s=>s.index===i.sourceIndex))blocked.add(i.sourceIndex);else for(const source of pending.sources)blocked.add(source.index);}
    pending.blockedFloors=[...blocked];
    if(!pending.playerNote&&!pending.taishiEvolution&&!pending.taishiTimeEvent)reviewFloorCoverage(pending,pending.data,pending.sources,{required:isTaishi(power)});
    pending.readOnly=false;this.saveReviewCheckpoint(pending);
    this.ui.showArchiveReview(pending,power,snapshot.ctx.chat);this.notice('字段已修正，尚未写入档案；请核对后接受更新。');
  },
  async applyArchiveReview(data) {
    assert(!this.busy && !this.mainBusy && !this.committing, '请等待当前操作完成');
    const current=this.pendingArchiveReview;assert(current,'预览已失效，请重新核对');
    const snapshot=this.ensureStable(),power=snapshot.state.powers[current.powerId];
    const pending={...current,changes:current.changes.slice()};
    const form = new FormData(data.form), chosen = new Map(form.getAll('archive-change').map(i => [Number(i), form.get(`target:${i}`) || null]));
    const terminalChosen = new Set(form.getAll('terminal-result').map(Number)),creationChosen=new Set(form.getAll('creation-result').map(Number));
    assert([...creationChosen].every(i=>Number.isInteger(i)&&i>=0&&i<(pending.creationResults||[]).length),'拟定进展选择项无效');
    assert(!pending.changes.length && !pending.terminalResults?.length && !pending.creationResults?.length || chosen.size || terminalChosen.size || creationChosen.size, '请选择要保存的变化；取消不会推进核对进度');
    assert([...terminalChosen].every(i=>Number.isInteger(i)&&i>=0&&i<(pending.terminalResults||[]).length),'安排结果选择项无效');
    assert([...chosen.keys()].every(i => Number.isInteger(i) && i >= 0 && i < pending.changes.length), '选择项无效');
    for(const i of chosen.keys()){
      const original=pending.changes[i];
      if(!canEditArchiveCandidate(pending,power,original))continue;
      const c=clone(original),editedName=form.get(`edit-name:${i}`),editedStatus=form.get(`edit-status:${i}`);
      if(!c.id&&!c.specific&&editedName!==null){c.name=text(editedName,200);assert(c.name,'请输入档案名称');}
      if(editedStatus!==null&&!c.specific?.recordId.startsWith('statusbar_')){
        assert(Object.hasOwn(ARCHIVE_STATUS,editedStatus),'档案状态无效');c.status=editedStatus;
      }
      for(const key of Object.keys(ARCHIVE_FIELDS[c.type])){
        const value=form.get(`edit-field:${i}:${key}`);
        if(value!==null&&value!==(c.patch[key]??c.before?.fields?.[key]??''))c.patch[key]=text(value,4000);
      }
      if(c.specific){
        const details={...c.specificPatch};
        for(const key of Object.keys(c.specific.fields)){
          if(['source_profile','time_state'].includes(key))continue;
          const value=form.get(`edit-spec:${i}:${key}`);
          if(value!==null&&value!==c.specific.fields[key])details[key]=text(value,4000);
        }
        if(stable(details)!==stable(c.specificPatch||{})){
          c.specific=normalizeSpecific({recordId:c.specific.recordId,details,module:c.module},power,c.before,{chat:snapshot.ctx.chat});
          c.specificPatch=details;
        }
      }
      if(stable(c)!==stable(original)){
        assert(chosen.get(i)===(original.id||null),'修改候选内容和更换归属对象请分开操作');
        c.source.note='玩家确认并手动调整整理候选';
      }
      pending.changes[i]=c;
    }
    const committed=await this.commitArchiveReview(pending, chosen, {terminalChosen,creationChosen});
    const unverified=committed?.save?.verified===false;
    if(committed?.remainingReview){this.runtimeLog?.patch(pending.logId,{status:'部分保存，候选待补全'});this.ui.showArchiveReview(committed.remainingReview,this.contextSnapshot().state.powers[pending.powerId],this.contextSnapshot().ctx.chat);this.notice('有效项已保存；剩余候选已保留，可在这里继续处理。已保存的完整更新不会再次提交。');return this.refresh();}
    this.runtimeLog?.patch(pending.logId,{status:unverified?'本机已保存，酒馆待核实':pending.issues?.length?'部分保存':'已保存'});this.pendingArchiveReview = null; this.ui.closeDialog(); this.notice(unverified?committed.save.note:pending.taishiBuild?'所选底稿已保存；从世界书构建入口查看批次进度并继续。':pending.issues?.length?'有效成果已保存；未通过的条目留待重查，详情见运行日志。':'所选成果与进展已保存；未勾选的变化留待下次核对。'); this.refresh();if(pending.manualBatch)this.openArchiveBatch();
  },
  async commitArchiveReview(pending, chosen, { automatic = false, terminalChosen = new Set(),creationChosen=new Set() } = {}) {
    this.ensureStable();
    await this.assertReviewReferences(pending);
    assert(!pending.readOnly,'本轮没有可保存候选，请续跑失败阶段或放弃本轮');
    assert(!this.busy && !this.mainBusy && !this.committing, '请等待当前操作完成');
    this.committing = true; this.refresh();
    let counts;
    const acceptedArchiveIds=new Map();
        const results=pending.terminalResults||[], selected=automatic?new Set(results.map((_,i)=>i)):terminalChosen;
        const creationResults=pending.creationResults||[],requested=automatic?new Set(creationResults.map((_,i)=>i)):creationChosen;
         const acceptedCreations=new Set([...requested].filter(i=>creationResults[i]?.refs.every(r=>r.archiveId||chosen.has(r.changeIndex))));
    try {
      const result=await this.store.transact(next => {
        const p = next.powers[pending.powerId]; assert(p?.active, '接入已变化');
        const chat=getContext().chat;
        const stale=pending.sources.filter(anchor=>!archiveContextCurrent({source:{type:'story',anchor}},chat)).map(anchor=>anchor.index+1);
        if(stale.length){
          this.runtimeLog?.step(pending.logId,'正文楼层变化',{floors:stale});
          throw Error('第 '+stale.join('、')+' 层正文已变化，请重查这些楼层。');
        }
        if(pending.taishiEvolution){assert(p.taishiAutonomy===true,'自主发展已关闭');assert([...chosen].every(([i,target])=>target===pending.changes[i]?.id),'自主发展候选必须保存到原对象，不能改派给其他世界或人物');assert(pending.changes.every((c,i)=>!chosen.has(i)||pending.data?.workflowState?.evolutionAdopted||c.id===pending.taishiEvolution.worldId||[...chosen.keys()].some(j=>pending.changes[j]?.id===pending.taishiEvolution.worldId)),'保存人物发展时必须一并保存本次世界历时');}
        if(pending.taishiTimeEvent){assert(!automatic,'正文历时发展需玩家确认');assertStoryTime(p,getContext().chat,pending.taishiTimeEvent);assert([...chosen.keys()].some(i=>pending.changes[i]?.id===pending.taishiTimeEvent.worldId),'采用正文历时必须同时保存世界候选');assert(!pending.issues.length&&chosen.size===pending.changes.length,'正文历时需全部核对通过并一起接受，避免同一历时被重复采用');}
        if (automatic) assert(p.autoArchiveReview && p.autoArchiveSave, '自动保存已关闭');
        if (automatic && pending.automaticStart !== undefined) p.autoArchiveStart ??= pending.automaticStart;
         const blockedFloors=new Set([...(pending.blockedFloors||[]),...results.filter((_,i)=>!selected.has(i)).map(c=>c.progress.anchor.index).concat(creationResults.filter((_,i)=>!acceptedCreations.has(i)).map(c=>c.progress.anchor.index))]);
        if(pending.taishiScheduleEvent){assert(!automatic&&!pending.issues.length&&chosen.size===pending.changes.length&&pending.changes.some((c,i)=>chosen.has(i)&&c.id===pending.taishiScheduleEvent.worldId),'按时演化需全部核对通过并接受，时间和成果一起保存');this.assertTaishiScheduleEvent(p,pending.taishiScheduleEvent,getContext().chat);}
        const undoBefore=journalSnapshot(next,p.id);
        if(pending.taishiBuild){
          assert(!automatic,'世界书批次不能自动保存');
          assert([...chosen].every(([i,target])=>target===pending.changes[i]?.id),'世界书底稿必须保存到原对象或新建，不能改派');
          if(chosen.size===pending.changes.length&&!(pending.issues||[]).some(i=>i.kind!=='设定冲突'))advanceTaishiBuild(p,pending.taishiBuild);
          else p.taishiBuild=clone(pending.taishiBuild);
        }
        const before = { ...p.archives };
        const saved = applyArchiveChanges(p, pending.changes, pending.sources, chosen, getContext().chat, {blockedFloors,playerJoining:pending.taishiDraft?.kind==='companion'&&pending.taishiDraft.joining==='direct'});
        const completed=pending.sources.filter(s=>!blockedFloors.has(s.index)&&p.archiveReviewed.some(a=>a.index===s.index&&a.textHash===s.textHash));
        const receipt=shoppingReceipt(next,p,chat,completed.map(s=>s.index));
        applyShoppingReceipt(next,receipt);
        if(receipt)this.runtimeLog?.step(pending.logId,'正文余额同步',{floor:receipt.index+1,resource:'兑换点',before:receipt.before,after:receipt.after});
        for(const [i,target] of chosen){const c=pending.changes[i],matches=target?[p.archives[target]].filter(Boolean):saved.filter(r=>r.name===c.name&&r.type===c.type&&r.specific?.recordId===c.specific?.recordId&&r.module===c.module);if(matches.length===1)acceptedArchiveIds.set(c.inputIndex,matches[0].id);}
        if(pending.taishiScheduleEvent)this.recordTaishiSchedule(p,pending.taishiScheduleEvent,getContext().chat);
        if(pending.taishiTimeEvent)recordStoryTime(p,getContext().chat,pending.taishiTimeEvent);
        if(pending.taishiDraft?.kind==='companion')retainDraftPeople(p,saved,pending.taishiDraft.joining);
        const progressed=applyTerminalResults(next,results,selected,p.id,getContext().chat);
        const created=applyCreationResults(next,creationResults,acceptedCreations,p,pending.changes,chosen,getContext().chat);
        counts={saved:saved.length,...archiveWriteCounts(before,saved,chosen.size),arrangements:progressed.length,creations:created.length,rejected:pending.issues?.length||0,floors:pending.sources.map(s=>({floor:s.index+1,saved:saved.filter(r=>r.source?.anchor?.index===s.index).length,reviewed:p.archiveReviewed.some(a=>a.index===s.index&&a.swipeId===s.swipeId&&!blockedFloors.has(s.index))}))};
        if(pending.manualBatch&&!blockedFloors.size&&chosen.size===pending.changes.length&&selected.size===results.length&&acceptedCreations.size===creationResults.length)advanceArchiveBatch(p,pending.manualBatch,pending.sources);
        saveArchiveUpdate(p,before,saved,pending.sources,{automatic,arrangements:progressed.length+created.length,chat:getContext().chat});
        if (pending.guide) p.playerGuide = pending.guide;
        saveArchiveUndo(next,p.id,undoBefore,automatic ? '自动整理' : '整理剧情');
        this.record(next, `${p.name} · ${automatic ? '自动更新' : '核对经营档案'}`, [...saved.map(r => r.name),...progressed.map(o=>`${o.title}：${o.progress.summary}`),...created.map(o=>`${o.title}：${o.progress.summary}`)], 'archive', p.id);
      }, { captured: pending.captured });
      if(pending.taishiBuild&&this.contextSnapshot().state.powers[pending.powerId].taishiBuild?.next===pending.taishiBuild.next){
        const snapshot=this.contextSnapshot(),power=snapshot.state.powers[pending.powerId],accepted=new Set([...chosen.keys()].map(i=>pending.changes[i].inputIndex));
        const failed=new Set((pending.issues||[]).filter(i=>i.kind!=='设定冲突').flatMap(i=>Number.isInteger(i.index)?[i.index]:pending.data.changes.flatMap((r,j)=>r.name===i.name?[j]:[])));
        const rows=pending.data.changes.filter((r,i)=>!accepted.has(i)||failed.has(i));
        const data={...pending.data,changes:rows},prepared=preparePersonSources(prepareStructureImport(data,power).data,pending.referencePacket,power);
        const batch=normalizeArchiveBatch(prepared.data,power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state);
        attachPersonSources(batch,prepared);protectPeopleIdentity(batch,power,pending.taishiDraft);protectTaishiBaseline(batch,power.taishiWorldStructure?.worldId);finalizeBatchLinks(batch,prepared.data);
        const remainder={...pending,...batch,data,captured:{chatKey:snapshot.chatKey,stateId:snapshot.state.id,revision:snapshot.state.revision},contextHash:hash(stable(snapshot.hashes)),readOnly:!batch.changes.length&&batch.issues.length>0,message:'已保存项不再重复提交；这里只保留本批未完成候选，可本地修正后继续保存。'};
        this.pendingArchiveReview=remainder;this.saveReviewCheckpoint(remainder);result.remainingReview=remainder;
        this.runtimeLog?.step(pending.logId,'保留本批待补全',{remaining:rows.length,accepted:batch.changes.length,cached:remainder.checkpointSaved});
      }else if(pending.data?.workflowState?.version===2&&(pending.issues?.length||chosen.size<pending.changes.length||COLLABORATION_ROLES.some(role=>['pending','failed'].includes(pending.data.workflowState.stages[role].status)))){
        const accepted=new Map();for(const [inputIndex,id]of acceptedArchiveIds){const ref=pending.data.workflowRefs?.[inputIndex];if(ref)accepted.set(ref,id);}
        const state=rebaseCollaboration(pending.data.workflowState,accepted),snapshot=this.contextSnapshot();
        if(pending.taishiEvolution&&[...chosen.keys()].some(i=>pending.changes[i].id===pending.taishiEvolution.worldId))state.evolutionAdopted=true;
        result.remainingReview=this.rebuildCollaborationPreview(pending,state,snapshot);
      }else if(Array.isArray(pending.data?.changes) && !isTaishi(this.contextSnapshot().state.powers[pending.powerId]) && (pending.issues?.length || chosen.size<pending.changes.length || selected.size<results.length || acceptedCreations.size<creationResults.length)){
        const snapshot=this.contextSnapshot(),power=snapshot.state.powers[pending.powerId];
        const accepted=new Set([...chosen.keys()].map(i=>pending.changes[i].inputIndex));
        const failed=new Set((pending.issues||[]).filter(i=>i.kind==='成果').map(i=>i.index));
        const remainingIndexes=new Map(),rawChanges=pending.data.changes.filter((r,i)=>{if(accepted.has(i)&&!failed.has(i))return false;remainingIndexes.set(i,remainingIndexes.size);return true;});
        const data={...clone(pending.data),changes:clone(rawChanges)};
        const doneOrders=new Set([...selected].map(i=>results[i]?.orderId)),doneCreations=new Set([...acceptedCreations].map(i=>creationResults[i]?.creationId));
        if(data.terminalResults)data.terminalResults=data.terminalResults.filter(r=>!doneOrders.has(r.orderId));
        if(data.creationResults)data.creationResults=data.creationResults.filter(r=>!doneCreations.has(r.creationId)).map(r=>({...r,archiveRefs:Array.isArray(r.archiveRefs)?r.archiveRefs.map(ref=>Number.isInteger(ref?.changeIndex)?remainingIndexes.has(ref.changeIndex)?{changeIndex:remainingIndexes.get(ref.changeIndex)}:acceptedArchiveIds.has(ref.changeIndex)?{archiveId:acceptedArchiveIds.get(ref.changeIndex)}:{changeIndex:-1}:ref):r.archiveRefs}));
        const batch=normalizeArchiveBatch(data,power,pending.sources,snapshot.ctx.chat,pending.playerNote||'',snapshot.state,{chronological:Boolean(pending.layered)});
        // Response/source failures have no raw candidate index; retain them separately.
        batch.issues.push(...(pending.issues||[]).filter(i=>!['成果','安排进展','拟定进展','逐层核对'].includes(i.kind)));
        batch.blockedFloors=[...new Set([...batch.blockedFloors,...batch.issues.flatMap(i=>Number.isSafeInteger(i.sourceIndex)?[i.sourceIndex]:pending.sources.map(s=>s.index))])];
        const remainder={...pending,...batch,data,captured:this.store.capture(),contextHash:hash(stable(snapshot.hashes)),readOnly:!batch.changes.length&&!batch.terminalResults.length&&!batch.creationResults.length&&batch.issues.length>0,message:'已保存的完整更新已移出；剩余候选继续保留。部分有效字段已保存的条目仅需处理剩余问题。'};
        this.pendingArchiveReview=remainder;this.saveReviewCheckpoint(remainder);result.remainingReview=remainder;
      }else this.clearReviewCheckpoint(pending.captured);
      this.runtimeLog?.step(pending.logId,'保存结果',{...counts,verified:result?.save?.verified!==false});
      result.counts=counts;return result;
    } catch(error){error.requestStage='save';this.runtimeLog?.step(pending.logId,'保存失败',{error:error.message});this.runtimeLog?.patch(pending.logId,{status:'保存失败'});throw error;} finally { this.committing = false; this.refresh(); }
  },
};



