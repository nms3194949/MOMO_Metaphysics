// 線上或本機驗收，只用虛構資料。
// 用法：node scripts/smoke.mjs [網址]；設定 EXPECT_COMMIT 時，會等到網站確實換成該版本才驗收，逾時則失敗。
import assert from "node:assert/strict";import fs from "node:fs";
const base=(process.argv[2]||"https://momo-lifecompass.nms3194949.workers.dev").replace(/\/$/,""),expect=process.env.EXPECT_COMMIT||"";
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),"utf8")),k=read("../knowledge/knowledge.json"),pkg=read("../package.json");
const fixture={birth:"1990-06-15T23:30",asof:"2026-12-27T12:00",tz:"Asia/Taipei",sex:"male",roll:0};
const get=(path,o={})=>fetch(base+path,{...o,signal:AbortSignal.timeout(15000),redirect:"error"}),post=body=>get("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body});
async function check(name,fn){await fn();console.log("PASS "+name);}
await check("網站版本",async()=>{let last;for(let i=0;i<20;i++){try{const r=await get("/api/status");last=r.ok?await r.json():{http:r.status};if(last.version===k.version&&last.engine===pkg.version&&(!expect||last.commit===expect))break;}catch(e){last={error:e.message};}if(i<19)await new Promise(r=>setTimeout(r,6000));}console.log("status:",JSON.stringify(last));assert.equal(last.version,k.version);assert.equal(last.engine,pkg.version);if(expect)assert.equal(last.commit,expect);assert.equal(last.rules,k.rules.length);assert.equal(last.sources,k.sources.length);});
await check("首頁",async()=>{const r=await get("/");assert.equal(r.status,200);assert.match(r.headers.get("content-type")||"",/text\/html/);const t=await r.text();assert.match(t,/人生週期羅盤/);assert.match(t,/id="longitude"/);});
await check("前端檔案",async()=>{for(const [p,re] of [["/app.js",/\/api\/analyze/],["/style.css",/\.pillar/]]){const r=await get(p);assert.equal(r.status,200);assert.match(await r.text(),re);}});
await check("知識庫未公開",async()=>{for(const p of ["/knowledge/knowledge.json","/knowledge.json","/src/engine.js"])assert.equal((await get(p)).status,404,p);});
await check("完整分析",async()=>{const r=await post(JSON.stringify(fixture));assert.equal(r.status,200);assert.match(r.headers.get("cache-control")||"",/no-store/);const x=await r.json();assert.equal(x.natal.map(p=>p.pillar).join(" "),"庚午 壬午 辛亥 庚子");assert.deepEqual([x.current.length,x.week.length,x.months.length,x.years.length,x.domains.length,x.luck.length,x.alternatives.length],[4,7,12,10,6,1,1]);assert.equal(x.luck[0].cycles[0].pillar,"癸未");});
await check("錯誤輸入",async()=>{for(const [body,code] of [[JSON.stringify({...fixture,birth:"1990-02-30T12:00"}),400],["null",400],["{",400],["x".repeat(5000),413]])assert.equal((await post(body)).status,code,body.slice(0,20));assert.equal((await get("/api/analyze")).status,405);});
console.log("PASS 全部："+base);
