import knowledge from "../knowledge/knowledge.json";
import {analyze,validate} from "./engine.js";
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==="/api/status")return Response.json({version:validate(knowledge).version,rules:knowledge.rules.length,sources:knowledge.sources.length},{headers:{"Cache-Control":"no-store"}});
 if(url.pathname==="/api/analyze"){
  if(request.method!=="POST")return new Response("Method not allowed",{status:405});
  try{const raw=await request.text();if(raw.length>4096)throw Error("請求過大");return Response.json(analyze(knowledge,JSON.parse(raw)),{headers:{"Cache-Control":"no-store"}});}
  catch(e){return Response.json({error:e.message},{status:400,headers:{"Cache-Control":"no-store"}});}
 }
 return env.ASSETS.fetch(request);
}};
