import {check,value,csv,rng,localModel} from './util.mjs'
export const meta={"name":"BugCinema","port":4314,"persist":true,"assets":["recorder.js","stage.html","stage.js"]}
export function run(d){
 check(Array.isArray(d.events)&&d.events.length>0&&d.events.length<=2000,'Expect 1–2,000 events')
 let last=0
 const events=d.events.map(x=>{
  const ms=value(x.ms,last,86400000,'Event time');last=ms
  check(['start','click','error','scroll','resize','change','mark'].includes(x.type),'Unknown event type')
  const row={type:x.type,ms,label:String(x.label||'').slice(0,240)}
  if(x.type==='click')for(const k of ['x','y','w','h'])row[k]=value(x[k]??(k==='w'||k==='h'?0.07:null),0,1,k)
  return row
 })
 const faults=events.flatMap((e,i)=>e.type==='error'?[i]:[])
 return {title:String(d.title||'Interaction trace').slice(0,90),events,faults,duration:last}
}
