import {test} from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import {validate,chart,localize,god,analyze,terms} from "../src/engine.js";
const k=JSON.parse(fs.readFileSync(new URL("../knowledge/knowledge.json",import.meta.url),"utf8"));
test("knowledge",()=>assert.equal(validate(k).schema_version,1));
test("HKO anchor",()=>assert.equal(chart(k,localize("2024-02-10T12:00","Asia/Taipei").ms,"Asia/Taipei").pillars[2],"甲辰"));
test("60-day cycle",()=>{for(let i=0;i<60;i++){const d=Date.UTC(2024,1,10+i,4);assert.equal(chart(k,d,"Asia/Taipei").pillars[2],k.symbols.stems[(40+i)%10]+k.symbols.branches[(40+i)%12]);}});
test("Li Chun boundary",()=>{const t=terms(2024)[1].ms;assert.equal(chart(k,t-60000,"Asia/Taipei").pillars[0],"癸卯");assert.equal(chart(k,t+60000,"Asia/Taipei").pillars[0],"甲辰");});
test("ten gods",()=>assert.equal(god(k,"甲","己"),"正財"));
test("DST gap and fold",()=>{assert.throws(()=>localize("2024-03-10T02:30","America/New_York"));assert.equal(localize("2024-11-03T01:30","America/New_York",1).ms-localize("2024-11-03T01:30","America/New_York",0).ms,3600000);});
test("result",()=>{const a=analyze(k,{birth:"1990-06-15T12:00",asof:"2026-12-27T12:00",tz:"Asia/Taipei"});assert.equal(a.week.length,7);assert.equal(a.months.length,12);assert.equal(a.years.length,10);assert.equal(a.domains.length,6);assert.equal(new Set(a.months.map(x=>x.start)).size,12);});
