import knowledge from "../knowledge/knowledge.json";
import {analyze,validate,ENGINE_VERSION,InputError} from "./engine.js";
import advice from "../knowledge/advice.json";
import {reading} from "./reading.js";
import {today,result} from "./blind.js";
const MAX_BODY=4096,headers={"Cache-Control":"no-store"};
const fail=(status,error)=>Response.json({error},{status,headers});
// 邊讀邊計算大小，超過上限立即中止，不把整個請求讀進記憶體。
async function readBody(request){
 if(Number(request.headers.get("content-length"))>MAX_BODY)return null;
 if(!request.body)return "";
 const reader=request.body.getReader(),parts=[];let size=0;
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();return null;}parts.push(value);}
 const all=new Uint8Array(size);let at=0;for(const p of parts){all.set(p,at);at+=p.byteLength;}
 return new TextDecoder().decode(all);
}
const routes={
 "/api/analyze":input=>{const a=analyze(knowledge,input);return {...a,reading:reading(knowledge,advice,a)};},
 "/api/blind/today":input=>today(knowledge,input,Date.now()),
 "/api/blind/result":input=>result(knowledge,input,Date.now())
};
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==="/api/status")return Response.json({version:validate(knowledge).version,engine:ENGINE_VERSION,commit:env.COMMIT_SHA||"dev",rules:knowledge.rules.length,sources:knowledge.sources.length},{headers});
 if(Object.hasOwn(routes,url.pathname)){
  if(request.method!=="POST")return new Response("Method not allowed",{status:405});
  if(env.ANALYZE_LIMIT){const {success}=await env.ANALYZE_LIMIT.limit({key:request.headers.get("cf-connecting-ip")||"unknown"});if(!success)return fail(429,"請求過於頻繁，請一分鐘後再試");}
  const raw=await readBody(request);if(raw===null)return fail(413,"請求過大");
  let input;try{input=JSON.parse(raw);}catch{return fail(400,"請求格式錯誤");}
  try{return Response.json(routes[url.pathname](input),{headers});}
  catch(e){if(e instanceof InputError)return fail(400,e.message);console.error("api failed:",e.name);return fail(500,"伺服器運算錯誤");}
 }
 return env.ASSETS.fetch(request);
}};
