const $=id=>document.getElementById(id),el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
let host=$("results");
function section(title){const s=el("section");s.append(el("h2",title));host.append(s);return s;}
const note=text=>{const p=el("p",text);p.className="note";return p;},list=items=>{const u=el("ul");items.forEach(x=>u.append(el("li",x)));return u;};
function chips(items,current,pick){const box=el("div");box.className="chips";for(const [id,label] of items){const b=el("button",label);b.type="button";b.setAttribute("aria-pressed",id===current);b.onclick=()=>pick(id);box.append(b);}return box;}
// 首頁結論：一個重點、原因、要做的事。
function focus(r){const s=section("現在的重點");s.className="focus";const h=el("p",r.focus.theme);h.className="big";s.append(h,el("p",r.focus.headline),el("p",r.focus.pace),el("h3","可以這樣做"),list(r.focus.steps.map(x=>x.label+"："+x.text.replace(/^(今年|這個月)/,""))),note("為什麼："+r.focus.why));}
// 選時間、選領域，只顯示一組建議。
function guide(r,blind){
 const s=section("分項建議"),times=[["day","今天"],["month","這個月"],["year","今年"],["luck","這十年"]].filter(([id])=>r.periods[id]&&!(blind&&id==="day"));let time=times[0][0],area="ALL";const box=el("div");s.append(box);
 const draw=()=>{const p=r.periods[time],d=p.domains.find(x=>x.id===area);box.replaceChildren(chips(times,time,x=>{time=x;draw();}),chips([["ALL","整體"],...p.domains.map(x=>[x.id,x.label])],area,x=>{area=x;draw();}));
  const h=el("h3",p.theme+"（"+p.when+"）");box.append(h);
  if(d){box.append(...[["建議做",d.do],["要留意",d.watch],...(d.today?[["今天就做",d.today]]:[])].map(([k,v])=>{const q=el("p");q.append(el("b",k+"："),v);return q;}));}
  else{box.append(el("p",p.headline+p.nuance),el("p",p.pace));const q=el("p");q.append(el("b","先做這件事："),p.step);box.append(q);if(p.under)box.append(el("p","同時有第二個面向「"+p.under.theme+"」："+p.under.headline));
   if(p.touches.length)box.append(el("b","較容易有狀況的地方"),list(merge(p.touches)));}
 };draw();
}
// 同一個面向有多種關係時，併成一條。
const merge=t=>[...new Set(t.map(x=>x.palace))].map(p=>{const m=t.filter(x=>x.palace===p);return p+"："+[...new Set(m.map(x=>x.advice))].join("");});
function runs(items,label){const out=[];for(const x of items){const last=out.at(-1);if(last&&last.category===x.category)last.items.push(x);else out.push({...x,items:[x]});}return out.map(g=>[label(g.items),g.theme,g.step+(g.items.some(x=>x.shift)?"留意變動："+[...new Set(g.items.filter(x=>x.shift).map(x=>x.shift))].join("、")+"。":"")]);}
function grid(s,items){const g=el("div");g.className="grid";for(const item of items){const a=el("div");a.className="pillar";a.append(el("small",item.label),el("strong",item.pillar),el("div",item.god||""),el("div",(item.hidden||[]).map(x=>x.join("・")).join(" / ")));g.append(a);}s.append(g);}
function table(s,heads,rows){const wrap=el("div");wrap.className="scroll";const t=el("table"),tr=el("tr");heads.forEach(h=>tr.append(el("th",h)));t.append(tr);for(const row of rows){const r=el("tr");row.forEach(c=>r.append(el("td",String(c))));t.append(r);}wrap.append(t);s.append(wrap);}
$("asof").value=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date()).replace(" ","T");
fetch("/api/status",{cache:"no-store"}).then(r=>r.json()).then(k=>$("status").textContent="知識庫 v"+k.version+" · "+k.rules+" 條規則 · "+k.sources+" 個來源").catch(()=>$("status").textContent="知識庫連線失敗");
$("form").addEventListener("submit",async e=>{e.preventDefault();const button=e.target.querySelector("button");button.disabled=true;$("error").textContent="";$("results").replaceChildren();try{
 const body=Object.fromEntries(["birth","asof","tz","roll","fold","longitude"].map(id=>[id,$(id).value]));if($("sex").value!=="unspecified")body.sex=$("sex").value;const res=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}),a=await res.json();if(!res.ok)throw Error(a.error||"分析失敗");
 // 盲測進行中：不顯示與今日流日有關的內容，以免洩漏答案。
 let blind=false;try{blind=!!localStorage.getItem("momo-blind-v1");}catch{}
 const r=a.reading;host=$("results");focus(r);guide(r,blind);
 if(blind)section("盲測進行中").append(el("p","為了不洩漏答案，今天的建議與流日先隱藏，揭曉後恢復。"));
 const day=s=>s.slice(5).replace("-","/"),ahead=section("接下來一年");runs(r.months.map((m,i)=>({...m,to:r.months[i+1]?.from})),g=>day(g[0].from)+(g.at(-1).to?" – "+day(g.at(-1).to):" 起")).forEach(([when,theme,step])=>{const d=el("div");d.className="when";d.append(el("small",when),el("b",theme),el("p",step.replace(/^這個月/,"")));ahead.append(d);});
 const pro=el("details"),sum=el("summary","給懂命理的人看：排盤、依據與各派看法");pro.append(sum);host.append(pro);host=pro;
 const v=section("三派怎麼看");r.views.forEach(x=>{const p=el("p");p.append(el("b",x.school+"："),x.text);v.append(p);});v.append(el("p",(r.agree.same===false?"分歧：":r.agree.same?"一致：":"")+r.agree.text));
 const st=section("日主"+r.strength.label);table(st,["條件","結果","判斷方式"],r.strength.checks.map(c=>[c.name,c.ok?"有":"無",c.why]));st.append(note("這是本專案的簡化檢查，未處理從格等例外。"));
 table(section("建議的依據"),["層次","干支・十神","觸動本命"],["luck","year","month",...(blind?[]:["day"])].map(id=>r.periods[id]).filter(Boolean).map(p=>[p.when,p.basis,p.touches.map(t=>t.type+"（"+t.palace+"）").join("、")||"無"]));
 grid(section("本命四柱"),a.natal.map((p,i)=>({...p,label:["年柱","月柱","日柱","時柱"][i]})));
 if(a.alternatives.length){const alt=section("其他排法（只供對照，不影響主盤）");table(alt,["排法","日柱","時柱","年柱","月柱","採用時間"],a.alternatives.map(x=>[x.label.split("（")[0],x.pillars[2],x.pillars[3],x.pillars[0],x.pillars[1],x.time]));alt.classList.add("alt");a.alternatives.forEach(x=>{const p=el("p",x.label+"："+x.note);p.className="note";alt.append(p);});}
 grid(section("目前歲運"),a.current.map((p,i)=>({...p,label:["流年","流月","流日","流時"][i]})).filter((_,i)=>!blind||i<2));
 if(!blind)table(section("本週流日"),["日期","干支","十神"],a.week.map(x=>[x.date,x.pillar,x.god]));
 table(section("未來12節月"),["交節起點（台灣時間）","干支","十神"],a.months.map(x=>[x.start_taiwan,x.pillar,x.god]));
 table(section("10年流年"),["年份","干支","十神"],a.years.map(x=>[x.year,x.pillar,x.god]));
 for(const l of a.luck)table(section("大運｜"+l.direction+(a.luck.length>1?"（未指定性別）":"")),["起運歲數","起始日（台灣時間，近似）","干支"],l.cycles.map(x=>[x.age,x.start,x.pillar]));
 const warn=section("研究限制｜知識庫 v"+a.version+"・引擎 v"+a.engine_version);a.warnings.forEach(w=>warn.append(el("p",w)));const b=el("button","匯出分析 JSON");b.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(a,null,2)],{type:"application/json"}));const link=el("a");link.href=url;link.download="momo-analysis.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};if(!blind)warn.append(b);if(blind)return;const n=el("p","匯出檔含你輸入的出生時間，分享前請留意。");n.className="note";warn.append(n);
 }catch(err){$("error").textContent=err.message;}finally{button.disabled=false;}});
