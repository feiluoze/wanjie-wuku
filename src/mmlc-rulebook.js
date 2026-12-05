import {mmlcBodySelection,MMLC_CHAPTER_TOPICS} from './mmlc-body-selection.js';
export {mmlcBodySelection,MMLC_BODY_BUDGET,MMLC_CORE_RULES} from './mmlc-body-selection.js';
import {MMLC_RULEBOOK} from './mmlc-worldbook-data.js';
import {MMLC_ID} from './mmlc.js';
export {MMLC_RULEBOOK} from './mmlc-worldbook-data.js';
export const MMLC_REFERENCE_BUDGET=16000;
const moduleChapters={land:[9,10,7,12,5],sect:[13,9,12,5],arts:[3,4,7,12,13,5,14],body:[5,8,3,4,14],items:[6,7,8,14,12,9],spirits:[6,12,13,8],fleet:[11,7,9,10,3],projects:[4,9,12,13,14,7,10,11]};
const chapter=e=>e.title+'\n'+e.content;
export const MMLC_GAMEPLAY=MMLC_RULEBOOK.entries.filter(e=>e.enabled).map(chapter).join('\n\n');
export const MMLC_BODY_RULES_MARKER='WJWK_MMLC_BODY_RULES_V1';
// Main-story rules use a local, bounded selector; no additional model request.
export function mmlcBodyRules(state,names={}){
 if(!state?.powers?.[MMLC_ID]?.active)return '';
 const selection=mmlcBodySelection({query:names.ruleQuery||'',chat:names.chat||[],user:names.user||'{{user}}',character:names.character||'{{char}}'});
 return `[${MMLC_BODY_RULES_MARKER}]\n漫漫长路 · 智能选取正文规则。这是玩法规则，不是已经取得的成果清单。核心法度常驻，专题按本轮意图与近期剧情本地选择。未选专题不代表能力不存在，不因规则省略削弱已确认能力或添加代价；初授不每轮重新发放。完整原书保留在插件中，具体当前所得以有效档案与剧情为准。\n${selection.text}\n[/${MMLC_BODY_RULES_MARKER}]`;
}
// Full source is local. Each request uses whole, attributable chapters and a
// declared budget, never a silent slice of the author's rules.
export function mmlcRuleSelection(operation='',goal=''){
 const enabled=MMLC_RULEBOOK.entries.filter(e=>e.enabled),candidates=enabled.filter(e=>e.uid>1&&MMLC_CHAPTER_TOPICS[e.uid]?.test(goal));
 const ids=[...new Set([0,1,...candidates.map(e=>e.uid),...(moduleChapters[operation]||[3,17])])],selected=[],omitted=[];let text='';
 for(const id of ids){const entry=enabled.find(e=>e.uid===id);if(!entry)continue;const part=chapter(entry),next=text+(text?'\n\n':'')+part;if(next.length<=MMLC_REFERENCE_BUDGET){text=next;selected.push(entry);}else omitted.push(entry);}
 return {text,selected:selected.map(e=>({uid:e.uid,title:e.title})),omitted:omitted.map(e=>({uid:e.uid,title:e.title})),budget:MMLC_REFERENCE_BUDGET,sourceSha256:MMLC_RULEBOOK.sourceSha256};
}
export const MMLC_REFERENCES=Object.fromEntries(Object.keys(moduleChapters).map(id=>[id,mmlcRuleSelection(id).text]));
