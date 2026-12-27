// 盲測日記：每天兩段描述，一段依使用者日主，一段依對照，揭曉前不透露哪段是哪段。
// 五組主題對應十神的五類（比劫、食傷、財、官殺、印）；描述為現代擬寫，不是古籍原文。
import {InputError,chart,localParts} from "./engine.js";
const DAY=86400000,UTC8=8*3600000,mod=(x,n)=>((x%n)+n)%n;
export const TARGET=80,ALPHA=0.05,THEMES=["同儕、資源與界線","表達、產出與創意","資源、交換與管理","責任、規範與壓力","學習、支持與整理"];
export const TEXTS=[[
"今天的重點在人與人之間：和同輩並肩做事，或得把彼此的分工、界線講清楚。",
"今天比較想照自己的步調走，也更在意別人有沒有越線，或該不該一起分擔。",
"今天常有朋友、同事或同行的身影，一起做事、互相比較，或得平均分一分。",
"今天多半靠自己撐起來，同時在拿捏哪些事該自己做、哪些該和別人分。"],[
"今天的重點在把東西做出來或說出來：寫、講、做作品，或提出一個點子。",
"今天話比平常多，或特別想把心裡的想法講明白，比較不想照舊規矩來。",
"今天有完成、展示或分享某樣東西的時刻，注意力放在成果好不好。",
"今天腦中冒出新的做法，動手試了一些東西，比起規則更在意有沒有趣。"],[
"今天的重點在實際的東西：錢、物品、時間怎麼安排，哪些划算、哪些不划算。",
"今天花了心思在採買、帳目、交易或資源調度，想把手上的東西用好。",
"今天比較務實，關心事情有沒有具體的結果，也在計算付出與回收。",
"今天有談條件、交換或處理家用收支的時刻，注意力放在數字或實物上。"],[
"今天的重點在該做的事：期限、規定，或別人的要求，讓你不太能隨興。",
"今天有被催、被檢查或得負責任的時刻，心裡繃著一根弦，想把事情做對。",
"今天多半照規矩和行程走，先處理義務，自己想做的事排在後面。",
"今天遇到壓力或限制，得自我要求，或得對某個人、某件事交代清楚。"],[
"今天的重點在吸收與整理：讀東西、查資料、上課，或把思緒慢慢理清楚。",
"今天有人幫忙、照顧或給你建議，或你想先休息、退一步再想想。",
"今天比較安靜內收，想多了解一點再行動，花時間在準備或學習上。",
"今天處理了文件、資料或舊東西，比起往外衝，更想把基礎打穩。"]];
// 可重現的亂數（FNV-1a 加混合），只用於排序與抽選，不作安全用途。
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return (h^h>>>16)>>>0;}
const parseDate=s=>{const t=/^\d{4}-\d{2}-\d{2}$/.test(s)?Date.parse(s+"T00:00:00Z"):NaN;if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==s||s<"2026-01-01"||s>"2099-12-31")throw new InputError("日期無效");return t;};
// 日記日期以台灣時間早上 6 點分界；填寫時段為 18:00 至隔日 05:59。
export function diaryClock(now){const h=localParts(now,UTC8)[3];return {date:new Date(now+UTC8-6*3600000).toISOString().slice(0,10),open:h>=18||h<6};}
function setup(k,input){
 if(!input||typeof input!=="object"||Array.isArray(input))throw new InputError("請求格式錯誤");
 const stem=k.symbols.stems.indexOf(input.day_stem);if(stem<0||typeof input.day_stem!=="string")throw new InputError("日主無效");
 if(typeof input.seed!=="string"||!/^[0-9a-f]{32}$/.test(input.seed))throw new InputError("盲測代碼無效");
 return {element:Math.floor(stem/2),seed:input.seed,start:parseDate(String(input.start))};
}
// 對照用「另一個日主」的完整十日循環，每 10 天換一個；四種差距每 40 天各出現一次，
// 因此固定偏好某類描述的人，每 40 天剛好猜中一半。
export function decoyShift(seed,index){
 const cycle=Math.floor(index/40),order=[1,2,3,4];for(let i=3;i>0;i--){const j=hash(`${seed}|order|${cycle}|${i}`)%(i+1);[order[i],order[j]]=[order[j],order[i]];}
 return order[Math.floor(index/10)%4];
}
export function assignment(k,s,date){
 const t=parseDate(date),index=(t-s.start)/DAY;if(index<0)throw new InputError("日期早於盲測開始日");
 const stem=k.symbols.stems.indexOf(chart(k,t+4*3600000,UTC8,0).pillars[2][0]),real=mod(Math.floor(stem/2)-s.element,5),decoy=mod(real+decoyShift(s.seed,index),5);
 return {real,decoy,realFirst:hash(`${s.seed}|side|${date}`)%2===0};
}
const text=(s,theme,date)=>TEXTS[theme][hash(`${s.seed}|text|${date}|${theme}`)%4];
export function today(k,input,now){
 const s=setup(k,input),c=diaryClock(now);if(!c.open)return {open:false,date:c.date};
 const a=assignment(k,s,c.date),pair=[text(s,a.real,c.date),text(s,a.decoy,c.date)];if(!a.realFirst)pair.reverse();
 return {open:true,date:c.date,a:pair[0],b:pair[1]};
}
// 雙尾精確二項檢定，假設亂猜機率為 1/2。
export function binomialP(n,hits){
 const far=Math.max(hits,n-hits);if(far*2===n)return 1;let term=Math.pow(.5,n),sum=0;for(let i=0;i<=n;i++){if(i>=far)sum+=term;term=term*(n-i)/(i+1);}return Math.min(1,2*sum);
}
export function result(k,input,now){
 const s=setup(k,input),e=input.entries;if(!e||typeof e!=="object"||Array.isArray(e))throw new InputError("紀錄格式錯誤");
 const limit=diaryClock(now).date,dates=Object.keys(e).sort();
 if(dates.length<TARGET)throw new InputError(`需滿 ${TARGET} 天才能揭曉，目前 ${dates.length} 天`);
 const rows=dates.slice(0,TARGET).map(date=>{
  if(date>limit)throw new InputError("紀錄含未來日期");const m=/^([AB])([123])$/.exec(e[date]);if(!m)throw new InputError("紀錄格式錯誤");
  const a=assignment(k,s,date);return {date,hit:(m[1]==="A")===a.realFirst,confidence:Number(m[2]),chart:THEMES[a.real],control:THEMES[a.decoy]};
 });
 const count=list=>({n:list.length,hits:list.filter(r=>r.hit).length}),total=count(rows),p=binomialP(total.n,total.hits);
 return {...total,p,verdict:p>=ALPHA?"none":total.hits*2>total.n?"above":"below",by_confidence:[1,2,3].map(c=>({confidence:c,...count(rows.filter(r=>r.confidence===c))})),rows};
}
