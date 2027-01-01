import {FRAMEWORK_CATEGORIES} from './record-framework-categories.js';
import {isSupplementEntry,managementProfile} from './management-profiles.js';
import {hash,isDedicatedEntry} from './primitives.js';

const categories=[
  ['战斗与成长',[['combat','直接战斗'],['growth','成长修炼']]],
  ['经营与资源',[['farming','种田建设'],['resources','资源交易']]],
  ['探索与收藏',[['exploration','探索情报'],['collection','收集造物']]],
  ['角色与规则',[['companions','伙伴关系'],['rules','规则权能']]],
];
const professions=[
  ['profession-combat','战斗与行动',['武道家','猎人','施法者','超能力者','恶灵','侠盗','驾驶员','怪物']],
  ['profession-craft','生产与技艺',['农民','牧民','工匠','厨师','炼金术士','创作者','说书人']],
  ['profession-knowledge','学识与探索',['骇客','教员','学者','预言者','调查员','科学家','修行者','医者']],
  ['profession-governance','治理与权柄',['领袖','事务官','商贾','巫祭','神灵','异类','诸天典狱长','罪犯']],
  ['profession-story','情境与角色',['本子主角']],
];
const professionByName=new Map(professions.flatMap(([id,,names])=>names.map(name=>[name,id])));
const compare=new Intl.Collator('zh-CN-u-co-pinyin',{numeric:true}).compare;
const order=(a,b)=>compare(a.name,b.name)||compare(a.book,b.book)||compare(a.id,b.id);

export function catalogGroups(entries){
  const main=categories.map(([label,groups],index)=>({id:'group'+index,label,groups:groups.map(([id,label])=>({id,label,entries:[]}))}));
  main.unshift({id:'profession',label:'职业型金手指',groups:professions.map(([id,label])=>({id,label,entries:[]}))});
  const byCategory=new Map(main.flatMap(root=>root.groups.map(group=>[group.id,group])));
  const external=new Map(), supplements=new Map();
  for(const entry of entries){
    if(isDedicatedEntry(entry))continue;
    const profile=managementProfile(entry);
    if(isSupplementEntry(entry,profile)){
      const name=profile.parent || (profile.verified ? '通用附加规则' : entry.book);
      if(!supplements.has(name))supplements.set(name,[]);
      supplements.get(name).push(entry);
      continue;
    }
    const profession=profile.verified&&professionByName.get(profile.name);
    const group=byCategory.get(profession||FRAMEWORK_CATEGORIES[hash(entry.content)]);
    if(group)group.entries.push(entry);
    else{
      if(!external.has(entry.book))external.set(entry.book,[]);
      external.get(entry.book).push(entry);
    }
  }
  const misc=[...external].sort(([a],[b])=>compare(a,b)).map(([label,entries],index)=>({id:'book'+index,label,entries}));
  if(misc.length)main.push({id:'other',label:'其他与自定义',groups:misc});
  for(const root of main){
    root.groups=root.groups.filter(group=>group.entries.length);
    for(const group of root.groups)group.entries.sort(order);
    root.count=root.groups.reduce((sum,group)=>sum+group.entries.length,0);
  }
  return {main:main.filter(root=>root.count),mainCount:main.reduce((sum,root)=>sum+root.count,0),supplementCount:[...supplements.values()].reduce((sum,entries)=>sum+entries.length,0),supplements:[...supplements].sort(([a],[b])=>compare(a,b)).map(([label,entries])=>({label,entries:entries.sort(order)}))};
}
