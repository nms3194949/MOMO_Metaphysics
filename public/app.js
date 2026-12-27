const $=id=>document.getElementById(id),el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
function section(title){const s=el("section");s.append(el("h2",title));$("results").append(s);return s;}
function grid(s,items){const g=el("div");g.className="grid";for(const item of items){const a=el("div");a.className="pillar";a.append(el("small",item.label),el("strong",item.pillar),el("div",item.god||""),el("div",(item.hidden||[]).map(x=>x.join("・")).join(" / ")));g.append(a);}s.append(g);}
function table(s,heads,rows){const wrap=el("div");wrap.className="scroll";const t=el("table"),tr=el("tr");heads.forEach(h=>tr.append(el("th",h)));t.append(tr);for(const row of rows){const r=el("tr");row.forEach(c=>r.append(el("td",String(c))));t.append(r);}wrap.append(t);s.append(wrap);}
$("asof").value=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date()).replace(" ","T");
fetch("/api/status",{cache:"no-store"}).then(r=>r.json()).then(k=>$("status").textContent="知識庫 v"+k.version+" · "+k.rules+" 條規則 · "+k.sources+" 個來源").catch(()=>$("status").textContent="知識庫連線失敗");
$("form").addEventListener("submit",async e=>{e.preventDefault();const button=e.target.querySelector("button");button.disabled=true;$("error").textContent="";$("results").replaceChildren();try{
 const body=Object.fromEntries(["birth","asof","tz","roll","fold","longitude"].map(id=>[id,$(id).value]));if($("sex").value!=="unspecified")body.sex=$("sex").value;const res=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),a=await res.json();if(!res.ok)throw Error(a.error||"分析失敗");
 grid(section("本命四柱"),a.natal.map((p,i)=>({...p,label:["年柱","月柱","日柱","時柱"][i]})));
 if(a.alternatives.length){const alt=section("其他排法（只供對照，不影響主盤）");table(alt,["排法","日柱","時柱","年柱","月柱","採用時間"],a.alternatives.map(x=>[x.label.split("（")[0],x.pillars[2],x.pillars[3],x.pillars[0],x.pillars[1],x.time]));alt.classList.add("alt");a.alternatives.forEach(x=>{const p=el("p",x.label+"："+x.note);p.className="note";alt.append(p);});}
 // 盲測進行中：不顯示與今日流日有關的內容，以免洩漏答案。
 let blind=false;try{blind=!!localStorage.getItem("momo-blind-v1");}catch{}
 grid(section("目前歲運"),a.current.map((p,i)=>({...p,label:["流年","流月","流日","流時"][i]})).filter((_,i)=>!blind||i<2));
 if(blind){const s=section("盲測進行中");s.append(el("p","為了不洩漏答案，流日、流時、今日主題與本週流日先隱藏，揭曉後恢復。"));}
 if(!blind){const domain=section("今日流日主題｜"+a.theme_basis.day+"・"+a.theme_basis.god+"｜"+a.theme);table(domain,["領域","反思事項（非預測）"],a.domains.map(x=>[x.label,x.action]));
 table(section("本週流日"),["日期","干支","十神"],a.week.map(x=>[x.date,x.pillar,x.god]));}
 table(section("未來12節月"),["交節起點（台灣時間）","干支","十神"],a.months.map(x=>[x.start_taiwan,x.pillar,x.god]));
 table(section("10年流年"),["年份","干支","十神"],a.years.map(x=>[x.year,x.pillar,x.god]));
 for(const l of a.luck)table(section("大運｜"+l.direction+(a.luck.length>1?"（未指定性別）":"")),["起運歲數","起始日（台灣時間，近似）","干支"],l.cycles.map(x=>[x.age,x.start,x.pillar]));
 const warn=section("研究限制｜知識庫 v"+a.version+"・引擎 v"+a.engine_version);a.warnings.forEach(w=>warn.append(el("p",w)));const b=el("button","匯出分析 JSON");b.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(a,null,2)],{type:"application/json"}));const link=el("a");link.href=url;link.download="momo-analysis.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};if(!blind)warn.append(b);if(blind)return;const n=el("p","匯出檔含你輸入的出生時間，分享前請留意。");n.className="note";warn.append(n);
 }catch(err){$("error").textContent=err.message;}finally{button.disabled=false;}});
