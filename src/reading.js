// 分析層：把排盤結果轉成白話建議。只用定性條件，不產生分數或機率。
// 依據與限制見知識庫 BAZ-009、BAZ-010、APP-003。
const CATS=["peer","output","wealth","officer","resource"],mod=(x,n)=>((x%n)+n)%n,B="子丑寅卯辰巳午未申酉戌亥";
const HE=["子丑","寅亥","卯戌","辰酉","巳申","午未"],HAI=["子未","丑午","寅巳","卯辰","申亥","酉戌"],XING=["寅巳","巳申","寅申","丑戌","戌未","丑未","子卯"],ELEMENTS="木火土金水";
const has=(list,a,b)=>list.includes(a+b)||list.includes(b+a);
// 兩地支的關係；同時符合多項時全部列出。
export function relations(a,b){
 const r=[];if(a===b)r.push("伏吟");if(mod(B.indexOf(a)-B.indexOf(b),12)===6)r.push("沖");if(has(HE,a,b))r.push("合");if(has(XING,a,b))r.push("刑");if(has(HAI,a,b))r.push("害");return r;
}
// 強弱只看三個條件：得令、得地、得勢。條件互相矛盾時回報未定，不勉強歸類。
export function strength(k,natal){
 const el=s=>Math.floor(k.symbols.stems.indexOf(s)/2),day=el(natal[2].pillar[0]),helps=s=>[0,4].includes(mod(el(s)-day,5));
 const season=helps(natal[1].hidden[0][0]),root=natal.some(p=>p.hidden.some(([s])=>el(s)===day)),allies=[0,1,3].filter(i=>helps(natal[i].pillar[0])).length>=2;
 const others=Number(root)+Number(allies),level=season&&others>=1?"strong":!season&&others<=1?"weak":"open";
 return {level,label:{strong:"偏強",weak:"偏弱",open:"未定"}[level],checks:[{name:"得令",ok:season,why:"月支本氣是否幫助日主"},{name:"得地",ok:root,why:"地支藏干是否有同五行的根"},{name:"得勢",ok:allies,why:"其他三個天干是否至少兩個幫助日主"}]};
}
export function reading(k,advice,a){
 const day=a.natal[2].pillar[0],dayEl=Math.floor(k.symbols.stems.indexOf(day)/2),group=g=>CATS[k.runtime.ten_gods.findIndex(p=>p.includes(g))],s=strength(k,a.natal);
 const branches=a.natal.map(p=>p.pillar[1]);
 const touch=p=>branches.flatMap((b,i)=>relations(p[1],b).map(type=>({type,palace:advice.palaces[i],...advice.relations[type]})));
 const period=(p,layer,when)=>{
  // 《淵海子平・論大運》：大運看支，歲君看干。大運以地支本氣為主，其餘以天干為主。
  const [lead,second]=layer==="luck"?[p.hidden[0][1],p.god]:[p.god,p.hidden[0][1]],c=group(lead),under=group(second),t=advice.categories[c],u=advice.categories[under];
  return {layer,when,category:c,theme:t.short,headline:t.headline,nuance:t.gods[lead],pace:t.pace[s.level],step:t.steps[layer],under:under===c?null:{theme:u.short,headline:u.headline},touches:touch(p.pillar),
   domains:k.domains.map(d=>({id:d.id,label:d.label,do:t.domains[d.id].do,watch:t.domains[d.id].watch,...(layer==="day"?{today:t.domains[d.id].today}:{})})),basis:`${p.pillar}・${lead}`};
 };
 const brief=p=>{const c=group(p.god),t=advice.categories[c],x=touch(p.pillar).find(r=>r.type==="沖")||null;return {category:c,theme:t.short,step:t.steps.month,shift:x?x.palace:null,basis:`${p.pillar}・${p.god}`};};
 const asof=a.settings.asof.slice(0,10),detail=p=>({pillar:p,god:k.runtime.ten_gods[mod(Math.floor(k.symbols.stems.indexOf(p[0])/2)-dayEl,5)][mod(k.symbols.stems.indexOf(day)-k.symbols.stems.indexOf(p[0]),2)],hidden:k.runtime.hidden_stems[p[1]].map(h=>[h,k.runtime.ten_gods[mod(Math.floor(k.symbols.stems.indexOf(h)/2)-dayEl,5)][mod(k.symbols.stems.indexOf(day)-k.symbols.stems.indexOf(h),2)]])});
 let luck=null;
 if(a.luck.length===1){const list=a.luck[0].cycles,i=list.findLastIndex(c=>c.start<=asof);if(i>=0)luck=period(detail(list[i].pillar),"luck",`${list[i].start.slice(0,4)}–${list[i+1]?list[i+1].start.slice(0,4):""}`);}
 const mark=x=>x.slice(5,10).replace("-","/"),year=period(a.current[0],"year",a.years[0].year+" 年"),month=period(a.current[1],"month",`${mark(a.months[0].start_taiwan)}–${mark(a.months[1].start_taiwan)}`),today=period(a.current[2],"day",asof);
 const layers=[["這十年",luck],["今年",year],["這個月",month]].filter(x=>x[1]),names=c=>layers.filter(x=>x[1].category===c).map(x=>x[0]);
 const main=layers.map(x=>x[1]).find(p=>names(p.category).length>1)||year,same=names(main.category);
 const why=same.length>1?`${same.join("、")}都指向「${main.theme}」，所以先顧這一件。`:`${layers.map(([n,p])=>`${n}偏「${p.theme}」`).join("，")}。方向不同時，以今年為主，這個月當作練習。`;
 // 三種看法各自獨立，不合併成分數。調候只取寒暖大方向。
 const want=s.level==="strong"?["output","wealth","officer"]:s.level==="weak"?["resource","peer"]:[],mb=branches[1],need="巳午未".includes(mb)?4:"亥子丑".includes(mb)?1:-1,needCat=need<0?null:CATS[mod(need-dayEl,5)],theme=c=>advice.categories[c].short,order=group(a.natal[1].hidden[0][1]);
 const views=[{school:"月令",text:`出生月份的主題是「${theme(order)}」，可視為你最熟悉的處事方式。`},
  {school:"扶抑",text:want.length?`日主${s.label}，傾向多用「${want.map(theme).join("、")}」來平衡。`:"強弱條件互相矛盾，不勉強判定，兩種方向都保留。"},
  {school:"調候",text:needCat?`生在${need===4?"炎熱":"寒冷"}的季節，傾向用${ELEMENTS[need]}來調節，對應「${theme(needCat)}」。`:"生在春秋，寒暖不極端，這一派沒有明顯傾向。"}];
 const agree=needCat&&want.length?(want.includes(needCat)?{same:true,text:`扶抑和調候都支持「${theme(needCat)}」，這個方向較一致。`}:{same:false,text:`調候重視「${theme(needCat)}」，扶抑則不以它為優先，兩派看法不同，請保留彈性。`}):{same:null,text:"目前沒有足夠條件比較兩派。"};
 return {focus:{theme:main.theme,headline:main.headline,why,pace:main.pace,steps:layers.map(([label,p])=>({label,text:p.step}))},periods:{day:today,month,year,luck},months:a.months.map((p,i)=>({from:p.start_taiwan.slice(0,10),...brief(p)})),years:a.years.map(p=>({year:p.year,...brief(p),step:advice.categories[group(p.god)].steps.year})),week:a.week.map(p=>({date:p.date,theme:theme(group(p.god)),step:advice.categories[group(p.god)].steps.day})),strength:s,views,agree};
}
