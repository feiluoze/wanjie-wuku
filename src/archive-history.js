import {requestSlice} from './archive-scope.js';

// Keep the existing per-floor staging and attribution, even for a shared reply.
export function groupedReader(sources,power,request,check,progress=()=>{}) {
 const ready=new Map();
 let cursor=0, limit=12;
 return async source=>{
   if(ready.has(source.index)){
     const cached=ready.get(source.index);
     ready.delete(source.index);
     return cached;
   }
   let part=requestSlice(sources.slice(cursor,cursor+limit),power);
   while(part.length>1){
     check();
     try{
       const result=await request(part);
       check();
       const data=result.data, indices=new Set(part.map(s=>s.index));
       const keys=['changes','terminalResults','creationResults'];
       if(!Array.isArray(data.changes)||!Array.isArray(data.floorReviews)||data.floorReviews.length!==part.length ||
          keys.some(k=>!Array.isArray(data[k]??[])||(data[k]||[]).some(row=>!indices.has(row?.sourceIndex))))throw Error('合并结果楼层不完整');
       const pieces=part.map(({index})=>{
         const select=k=>(data[k]||[]).filter(row=>row.sourceIndex===index);
         const reviews=select('floorReviews');
         const rows=Object.fromEntries(keys.map(k=>[k,select(k)]));
         if(reviews.length!==1||reviews[0].status!=='reviewed'||reviews[0].changeCount!==keys.reduce((n,k)=>n+rows[k].length,0))throw Error('楼层核对未完成');
         return {...result,data:{...data,...rows,floorReviews:reviews}};
       });
       cursor+=part.length;
       for(let j=1;j<part.length;j++)ready.set(part[j].index,pieces[j]);
       return pieces[0];
     }catch(e){
       check();
       if(e.name==='AbortError'||e.name==='ContextChangedError'||e.combinedSectionIssue||e.transportKind&&![413,422].includes(e.status)||[401,403,429].includes(e.status))throw e;
       limit=Math.ceil(part.length/2);
       progress(part.length,limit);
       part=part.slice(0,limit);
     }
   }
   cursor++;
   return request([source]);
 };
}

export async function reviewHistory(sources, request, {check=()=>{}, progress=()=>{}, stage=data=>data}={}) {
 const data={changes:[],terminalResults:[],creationResults:[],floorReviews:[],historyIssues:[],rawFailures:[]};let result;
 for(let i=0;i<sources.length;i++){
  check();const source=sources[i];progress(i+1,sources.length,source.index+1);
  let current;
  try{
   current=await request(source);check();result=current;
   if(current.data.floorReviews!==undefined&&!Array.isArray(current.data.floorReviews))throw Error('逐层报告无效');
   for(const key of ['changes','terminalResults','creationResults']){
    if(current.data[key]!==undefined&&!Array.isArray(current.data[key]))throw Error('返回列表无效');
    if((current.data[key]||[]).some(row=>row.sourceIndex!==undefined&&row.sourceIndex!==source.index))throw Error('候选引用了未提供的楼层');
   }
   current={...current,data:await stage(current.data,source)};check();
   for(const key of ['changes','terminalResults','creationResults'])data[key].push(...(current.data[key]||[]).map(row=>({...row,sourceIndex:source.index})));
   // Reports are not invented from successful HTTP requests.
   data.floorReviews.push(...(current.data.floorReviews||[]).filter(row=>row?.sourceIndex===source.index));
   if(current.data.guide&&!data.guide)data.guide=current.data.guide;
  }catch(error){
   check();if(error?.name==='AbortError'||error.combinedSectionIssue||error.name==='ContextChangedError')throw error;
   if(error.archiveResponseFailure){data.rawFailures.push({...error.archiveResponseFailure,sourceIndexes:[source.index]});result||={captured:error.archiveResponseFailure.captured,contextHash:error.archiveResponseFailure.contextHash,referenceFingerprint:error.archiveResponseFailure.referenceFingerprint};}
   data.historyIssues.push({...(error.archiveResponseFailure?{rawResponseFailure:true}:{}),kind:'分层请求',name:'第 '+(source.index+1)+' 层',sourceIndex:source.index,reason:error.transportKind?error.message:'本层请求或返回结构失败，保留待重查；没有自动重试'});
   data.floorReviews.push({sourceIndex:source.index,status:'uncertain',changeCount:0});
   if(!current){if(!result)throw error;for(const remaining of sources.slice(i+1)){data.historyIssues.push({kind:'分层请求',name:'第 '+(remaining.index+1)+' 层',sourceIndex:remaining.index,reason:'前层请求失败，剩余请求未执行，保留待重查'});data.floorReviews.push({sourceIndex:remaining.index,status:'uncertain',changeCount:0});}break;}
  }
 }
 return {...result,data};
}
