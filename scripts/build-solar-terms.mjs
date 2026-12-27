// 產生 src/solar-terms.js：1898–2113 年十二節的 UTC 時刻（秒）。
// 用法：npm run build:terms。以 astronomia 的完整 VSOP87 太陽視黃經求解（開發依賴，不會進入 Worker）。
import fs from "node:fs";
import {fileURLToPath} from "node:url";
import {base,deltat,julian,planetposition,solar} from "astronomia";
import data from "astronomia/data";
export const FIRST=1898,LAST=2113;
const earth=new planetposition.Planet(data.earth),DEG=180/Math.PI,mod=x=>((x%360)+360)%360;
function solve(year,i){
 const target=mod(285+30*i);let jde=julian.CalendarGregorianToJD(year,i+1,6);
 for(let n=0;n<20;n++){const step=(mod(target-solar.apparentVSOP87(earth,jde).lon*DEG+180)-180)*365.2422/360;jde+=step;if(Math.abs(step)<1e-7)break;}
 return Math.round((jde-2440587.5)*86400-deltat.deltaT(base.JDEToJulianYear(jde)));
}
export const compute=year=>Array.from({length:12},(_,i)=>solve(year,i));
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const rows=[];for(let y=FIRST;y<=LAST;y++)rows.push(JSON.stringify(compute(y)));
 fs.writeFileSync(new URL("../src/solar-terms.js",import.meta.url),`// 自動產生，請勿手改；重建指令：npm run build:terms\n// 每列一年，依序為小寒、立春、驚蟄、清明、立夏、芒種、小暑、立秋、白露、寒露、立冬、大雪；單位為 UTC 秒。\n// 2026 年以後的時刻含地球自轉（ΔT）推估，年代愈遠不確定性愈大。\nexport const FIRST_YEAR=${FIRST};\nexport const SOLAR_TERMS=[\n${rows.join(",\n")}\n];\n`);
}
