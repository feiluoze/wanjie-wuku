import {normalizeArchiveTags} from './archive-tags.js';

export function normalizeArchiveRange(raw) {
 if (!raw || !['recent','range'].includes(raw.mode)) throw new Error('正文读取范围无效');
 const recent=raw.mode==='recent'?Number(raw.recent ?? 24):24, from=raw.mode==='range'?Number(raw.from ?? 1):1, to=raw.mode!=='range'||raw.to === '' || raw.to == null ? null : Number(raw.to);
 if (!Number.isSafeInteger(recent)||recent<1||recent>10000||!Number.isSafeInteger(from)||from<1||from>1000000||to!==null&&(!Number.isSafeInteger(to)||to<from||to>1000000)) throw new Error('请输入有效范围：最近1—10000层；起止楼层从1开始，结束不能早于开始');
 const tagFilter=normalizeArchiveTags(raw.tagMode ?? raw.tagFilter?.mode,raw.tagNames ?? raw.tagFilter?.tags);
 const mergeCount=Number(raw.mergeCount??3), mergeChars=Number(raw.mergeChars??18000);
 if(!Number.isInteger(mergeCount)||mergeCount<1||mergeCount>12||!Number.isInteger(mergeChars)||mergeChars<4000||mergeChars>40000)throw Error('每次合并 1—12 条角色回复，正文上限 4000—40000 字符');
 return {mode:raw.mode,recent,from,to,...(raw.mergeCount!=null||raw.mergeChars!=null?{mergeCount,mergeChars}:{}),...(tagFilter?{tagFilter}:{})};
}
export function archiveRangeBounds(power, length, {rescan=false}={}) {
 if (!power.archiveReadRange) return {from:Math.max(0,length-24),to:length};
 const r=normalizeArchiveRange(power.archiveReadRange);
 return r.mode==='recent'?{from:Math.max(0,length-r.recent),to:length}:{from:Math.min(length,r.from-1),to:Math.min(length,r.to??length)};
}
export function archiveRangeLabel(power) {
 if (!power?.archiveReadRange) return '读取范围：最近24层';
 const r=normalizeArchiveRange(power.archiveReadRange);
 return r.mode==='recent'?`读取范围：最近${r.recent}层`:`读取范围：第${r.from}—${r.to??'最新'}层`;
}

export function normalizeArchiveAuto(raw = {}) {
 const every=Number(raw.every ?? 1), context=Number(raw.context ?? 6);
 if(!Number.isSafeInteger(every)||every<1||every>12||!Number.isSafeInteger(context)||context<0||context>80)throw Error('更新间隔须为1—12条角色回复，参考前文须为0—80条角色回复');
 return {every,context,...(raw.combine===true||raw.combine==='on'?{combine:true}:{})};
}

export function requestSlice(sources,power) {
 const {mergeCount=3,mergeChars=18000}=power.archiveReadRange||{};
 let size=0, count=0;
 for(const source of sources){
   size+=source.content.length;
   if(count && (count>=mergeCount || size>mergeChars))break;
   count++;
 }
 return sources.slice(0,count);
}
