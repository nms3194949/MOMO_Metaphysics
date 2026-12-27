// 研究原型：四柱排盤與週期推演。
import {FIRST_YEAR,SOLAR_TERMS} from "./solar-terms.js";
export const ENGINE_VERSION="0.7.0";
// 使用者輸入造成的錯誤；其餘例外視為伺服器內部錯誤。
export class InputError extends Error{}
const DAY=86400000, mod=(x,n)=>((x%n)+n)%n;
export function validate(k){
 if(k.schema_version!==1||typeof k.version!=="string")throw Error("知識庫格式不符");
 const s=k.symbols,r=k.runtime;
 if(s.stems.join("")!=="甲乙丙丁戊己庚辛壬癸"||s.branches.join("")!=="子丑寅卯辰巳午未申酉戌亥"||r.elements.join("")!=="木火土金水")throw Error("干支表錯誤");
 for(const a of ["month_first_stems","hour_first_stems"])if(r[a].length!==5||r[a].some(x=>!Number.isInteger(x)||x<0||x>9))throw Error("干索引錯誤");
 if(r.ten_gods.length!==5||r.ten_gods.some(x=>x.length!==2))throw Error("十神表錯誤");
 if(s.branches.some(b=>!r.hidden_stems[b]?.length||r.hidden_stems[b].some(x=>!s.stems.includes(x))))throw Error("藏干錯誤");
 const ids=new Set(k.sources.map(x=>x.id));if(k.rules.some(x=>x.source_ids.some(y=>!ids.has(y))))throw Error("來源缺失");
 return k;
}
export function longitude(ms){
 const T=(ms/DAY+2440587.5-2451545)/36525,L=mod(280.46646+T*(36000.76983+0.0003032*T),360),M=mod(357.52911+T*(35999.05029-0.0001537*T),360)*Math.PI/180;
 return mod(L+(1.914602-T*(0.004817+0.000014*T))*Math.sin(M)+(0.019993-0.000101*T)*Math.sin(2*M)+0.000289*Math.sin(3*M)-0.00569-0.00478*Math.sin((125.04-1934.136*T)*Math.PI/180),360);
}
export function terms(y){
 const row=SOLAR_TERMS[y-FIRST_YEAR];if(!row)throw new InputError("年份超出節氣表範圍");
 return row.map((t,i)=>({ms:t*1000,m:mod(i-1,12)}));
}
// 均時差（毫秒）：真太陽時減平太陽時；低階近似，誤差遠小於 1 分鐘。
export function equationOfTime(ms){
 const T=(ms/DAY+2440587.5-2451545)/36525,L0=280.46646+T*(36000.76983+0.0003032*T),R=Math.PI/180,lam=longitude(ms)*R,eps=(23.439291-0.0130042*T)*R;
 const ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam))/R;
 return (mod(L0-0.0057183-ra+180,360)-180)*240000;
}
// tz 可為 IANA 時區名稱，或固定偏移量（毫秒）。
export function localParts(ms,tz){
 if(typeof tz==="number"){const d=new Date(ms+tz);return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()];}
 const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 const p=Object.fromEntries(fmt.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
 return [p.year,p.month,p.day,p.hour,p.minute,p.second].map(Number);
}
export function localize(input,tz,fold=0,limit=true){
 const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(input);
 if(!m)throw new InputError("請輸入完整出生日期與時間");
 const p=m.slice(1).map(x=>Number(x||0));const [y,mo,d,h,mi,se]=p;const nominal=Date.UTC(y,mo-1,d,h,mi,se);
 if((limit&&(y<1900||y>2100))||new Date(nominal).toISOString().slice(0,16)!==input.slice(0,16)||se>59)throw new InputError("日期無效或超出1900–2100");
 const candidates=new Set();for(let i=-36;i<=36;i+=6){const t=nominal+i*3600000, q=localParts(t,tz), off=Date.UTC(q[0],q[1]-1,q[2],q[3],q[4],q[5])-t;const c=nominal-off;if(localParts(c,tz).every((v,j)=>v===p[j]))candidates.add(c);}
 const a=[...candidates].sort((x,y)=>x-y);if(!a.length)throw new InputError("此民用時間不存在，請檢查夏令時間");return {ms:a[fold&&a.length>1?1:0],ambiguous:a.length>1};
}
export function offsetAt(ms,tz){const q=localParts(ms,tz);return Date.UTC(q[0],q[1]-1,q[2],q[3],q[4],q[5])-Math.floor(ms/1000)*1000;}
// 當地標準時偏移：台灣固定 UTC+8（涵蓋 1937–1945 年改用 UTC+9 的時期）；其他時區取同年一月與七月較小者。
export function standardOffset(ms,tz){
 if(tz==="Asia/Taipei")return 8*3600000;
 const y=localParts(ms,tz)[0];return Math.min(offsetAt(ms,tz),offsetAt(Date.UTC(y,0,1),tz),offsetAt(Date.UTC(y,6,1),tz));
}
const pair=(k,i)=>k.symbols.stems[mod(i,10)]+k.symbols.branches[mod(i,12)];
// 台灣時間顯示字串（YYYY-MM-DD HH:MM），與使用者輸入時區無關。
export function taiwanTime(ms){const p=localParts(ms,"Asia/Taipei").map(x=>String(x).padStart(2,"0"));return p.slice(0,3).join("-")+" "+p.slice(3,5).join(":");}
// 陽男陰女順行、陰男陽女逆行（年干依立春年柱）；未指定性別時兩種情境都回傳。
export function luckDirections(k,yearStem,sex){
 if(sex===undefined||sex===null||sex==="")return [1,-1];
 if(sex!=="male"&&sex!=="female")throw new InputError("性別參數無效");
 const yang=k.symbols.stems.indexOf(yearStem)%2===0;return [yang===(sex==="male")?1:-1];
}
// roll=0：早晚子時（00:00 換日，23 點後時干由次日日干起算）；roll=23：23:00 換日。
export function chart(k,ms,tz,roll=0){
 const y=new Date(ms).getUTCFullYear(),all=[...terms(y-1),...terms(y),...terms(y+1)],past=all.filter(t=>t.ms<=ms).at(-1),next=all.find(t=>t.ms>ms),year=ms>=terms(y)[1].ms?y:y-1,r=k.runtime;
 const yi=mod(year-r.year_anchor+r.year_anchor_index,60),p=localParts(ms,tz),d=Date.UTC(p[0],p[1]-1,p[2]+(roll===23&&p[3]===23?1:0)),di=mod(Math.round((d-Date.parse(r.anchor_date))/DAY)+r.anchor_index,60),h=mod(Math.floor((p[3]+1)/2),12),hd=p[3]===23&&roll!==23?di+1:di,m=past.m,stem=k.symbols.stems,branch=k.symbols.branches;
 return {pillars:[pair(k,yi),stem[mod(r.month_first_stems[yi%5]+m,10)]+branch[(m+2)%12],pair(k,di),stem[mod(r.hour_first_stems[mod(hd,10)%5]+h,10)]+branch[h]],past:past.ms,next:next.ms,boundaryMin:Math.min(ms-past.ms,next.ms-ms)/60000};
}
export function god(k,day,other){const a=k.symbols.stems.indexOf(day),b=k.symbols.stems.indexOf(other);return k.runtime.ten_gods[mod(Math.floor(b/2)-Math.floor(a/2),5)][mod(a-b,2)];}
export function detail(k,p,day){return {pillar:p,god:god(k,day,p[0]),hidden:k.runtime.hidden_stems[p[1]].map(s=>[s,god(k,day,s)])};}
function readInput(input){
 if(!input||typeof input!=="object"||Array.isArray(input))throw new InputError("請求格式錯誤");
 const tz=input.tz||"Asia/Taipei";
 try{if(typeof tz!=="string")throw 0;new Intl.DateTimeFormat("en",{timeZone:tz});}catch{throw new InputError("時區無效，請使用 IANA 名稱，例如 Asia/Taipei");}
 const roll=Number(input.roll)===23?23:0,fold=Number(input.fold)===1?1:0;
 let lon=null;
 if(input.longitude!==undefined&&input.longitude!==null&&input.longitude!==""){lon=Number(input.longitude);if(!Number.isFinite(lon)||lon< -180||lon>180)throw new InputError("經度須介於 -180 與 180");}
 return {birth:String(input.birth??""),asof:String(input.asof??""),tz,roll,fold,sex:input.sex??"",longitude:lon};
}
const clock=(ms,off)=>{const p=localParts(ms,off).map(x=>String(x).padStart(2,"0"));return p.slice(0,3).join("-")+" "+p.slice(3,5).join(":");};
// 同一出生瞬間在其他時間基準或換日規則下的四柱，只供比較，不改變主盤。
export function alternatives(k,ms,s){
 const off=offsetAt(ms,s.tz),std=standardOffset(ms,s.tz),list=[];
 const add=(id,label,tz,roll,note)=>list.push({id,label,note,time:clock(ms,tz),pillars:chart(k,ms,tz,roll).pillars});
 if(localParts(ms,s.tz)[3]===23)add("roll",s.roll===23?"改採早晚子時（00:00 換日）":"改採 23:00 換日",off,s.roll===23?0:23,"23 點後出生，換日規則會影響日柱或時柱。");
 if(off!==std)add("standard","扣除夏令／戰時時間",std,s.roll,`當時鐘面比標準時快 ${Math.round((off-std)/60000)} 分鐘。`);
 if(s.longitude!==null)add("solar","真太陽時",Math.round(s.longitude*240000+equationOfTime(ms)),s.roll,`依出生地${s.longitude<0?"西經":"東經"} ${Math.abs(s.longitude)} 度與均時差換算。`);
 return list;
}
export function analyze(k,input){
 validate(k);const settings=readInput(input),{tz,roll}=settings,born=localize(settings.birth,tz,settings.fold),asof=localize(settings.asof,tz,0).ms;
 if(asof<born.ms)throw new InputError("分析時間不得早於出生時間");
 const n=chart(k,born.ms,tz,roll),c=chart(k,asof,tz,roll),day=n.pillars[2][0],D=p=>detail(k,p,day);
 const start=Array.from({length:60},(_,i)=>i).find(i=>pair(k,i)===n.pillars[1]);
 const luck=luckDirections(k,n.pillars[0][0],settings.sex).map(dir=>{const age=Math.abs((dir===1?n.next:n.past)-born.ms)/DAY/3;return {direction:dir===1?"順行":"逆行",cycles:Array.from({length:13},(_,i)=>({pillar:pair(k,start+dir*(i+1)),age:Math.round((age+10*i)*100)/100,start:taiwanTime(born.ms+(age+10*i)*365.2425*DAY).slice(0,10)}))};});
 const local=localParts(asof,tz),base=Date.UTC(local[0],local[1]-1,local[2]),monday=base-mod(new Date(base).getUTCDay()+6,7)*DAY;
 const dateString=t=>new Date(t).toISOString().slice(0,10);
 const atNoon=t=>localize(dateString(t)+"T12:00",tz,0,false).ms;
 const week=Array.from({length:7},(_,i)=>{const d=monday+i*DAY,p=chart(k,atNoon(d),tz,roll).pillars[2];return {date:dateString(d),...D(p)};});
 const months=[];let t=asof;for(let i=0;i<12;i++){const v=chart(k,t,tz,roll);months.push({start:new Date(v.past).toISOString(),start_taiwan:taiwanTime(v.past),...D(v.pillars[1])});t=v.next+1000;}
 const years=Array.from({length:10},(_,i)=>{const y=new Date(c.past).getUTCFullYear();const yy=new Date(asof).getUTCFullYear()-(asof<terms(new Date(asof).getUTCFullYear())[1].ms?1:0)+i;return {year:yy,...D(chart(k,Date.UTC(yy,6,1),tz,roll).pillars[0])};});
 const topics=k.runtime.topics[god(k,day,c.pillars[2][0])];
 const alts=alternatives(k,born.ms,settings),has=id=>alts.some(a=>a.id===id),dayGod=god(k,day,c.pillars[2][0]);
 return {version:k.version,engine_version:ENGINE_VERSION,settings,alternatives:alts,theme_basis:{day:c.pillars[2],god:dayGod},natal:n.pillars.map(D),current:c.pillars.map(D),luck,week,months,years,domains:k.domains.map(d=>({label:d.label,action:topics.actions[d.id]})),theme:topics.theme,warnings:["年柱以立春換年、月柱以十二節換月；其他流派可能不同。","主盤採出生地當時的鐘面時間；大運起運採三天一歲近似。","週為流日彙整；領域提示只依今日流日的十神，僅供反思，不是運勢預測或重大決策依據。",...(has("roll")?["23 點後出生：各流派換日規則不同，請對照「其他排法」。"]:[]),...(has("standard")?["出生時正實施夏令時間或戰時時間：時柱可能不同，請對照「其他排法」。"]:[]),...(born.ambiguous?["出生時間有夏令時間重複，請確認 fold。"]:[]),...(n.boundaryMin<5||c.boundaryMin<5?["距離交節不到 5 分鐘，請核對官方節氣與出生時間。"]:[])]};
}
