// Synthetic, non-personal test data. Run: node scripts/smoke.mjs [base-url]
import assert from "node:assert/strict";
const base=(process.argv[2]||"https://momo-lifecompass.nms3194949.workers.dev").replace(/\/$/,"");
const fixture={birth:"1990-06-15T12:00",asof:"2026-12-27T12:00",tz:"Asia/Taipei",sex:"male",roll:0};
const get=async (path,options={})=>fetch(base+path,{...options,signal:AbortSignal.timeout(15000),redirect:"error"});
const post=(data)=>get("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
async function check(name,fn){await fn();console.log("PASS "+name);}
await check("Home HTML",async()=>{const r=await get("/");assert.equal(r.status,200);assert.match(r.headers.get("content-type")||"",/text\/html/);assert.match(await r.text(),/人生週期羅盤/);});
await check("JavaScript asset",async()=>{const r=await get("/app.js");assert.equal(r.status,200);assert.match(await r.text(),/\/api\/analyze/);});
await check("CSS asset",async()=>{const r=await get("/style.css");assert.equal(r.status,200);assert.match(r.headers.get("content-type")||"",/text\/css/);});
await check("Knowledge status",async()=>{const r=await get("/api/status");assert.equal(r.status,200);const x=await r.json();assert.match(x.version,/^\d+\.\d+/);assert.ok(x.rules>=15&&x.sources>=7);console.log("Knowledge:",JSON.stringify(x));});
await check("Natal and multi-period analysis",async()=>{const r=await post(fixture);assert.equal(r.status,200);const x=await r.json();assert.equal(x.natal.length,4);assert.equal(x.current.length,4);assert.equal(x.week.length,7);assert.equal(x.months.length,12);assert.equal(x.years.length,10);assert.equal(x.domains.length,6);assert.ok(x.luck.length>=1);assert.ok(x.warnings.length>0);assert.equal(x.natal[0].pillar,"庚午");assert.equal(x.natal[1].pillar,"壬午");assert.ok((r.headers.get("cache-control")||"").includes("no-store"));});
await check("Invalid date rejected",async()=>{const r=await post({...fixture,birth:"1990-02-30T12:00"});assert.equal(r.status,400);assert.ok((await r.json()).error);});
await check("GET analyze rejected",async()=>{assert.equal((await get("/api/analyze")).status,405);});
console.log("PASS 7/7: "+base);
