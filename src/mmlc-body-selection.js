import {MMLC_RULEBOOK} from './mmlc-worldbook-data.js';
import {withoutThoughts} from './archive-reader.js';
export const MMLC_BODY_BUDGET=4200;
export const MMLC_CORE_RULES=`【漫漫长路 · 核心法度】
求真道基与本人本源绑定。解析辨明规律，计算推演用法，《万象参真经》把真实领悟化入身、气、神、识。所得知识真实归本人，可独立使用、改良和传授；智脑承担繁琐研究，不代替本人领悟或意志。
只在实际采用初授开局时，凡人完成完美筑基，八枚核心符文与六法成立，随身福地及智脑、固化设备、反应堆、萃灵器、天引仪和基础试验加工储存区运行。已有修为、人格、记忆与能力保留，不每轮重新发放。初始道域半径一公里，御器总质量十吨；护身可应对坦克级常规动能及同规模冲击，定向爆发可破坏同级常规载具工事；这些不是所有法式与工程的永久上限。
本人明确目标与偏好即可委托；道基承担推演、训练、试验与精细操作，已有方法可直接用。研究交付关键发现、已验证用途和可用部分；未知部分继续研究，不用空泛流程无限搁置。图纸、验证、实物各按实际完成记录，计划不提前成为成果。
本源演算与道基供能随行，不设演算币、研究槽或每日次数。特殊物料解析掌握后可批量复现，完成的法器、阵盘、宝符与仙舰自带独立供能。委托能在道场内部调时期间实际完成的生产，当轮交付成品；产能和时间倍率本身不等于库存。
既有知识与本领跨界保留。境界突破须有身魂生命的真实变化，器物强度不替代本体证成；旧丹婴、旧器、同一器灵的身份与经历持续承继。知识、实际改良、实物分别记，同一事实不重复结算。
危险知识先隔离，再安全转译；超出防护的危险默认应急归场，保全本人及指定随身对象与已取样本，但不等于击败敌人。外貌、人格、生命形态、对外大规模改变按本人真实意图，权限不能由外力冒充。当前所得以有效档案与实际剧情为准。
道源灵宝库可随意敕召或收回先天重器，不消耗货币、积分，也无境界门槛。可请出真身执掌，或解析先天真意用于内修与百艺。只记实际请出、收回、持有状态及已确认的解析进展，不把整座宝库当成已经取出的库存。
正文之后，有重要变化时附 <MMLC-settle>…</MMLC-settle>，再附 <MMLC-state>…</MMLC-state>，精简记录当前本体、重要理解、主用造物、道场工程与进行中事项。重大节点、跨界前或玩家要求复盘时再附 <MMLC-archive>…</MMLC-archive>。三个块用成对标签及纯文本，存量与本轮变化分别记，未变化的成果照常承继。`;

export const MMLC_CHAPTER_TOPICS={
 2:/状态栏|结算|回执|总档|归档/,
 3:/解析|计算|功法|法术族|术式|斗法|战术|万法图谱|破法|简纹/,
 4:/八卦|符文|合卦|顺推|逆推|九宫|反八卦炉/,
 5:/筑基|金丹|道丹|元婴|元神|内修|突破|金性|大罗|炼虚|内宇宙|不朽|自立世界|境界|尺度|产能/,
 6:/炼器|剑器|剑修|法宝|本命剑|本命重器|器灵|重炼/,
 7:/阵法|布阵|破阵|阵盘|制符|宝符|阵眼|护阵/,
 8:/生命|丹药|丹道|体修|炼丹|医疗/,
 9:/福地|智脑|反应堆|玄兵地|炼仙炉|工坊|产线|工业|文明|城邦|工艺|研究城/,
 10:/时间|调时|洞天|道妙塔|倍率/,
 11:/玄黄|仙舰|舰群|舰队|舰船|弥罗|天网/,
 12:/百艺|傀儡|机关|卜算|天机|灵植|御灵|音律|波动/,
 13:/传承|道统|书院|弟子|宗门|跨界|魔法|血脉|异界|逆理/,
 14:/灵宝|真意|混沌珠|玲珑|洛书|古器|先天|请宝|敕召/,
};
const hits=(value,pattern)=>new Set(value.match(new RegExp(pattern.source,'gi'))||[]).size;
const clean=value=>withoutThoughts(value).replace(/<UpdateVariable\b[^>]*>[\s\S]*?(?:<\/UpdateVariable\s*>|$)/gi,'').replace(/<MMLC-(?:state|archive)\b[^>]*>[\s\S]*?<\/MMLC-(?:state|archive)\s*>/gi,'');
const units=MMLC_RULEBOOK.entries.filter(e=>e.enabled&&e.uid>2&&MMLC_CHAPTER_TOPICS[e.uid]).flatMap(e=>{
 let section=e.title;const rows=[];
 for(const part of e.content.split(/\n\s*\n/)){
  let line=part.trim();
  const heading=/^<([^/\n>]+)>[ \t]*(?:\r?\n|$)/.exec(line);
  if(heading){section=heading[1];line=line.slice(heading[0].length);}
  const value=line.replace(/<\/[^>]+>/g,'').trim();if(value.length<40)continue;
  rows.push({uid:e.uid,title:e.title,section,text:value});
 }
 return rows;
});

export function mmlcBodySelection({query='',chat=[],user='{{user}}',character='{{char}}'}={}){
 const current=clean(String(query||chat.findLast(m=>m.is_user)?.mes||chat.findLast(m=>m.is_user)?.content||'')).slice(0,6000);
 const recent=clean(String(chat.findLast(m=>!m.is_user&&!m.is_system)?.mes||chat.findLast(m=>!m.is_user&&!m.is_system)?.content||'')).slice(0,4000);
 const substitute=s=>s.replaceAll('{{user}}',user).replaceAll('{{char}}',character);
 let text=substitute(MMLC_CORE_RULES);const selected=[],chapterCounts=new Map();
 const ranked=units.map(unit=>{const pattern=MMLC_CHAPTER_TOPICS[unit.uid],chapterScore=hits(current,pattern)*20+hits(recent,pattern);return {...unit,score:chapterScore?chapterScore+(hits(current+' '+unit.section,pattern)>0?hits(unit.text,pattern):0):0};}).filter(u=>u.score>0).sort((a,b)=>b.score-a.score||a.uid-b.uid);
 for(const unit of ranked){
  if(selected.length>=6)break;if((chapterCounts.get(unit.uid)||0)>=2||!chapterCounts.has(unit.uid)&&chapterCounts.size>=3)continue;
  const part=substitute(`【${unit.title} · ${unit.section}】\n${unit.text}`);
  // Reserve room for the marker, provenance and guidance added by the caller.
  if(text.length+part.length+2>MMLC_BODY_BUDGET-400)continue;
  text+='\n\n'+part;selected.push({uid:unit.uid,title:unit.title,section:unit.section});chapterCounts.set(unit.uid,(chapterCounts.get(unit.uid)||0)+1);
 }
 return {text,selected,budget:MMLC_BODY_BUDGET,characters:text.length,fullCharacters:MMLC_RULEBOOK.entries.filter(e=>e.enabled).reduce((n,e)=>n+e.content.length,0)};
}
