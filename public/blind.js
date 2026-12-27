const KEY="momo-blind-v1",TARGET=80,$=id=>document.getElementById(id),el=(t,x)=>{const e=document.createElement(t);if(x!==undefined)e.textContent=x;return e;};
let state=null,day=null,pick="",conf=0;
const valid=s=>s&&s.v===1&&/^[甲乙丙丁戊己庚辛壬癸]$/.test(s.day_stem)&&/^[0-9a-f]{32}$/.test(s.seed)&&/^\d{4}-\d{2}-\d{2}$/.test(s.start)&&s.entries&&typeof s.entries==="object"&&!Array.isArray(s.entries)&&Object.entries(s.entries).every(([d,e])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&e&&/^[AB][123]$/.test(e.pick)&&typeof e.note==="string");
const load=()=>{const raw=localStorage.getItem(KEY);if(!raw)return null;const s=JSON.parse(raw);if(!valid(s))throw Error("紀錄已損壞，請匯入備份");return s;};
const store=s=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch{throw Error("這個瀏覽器無法儲存紀錄，請關閉無痕模式或換一個瀏覽器");}};
const show=(...ids)=>{for(const id of ["intro","note-step","pick-step","wait","progress","result"])$(id).hidden=!ids.includes(id);};
async function api(path,body){const r=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});let d;try{d=await r.json();}catch{throw Error("連線失敗，請稍後再試");}if(!r.ok)throw Error(d.error||"連線失敗，請稍後再試");return d;}
const guard=fn=>async e=>{e?.preventDefault?.();$("error").textContent="";const b=e?.submitter||e?.currentTarget,btn=b instanceof HTMLButtonElement?b:null,was=btn?.disabled;if(btn)btn.disabled=true;try{await fn(e);}catch(x){$("error").textContent=x.message;$("error").scrollIntoView({block:"center"});}finally{if(btn&&btn.id!=="save")btn.disabled=was;}};
const base=()=>({day_stem:state.day_stem,seed:state.seed,start:state.start});
function progress(){const n=Object.keys(state.entries).length;$("count").textContent=`${Math.min(n,TARGET)} / ${TARGET} 天`;$("days").replaceChildren(...Array.from({length:TARGET},(_,i)=>{const x=el("i");if(i<n)x.className="on";return x;}));$("reveal").hidden=n<TARGET;return n;}
const wait=(title,text)=>{$("wait-title").textContent=title;$("wait-text").textContent=text;show("wait","progress");};
async function refresh(){
 state=load();if(!state){show("intro");return;}
 if(progress()>=TARGET){wait("80 天完成了","可以揭曉了。");return;}
 day=await api("/api/blind/today",base());
 if(state.entries[day.date]){wait("今天已完成","明天晚上 6 點後再來。");return;}
 if(!day.open){wait("還沒到填寫時間","每天晚上 6 點到隔天早上 6 點前填寫，讓你能回顧完整的一天。");return;}
 $("day-title").textContent=day.date+" 的盲測";$("note").value="";pick="";conf=0;paint();show("note-step","progress");
}
function paint(){for(const x of "AB")$("pick-"+x).setAttribute("aria-pressed",pick===x);document.querySelectorAll("[data-c]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.c)===conf));$("save").disabled=!(pick&&conf);}
$("setup").addEventListener("submit",guard(async()=>{
 const birth=$("birth").value,tz=$("tz").value.trim(),roll=$("roll").value;
 const d=await api("/api/analyze",{birth,asof:"2100-12-01T12:00",tz,roll}),stem=d.natal[2].pillar[0],other=d.alternatives.filter(x=>x.pillars[2][0]!==stem);
 if(other.length&&!confirm(`你的出生時間在「${other.map(x=>x.label).join("、")}」下，日主會不同。這次盲測只檢驗目前選的排法，確定要開始嗎？`))return;
 const seed=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");
 const start=new Date(Date.now()+2*3600000).toISOString().slice(0,10);
 store({v:1,day_stem:stem,seed,start,entries:{}});$("setup").reset();navigator.storage?.persist?.().catch(()=>{});await refresh();
}));
$("next").addEventListener("click",guard(async()=>{const n=$("note").value.trim();if(n.length<2)throw Error("請先寫下今天最主要的事，再看描述");$("echo").textContent="你寫的是："+n;$("pick-A").textContent=day.a;$("pick-B").textContent=day.b;show("pick-step","progress");}));
for(const x of "AB")$("pick-"+x).addEventListener("click",()=>{pick=x;paint();});
document.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",()=>{conf=Number(b.dataset.c);paint();}));
$("save").addEventListener("click",guard(async()=>{const now=load();if(!now)throw Error("找不到盲測紀錄，請匯入備份");if(!now.entries[day.date]){now.entries[day.date]={pick:pick+conf,note:$("note").value.trim()};store(now);}await refresh();}));
$("reveal").addEventListener("click",guard(async()=>{
 const entries=Object.fromEntries(Object.keys(state.entries).sort().slice(0,TARGET).map(d=>[d,state.entries[d].pick])),r=await api("/api/blind/result",{...base(),entries});
 $("score").textContent=`猜中 ${r.hits} / ${r.n} 天（${Math.round(r.hits/r.n*100)}%）`;
 $("verdict").textContent={above:"比亂猜準。先別急著下結論：再做一輪，仍然成立才算可靠。",below:"比亂猜差，今日流日主題沒有支持證據。",none:"看不出和亂猜有差別。"}[r.verdict]+`（p = ${r.p.toFixed(3)}）`;
 const box=$("detail");box.replaceChildren();const names=["","用猜的","有點像","很像"];
 const table=(heads,rows)=>{const w=el("div");w.className="scroll";const t=el("table"),h=el("tr");heads.forEach(x=>h.append(el("th",x)));t.append(h);for(const row of rows){const q=el("tr");row.forEach(x=>q.append(el("td",String(x))));t.append(q);}w.append(t);box.append(w);};
 box.append(el("p","依確定程度（僅供參考，不列入判定）"));table(["確定程度","猜中","天數"],r.by_confidence.map(x=>[names[x.confidence],x.hits,x.n]));
 table(["日期","結果","命盤主題","對照主題","當天寫的"],r.rows.map(x=>[x.date,x.hit?"○":"×",x.chart,x.control,state.entries[x.date].note]));show("result","progress");
}));
$("backup").addEventListener("click",guard(async()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:"application/json"})),a=el("a");a.href=url;a.download="momo-blind-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}));
$("restore").addEventListener("click",()=>$("file").click());
$("file").addEventListener("change",guard(async()=>{const f=$("file").files[0];$("file").value="";if(!f)return;let s;try{s=JSON.parse(await f.text());}catch{throw Error("這不是有效的備份檔");}if(!valid(s))throw Error("這不是有效的備份檔");store(s);await refresh();}));
$("reset").addEventListener("click",guard(async()=>{if(!confirm("會刪除所有盲測紀錄，而且無法復原。確定要放棄嗎？"))return;localStorage.removeItem(KEY);await refresh();}));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!$("wait").hidden)guard(refresh)();});
guard(refresh)();
