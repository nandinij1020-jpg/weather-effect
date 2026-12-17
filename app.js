// The Weather Effect: analysis logic for the project website
// Nandini Jadhav (ENG24CT0043), DSV project, Dayananda Sagar University
// Runs fully in the browser: no server, no external libraries.
{
// Label table cells on narrow screens (used by the .stack tables)
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEASONS=['Winter','Summer','Monsoon','Post-monsoon'];
const seasonOf=d=>{const m=+d.slice(5,7);return m<=2?0:m<=5?1:m<=9?2:3};
const CITYINFO=[
['Delhi','Delhi','Semi-arid; extreme summer and winter','Summer heat, cold winter'],
['Mumbai','Maharashtra','Tropical wet; heavy monsoon','June–September monsoon'],
['Bengaluru','Karnataka','Mild plateau climate','Moderate all year'],
['Chennai','Tamil Nadu','Hot, humid coastal','October–December monsoon'],
['Kolkata','West Bengal','Humid subtropical','Monsoon, mild winter'],
['Hyderabad','Telangana','Semi-arid','Hot summer'],
['Ahmedabad','Gujarat','Hot semi-arid','Extreme summer']];
const PAPERS=[
['Bogdanovich et al., 2023','Weekly Google attention vs. temperature, Germany','Search attention mirrors heat-wave health impacts','Heat only; one country'],
['Liu et al., 2024','Survey of 261 consumers in China; SEM, fsQCA','Weather affects online shopping','Self-reported; small sample'],
['Chang, 2025','OLS on 41,944 Zomato orders, Indian cities','Weather significantly affects delivery','Delivery time, not demand'],
['Ghosh et al., 2026 (RBI)','Night-time lights + Google Trends, three states','State-level Google Trends works in India','No weather or products']];
$('citytable').innerHTML=CITYINFO.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<td><b>${esc(c)}</b></td>`).join('')}</tr>`).join('');
$('papers').innerHTML=PAPERS.map(r=>`<tr>${r.map((c,i)=>i?`<td>${esc(c)}</td>`:`<td><b>${esc(c)}</b></td>`).join('')}</tr>`).join('');

/* ---- synthetic example data (clearly labelled; not real) ---- */
let seed=20261124;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return u-3};
const CLIM={Delhi:[31.5,9,150,[[182,258,80]]],Mumbai:[32,2.5,130,[[161,273,250]]],Bengaluru:[29.5,3.5,100,[[130,300,45]]],Chennai:[33.5,4,150,[[288,349,120],[190,260,22]]],Kolkata:[32,5,125,[[161,273,110]]],Hyderabad:[33,6,130,[[166,283,55]]],Ahmedabad:[35,7,135,[[182,258,75]]]};
const TERMS={'AC':[1,0,0],'Cooler':[.9,0,0],'Ice cream':[.75,0,0],'Sunscreen':[.55,0,0],'Umbrella':[0,1,0],'Pakoda':[0,.6,0],'Swiggy':[0,.35,0],'Fever':[0,.7,2],'Jacket':[-1,0,0],'Geyser':[-.85,0,0],'Soup':[-.55,0,0],'Chai':[-.2,0,0],'Netflix':[0,0,0]};
const start=Date.UTC(2021,10,21),NW=261;
const dates=[...Array(NW)].map((_,i)=>new Date(start+i*7*864e5).toISOString().slice(0,10));
const EXAMPLE={};
for(const [c,[tm,ta,pk,wins]] of Object.entries(CLIM)){
 const temp=[],rain=[];
 dates.forEach(d=>{const t=new Date(d+'T00:00Z'),doy=(t-Date.UTC(t.getUTCFullYear(),0,0))/864e5;
  let r=0;for(const [a,b,p] of wins)if(doy>=a&&doy<=b)r+=p*Math.sin(Math.PI*(doy-a)/(b-a))*Math.max(0,.2+1.6*rnd()*(rnd()<.85?1:0));
  if(!r&&rnd()<.06)r=rnd()*12;rain.push(+r.toFixed(1));
  temp.push(+(tm+ta*Math.cos(2*Math.PI*(doy-pk)/365)+1.1*gauss()-Math.min(3,r/60)).toFixed(1))});
 const terms={};
 for(const [k,[bt,br,lag]] of Object.entries(TERMS)){
  const raw=dates.map((_,i)=>{const T=temp[i],R=rain[Math.max(0,i-lag)];
   const ts=bt>0?Math.max(0,T-30)/4:bt<0?Math.max(0,25-T)/4:0;
   return 1+Math.abs(bt)*ts+br*Math.min(R,200)/70+.002*i*(k==='Swiggy'||k==='Netflix'?6:1)+.32*gauss()});
  const mn=Math.min(...raw),mx=Math.max(...raw);terms[k]=raw.map(v=>Math.round(100*(v-mn)/(mx-mn)))}
 EXAMPLE[c]={dates,temp,rain,terms,example:true};
}
let DATA={...EXAMPLE};

/* ---- statistics ---- */
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const pairs=(x,y)=>{const a=[],b=[];x.forEach((v,i)=>{if(Number.isFinite(v)&&Number.isFinite(y[i])){a.push(v);b.push(y[i])}});return[a,b]};
const pearson=(x,y)=>{const[a,b]=pairs(x,y);if(a.length<8)return NaN;const ma=mean(a),mb=mean(b);let n=0,da=0,db=0;a.forEach((v,i)=>{n+=(v-ma)*(b[i]-mb);da+=(v-ma)**2;db+=(b[i]-mb)**2});return da&&db?n/Math.sqrt(da*db):NaN};
const ranks=a=>{const o=a.map((v,i)=>[v,i]).sort((p,q)=>p[0]-q[0]),r=Array(a.length);for(let i=0;i<o.length;){let j=i;while(j+1<o.length&&o[j+1][0]===o[i][0])j++;for(let k=i;k<=j;k++)r[o[k][1]]=(i+j)/2+1;i=j+1}return r};
const spearman=(x,y)=>{const[a,b]=pairs(x,y);return a.length<8?NaN:pearson(ranks(a),ranks(b))};
const shift=(w,L)=>w.map((_,i)=>i-L>=0?w[i-L]:NaN);
const lagCorr=(w,s)=>[0,1,2,3,4].map(L=>pearson(shift(w,L),s));
const index=(c,term)=>{let best={v:0,var:'temp',lag:0,r:0};for(const wv of['temp','rain'])lagCorr(c[wv],c.terms[term]).forEach((r,L)=>{if(Math.abs(r)>best.v)best={v:Math.abs(r),var:wv,lag:L,r}});return best};
const q=(s,p)=>{const i=(s.length-1)*p,lo=Math.floor(i);return s[lo]+(s[Math.ceil(i)]-s[lo])*(i-lo)};
const anova=g=>{const all=g.flat(),M=mean(all);let B=0,Wv=0;g.forEach(a=>{if(!a.length)return;const m=mean(a);B+=a.length*(m-M)**2;a.forEach(v=>Wv+=(v-m)**2)});const k=g.filter(a=>a.length).length,N=all.length;return{F:(B/(k-1))/(Wv/(N-k)),eta:B/(B+Wv)}};
const f2=v=>Number.isFinite(v)?(v>=0?'+':'−')+Math.abs(v).toFixed(2):'–';
const strength=v=>{const a=Math.abs(v);return!Number.isFinite(v)?'not enough data':a>=.7?'strong':a>=.4?'moderate':a>=.2?'weak':'little or none'};
const WV={temp:{name:'Temperature',unit:'°C',col:'var(--temp)'},rain:{name:'Rainfall',unit:'mm',col:'var(--rain)'}};
const nice=(lo,hi)=>{const s=Math.pow(10,Math.floor(Math.log10((hi-lo)||1)));const st=(hi-lo)/s>5?s*2:s;return[Math.floor(lo/st)*st,Math.ceil(hi/st)*st,st]};

/* ---- UI state ---- */
const st={city:'Delhi',term:'AC',wvar:'temp'};
const fillCities=()=>{$('city').innerHTML=Object.keys(DATA).map(c=>`<option ${c===st.city?'selected':''}>${esc(c)}</option>`).join('')};
const fillTerms=()=>{const t=Object.keys(DATA[st.city].terms);if(!t.includes(st.term))st.term=t[0];$('term').innerHTML=t.map(k=>`<option ${k===st.term?'selected':''}>${esc(k)}</option>`).join('')};

const S={};
function drawTS(){const s=$('ts'),c=DATA[st.city],y1=c.terms[st.term],y2=c[st.wvar],W=s.clientWidth,H=s.clientHeight;if(!W)return;
 const L=46,R=14,T=22,B=26,gap=34,h1=(H-T-B-gap)*.56,h2=H-T-B-gap-h1,n=c.dates.length,X=i=>L+(W-L-R)*i/(n-1);
 const fin=y2.filter(Number.isFinite),[lo,hi,stp]=nice(Math.min(...fin),Math.max(...fin));
 const Y1=v=>T+h1-h1*v/100,top2=T+h1+gap,Y2=v=>top2+h2-h2*(v-lo)/(hi-lo);
 const path=(a,Y)=>{let d='',pen=false;a.forEach((v,i)=>{if(Number.isFinite(v)){d+=(pen?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1);pen=true}else pen=false});return d};
 let g='';[0,50,100].forEach(v=>g+=`<line x1="${L}" x2="${W-R}" y1="${Y1(v)}" y2="${Y1(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y1(v)+4}" text-anchor="end">${v}</text>`);
 for(let v=lo;v<=hi+1e-9;v+=stp*(H<360?2:1))g+=`<line x1="${L}" x2="${W-R}" y1="${Y2(v)}" y2="${Y2(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y2(v)+4}" text-anchor="end">${+v.toFixed(1)}</text>`;
 c.dates.forEach((d,i)=>{if(d.slice(5,7)==='01'&&+d.slice(8)<=7)g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${H-B}" stroke="var(--line)" stroke-dasharray="2 4"/><text x="${X(i)}" y="${H-8}" text-anchor="middle">${W<520?"'"+d.slice(2,4):d.slice(0,4)}</text>`});
 g+=`<text x="${L}" y="${T-8}" style="fill:var(--ink);font-weight:700">Search interest: ${esc(st.term)} (0–100)</text><text x="${L}" y="${top2-8}" style="fill:var(--ink);font-weight:700">${WV[st.wvar].name} (${WV[st.wvar].unit})</text>`;
 g+=`<path d="${path(y1,Y1)}" fill="none" stroke="var(--search)" stroke-width="2" stroke-linejoin="round"/><path d="${path(y2,Y2)}" fill="none" stroke="${WV[st.wvar].col}" stroke-width="2" stroke-linejoin="round"/>`;
 g+=`<line id="hx" y1="${T}" y2="${H-B}" stroke="var(--ink)" stroke-width="1" style="display:none"/><rect id="hit" x="${L}" y="${T}" width="${W-L-R}" height="${H-T-B}" fill="transparent"/>`;
 s.innerHTML=g;Object.assign(S,{X,L,R,W,n});
 const hit=$('hit'),hx=$('hx'),tip=$('tip');
 const move=e=>{const b=s.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX)-b.left;const i=Math.max(0,Math.min(n-1,Math.round((x-L)/(W-L-R)*(n-1))));hx.setAttribute('x1',X(i));hx.setAttribute('x2',X(i));hx.style.display='';
  tip.textContent='';tip.innerHTML=`Week of ${esc(c.dates[i])}<br>${esc(st.term)}: ${esc(y1[i])}<br>${WV[st.wvar].name}: ${Number.isFinite(y2[i])?esc(y2[i])+' '+WV[st.wvar].unit:'no data'}`;tip.style.display='block';const tw=tip.offsetWidth;tip.style.left=Math.min(W-tw-4,Math.max(4,X(i)+12))+'px';tip.style.top=T+8+'px'};
 hit.addEventListener('mousemove',move);hit.addEventListener('touchmove',move,{passive:true});hit.addEventListener('mouseleave',()=>{hx.style.display='none';tip.style.display='none'})}

function drawScatter(){const s=$('sc'),c=DATA[st.city],[x,y]=pairs(c[st.wvar],c.terms[st.term]),W=s.clientWidth,H=s.clientHeight;if(!W||x.length<2)return;
 const L=40,R=10,T=10,B=34,[lo,hi]=nice(Math.min(...x),Math.max(...x)),X=v=>L+(W-L-R)*(v-lo)/(hi-lo),Y=v=>T+(H-T-B)*(1-v/100);
 const mx=mean(x),my=mean(y);let num=0,den=0;x.forEach((v,i)=>{num+=(v-mx)*(y[i]-my);den+=(v-mx)**2});const sl=den?num/den:0,ic=my-sl*mx;
 let g=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('');
 g+=`<text x="${L}" y="${H-18}">${+lo.toFixed(1)}</text><text x="${W-R}" y="${H-18}" text-anchor="end">${+hi.toFixed(1)}</text><text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle">${WV[st.wvar].name} (${WV[st.wvar].unit})</text>`;
 g+=x.map((v,i)=>`<circle cx="${X(v).toFixed(1)}" cy="${Y(y[i]).toFixed(1)}" r="4" fill="var(--search)" fill-opacity=".45" stroke="var(--panel)" stroke-width="1"><title>${esc(v)} ${WV[st.wvar].unit}, interest ${esc(y[i])}</title></circle>`).join('');
 const ya=Math.max(0,Math.min(100,sl*lo+ic)),yb=Math.max(0,Math.min(100,sl*hi+ic));g+=`<line x1="${X(lo)}" y1="${Y(ya)}" x2="${X(hi)}" y2="${Y(yb)}" stroke="var(--ink)" stroke-width="2"/>`;
 s.innerHTML=g;$('scnote').textContent=`Each dot is one week (${x.length} weeks). Trend line slope: ${sl>=0?'+':'−'}${Math.abs(sl).toFixed(2)} interest points per ${WV[st.wvar].unit}.`}

function drawBox(){const s=$('bx'),c=DATA[st.city],W=s.clientWidth,H=s.clientHeight;if(!W)return;
 const g=[[],[],[],[]];c.terms[st.term].forEach((v,i)=>{if(Number.isFinite(v))g[seasonOf(c.dates[i])].push(v)});
 const L=34,R=8,T=10,B=30,bw=(W-L-R)/4,Y=v=>T+(H-T-B)*(1-v/100);
 let o=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('');
 g.forEach((a,k)=>{const cx=L+bw*(k+.5);o+=`<text x="${cx}" y="${H-8}" text-anchor="middle">${W<360?SEASONS[k].slice(0,3):SEASONS[k]}</text>`;if(a.length<3)return;const sv=[...a].sort((p,q2)=>p-q2),q1=q(sv,.25),md=q(sv,.5),q3=q(sv,.75),w=Math.min(46,bw*.5);
  o+=`<line x1="${cx}" x2="${cx}" y1="${Y(sv[0])}" y2="${Y(sv[sv.length-1])}" stroke="var(--muted)"/><rect x="${cx-w/2}" y="${Y(q3)}" width="${w}" height="${Math.max(2,Y(q1)-Y(q3))}" rx="4" fill="color-mix(in oklab,var(--search) 28%,var(--panel))" stroke="var(--search)" stroke-width="1.5"><title>${SEASONS[k]}: median ${md}, middle half ${q1}–${q3}</title></rect><line x1="${cx-w/2}" x2="${cx+w/2}" y1="${Y(md)}" y2="${Y(md)}" stroke="var(--ink)" stroke-width="2.5"/>`});
 s.innerHTML=o;const a=anova(g);$('bxnote').textContent=`One-way ANOVA: F = ${a.F.toFixed(1)}, η² = ${a.eta.toFixed(2)}, so season explains about ${Math.round(a.eta*100)}% of the week-to-week variation.`}

function drawLags(){const c=DATA[st.city],r=lagCorr(c[st.wvar],c.terms[st.term]);
 $('lags').innerHTML=r.map((v,L)=>{const a=Number.isFinite(v)?Math.abs(v)*50:0;return`<div class="lagrow"><span>${L===0?'Same week':L+' wk earlier'}</span><span class="lagtrack"><span class="lagbar" style="left:${v>=0?50:50-a}%;width:${a}%;background:${WV[st.wvar].col}"></span></span><span class="num">${f2(v)}</span></div>`}).join('');
 let b=0;r.forEach((v,i)=>{if(Math.abs(v)>Math.abs(r[b]))b=i});$('lagnote').textContent=b===0?'Strongest in the same week: demand reacts at once.':`Strongest when weather is ${b} week${b>1?'s':''} earlier: demand reacts with a delay.`;return{b,v:r[b]}}

function drawRank(){const c=DATA[st.city],rows=Object.keys(c.terms).map(t=>({t,...index(c,t)})).sort((a,b)=>b.v-a.v);
 $('rank').innerHTML=`<p class="small"><b>${esc(st.city)}</b>${c.example?' · example data':''}</p>`+rows.map(r=>`<div class="rank"><span>${esc(r.t)}</span><span><span class="bar" style="display:block;width:${(r.v*100).toFixed(0)}%;${r.t===st.term?'':'opacity:.55'}"></span></span><span class="num"><b>${Math.round(r.v*100)}</b></span><span class="why">${r.v<.2?'No meaningful weather link':`${WV[r.var].name}, ${r.r>=0?'rises with it':'falls as it rises'}${r.lag?`, ${r.lag} wk lag`:''}`}</span></div>`).join('');
 const terms=Object.keys(c.terms),cities=Object.keys(DATA).filter(k=>terms.some(t=>DATA[k].terms[t]));
 $('heat').innerHTML=`<thead><tr><th>Term</th>${cities.map(k=>`<th title="${esc(k)}">${esc(k.startsWith('Your data')?'Yours':k.slice(0,3))}</th>`).join('')}</tr></thead><tbody>`+terms.map(t=>`<tr><td><b>${esc(t)}</b></td>${cities.map(k=>{if(!DATA[k].terms[t])return'<td class="c">–</td>';const v=Math.round(index(DATA[k],t).v*100);return`<td class="c" style="background:color-mix(in oklab,var(--rain) ${Math.round(v*.85)}%,var(--bg));color:${v>55?'#fff':'var(--ink)'}">${v}</td>`}).join('')}</tr>`).join('')+'</tbody>'}

function drawTable(){const c=DATA[st.city];$('dtable').innerHTML=`<thead><tr><th>Week</th><th>Season</th><th class="num">Temp °C</th><th class="num">Rain mm</th><th class="num">${esc(st.term)}</th></tr></thead><tbody>`+c.dates.map((d,i)=>`<tr><td>${esc(d)}</td><td>${SEASONS[seasonOf(d)]}</td><td class="num">${Number.isFinite(c.temp[i])?esc(c.temp[i]):'–'}</td><td class="num">${Number.isFinite(c.rain[i])?esc(c.rain[i]):'–'}</td><td class="num">${esc(c.terms[st.term][i])}</td></tr>`).join('')+'</tbody>'}

function update(){const c=DATA[st.city],r=pearson(c[st.wvar],c.terms[st.term]);
 $('notice').innerHTML=c.example?'<b>Example data:</b> synthetic, generated to show how the tool works. These are not real results. Load your own Google Trends and Open-Meteo files under <a href="#upload">Your data</a> to see real findings.':`<b>Your data:</b> ${esc(st.city)}, ${c.dates.length} weeks from your uploaded files.`;
 $('vr').textContent=f2(r);$('sr').textContent=`${strength(r)} ${Number.isFinite(r)?(r>=0?'positive':'negative'):''} link with ${WV[st.wvar].name.toLowerCase()}`;
 $('vs').textContent=f2(spearman(c[st.wvar],c.terms[st.term]));
 const lg=drawLags();$('vl').textContent=lg.b===0?'Same week':`${lg.b} wk`;$('sl').textContent=`r ${f2(lg.v)} at that lag`;
 const ix=index(c,st.term);$('vi').textContent=Math.round(ix.v*100);$('si').textContent=`Strongest with ${WV[ix.var].name.toLowerCase()}${ix.lag?`, ${ix.lag} wk lag`:', same week'}`;
 drawTS();drawScatter();drawBox();drawRank();drawTable()}

$('city').addEventListener('change',e=>{st.city=e.target.value;fillTerms();update()});
$('term').addEventListener('change',e=>{st.term=e.target.value;update()});
$('wvar').addEventListener('change',e=>{st.wvar=e.target.value;update()});
const roTS=new ResizeObserver(()=>drawTS());roTS.observe($('ts'));
const roSC=new ResizeObserver(()=>{drawScatter();drawBox()});roSC.observe($('sc'));roSC.observe($('bx'));

/* ---- CSV upload ---- */
const csvRows=t=>t.replace(/^﻿/,'').split(/\r?\n/).map(l=>{const o=[];let cur='',qd=false;for(const ch of l){if(ch==='"')qd=!qd;else if(ch===','&&!qd){o.push(cur);cur=''}else cur+=ch}o.push(cur);return o.map(s=>s.trim())});
const parseTrends=t=>{const rows=csvRows(t),h=rows.findIndex(r=>/^(week|day|month|time)$/i.test(r[0]));if(h<0)throw new Error('No "Week" header row found. Is this a Google Trends "Interest over time" file?');
 const names=rows[h].slice(1).map(s=>s.replace(/:\s*\(.*\)\s*$/,'').trim()).filter(Boolean),out={dates:[],terms:{}};names.forEach(n=>out.terms[n]=[]);
 rows.slice(h+1).forEach(r=>{if(!/^\d{4}-\d{2}(-\d{2})?$/.test(r[0]||''))return;out.dates.push(r[0].length===7?r[0]+'-01':r[0]);names.forEach((n,i)=>{const v=r[i+1];out.terms[n].push(v==='<1'?.5:parseFloat(v))})});
 if(!out.dates.length)throw new Error('The Trends file has no dated rows.');return out};
const parseMeteo=t=>{const rows=csvRows(t),h=rows.findIndex(r=>/^(time|date)$/i.test(r[0]));if(h<0)throw new Error('No "time" header row found. Is this an Open-Meteo daily CSV?');
 const hd=rows[h],ti=hd.findIndex(s=>/temperature.*max/i.test(s))>=0?hd.findIndex(s=>/temperature.*max/i.test(s)):hd.findIndex(s=>/temperature/i.test(s)),ri=hd.findIndex(s=>/precipitation|rain/i.test(s));
 if(ti<0&&ri<0)throw new Error('The weather file has no temperature or precipitation column.');
 const m=new Map();rows.slice(h+1).forEach(r=>{if(/^\d{4}-\d{2}-\d{2}/.test(r[0]||''))m.set(r[0].slice(0,10),[ti>=0?parseFloat(r[ti]):NaN,ri>=0?parseFloat(r[ri]):NaN])});return m};
const readFile=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('Could not read '+f.name));r.readAsText(f)});
$('go').addEventListener('click',async()=>{const msg=$('msg');msg.className='msg';msg.textContent='';
 try{const tf=[...$('fTrends').files],mf=$('fMeteo').files[0];if(!tf.length||!mf)throw new Error('Choose at least one Google Trends file and one Open-Meteo file.');
  const tr=(await Promise.all(tf.map(readFile))).map(parseTrends),base=tr[0],terms={};
  tr.forEach(p=>Object.entries(p.terms).forEach(([k,v])=>{const idx=new Map(p.dates.map((d,i)=>[d,v[i]]));terms[k]=base.dates.map(d=>idx.has(d)?idx.get(d):NaN)}));
  const met=parseMeteo(await readFile(mf)),temp=[],rain=[];
  base.dates.forEach((d,i)=>{const a=Date.parse(d+'T00:00Z'),b=i+1<base.dates.length?Date.parse(base.dates[i+1]+'T00:00Z'):a+7*864e5;let ts=0,tn=0,rs=0,rn=0;
   for(let t=a;t<b;t+=864e5){const v=met.get(new Date(t).toISOString().slice(0,10));if(!v)continue;if(Number.isFinite(v[0])){ts+=v[0];tn++}if(Number.isFinite(v[1])){rs+=v[1];rn++}}
   temp.push(tn?+(ts/tn).toFixed(1):NaN);rain.push(rn?+rs.toFixed(1):NaN)});
  const matched=temp.filter(Number.isFinite).length+rain.filter(Number.isFinite).length;if(!matched)throw new Error('The weather dates do not overlap the Trends weeks. Use the same date range for both.');
  const name='Your data: '+(($('cityName').value||'').trim().slice(0,40)||'upload');DATA[name]={dates:base.dates,temp,rain,terms,example:false};
  st.city=name;st.term=Object.keys(terms)[0];fillCities();fillTerms();update();
  msg.textContent=`Loaded ${Object.keys(terms).length} search term(s) over ${base.dates.length} weeks. Charts above now use your data.`;$('analysis').scrollIntoView({behavior:'smooth'})
 }catch(e){msg.className='msg err';msg.textContent=e.message}});
$('reset').addEventListener('click',()=>{DATA={...EXAMPLE};st.city='Delhi';st.term='AC';fillCities();fillTerms();update();$('msg').className='msg';$('msg').textContent='Showing example data again.'});

fillCities();fillTerms();update();
}
