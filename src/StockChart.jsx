import {useEffect,useMemo,useState} from 'react'
import {Chart as Mixed} from 'react-chartjs-2'
import {COL} from './utils'
const GRID='rgba(255,255,255,.08)',EMPTY={from:'',to:'',pmin:'',pmax:'',gran:'auto',src:'',sent:''}
const addDays=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
const wk=d=>{const k=(new Date(d+'T00:00:00Z').getUTCDay()+6)%7;return addDays(d,-k)}   // Monday of that week
function pearson(p){const n=p.length,mx=p.reduce((a,b)=>a+b[0],0)/n,my=p.reduce((a,b)=>a+b[1],0)/n
  let sxy=0,sx=0,sy=0;for(const[x,y]of p){sxy+=(x-mx)*(y-my);sx+=(x-mx)**2;sy+=(y-my)**2}
  return sx&&sy?sxy/Math.sqrt(sx*sy):null}
export default function StockChart({rows,ent}){
  const[prices,setPrices]=useState(null),[f,setF]=useState(EMPTY),set=(k,v)=>setF(o=>({...o,[k]:v}))
  useEffect(()=>{fetch('/prices.json').then(r=>r.ok?r.json():[]).then(setPrices).catch(()=>setPrices([]))},[])
  const b=useMemo(()=>prices?.length?{min:prices[0].d,max:prices.at(-1).d,lo:Math.floor(Math.min(...prices.map(p=>p.c))),hi:Math.ceil(Math.max(...prices.map(p=>p.c)))}:null,[prices])
  const srcs=useMemo(()=>[...new Set(rows.map(r=>r.source_name))].sort(),[rows])
  const m=useMemo(()=>{
    if(!b)return null
    const from=f.from||b.min,to=f.to||b.max
    const pr=prices.filter(p=>p.d>=from&&p.d<=to&&(f.pmin===''||p.c>=+f.pmin)&&(f.pmax===''||p.c<=+f.pmax))
    if(!pr.length)return{none:true}
    const span=(new Date(pr.at(-1).d)-new Date(pr[0].d))/864e5,gran=f.gran==='auto'?(span>400?'month':span>120?'week':'day'):f.gran
    const key=d=>gran==='month'?d.slice(0,7):gran==='week'?wk(d):d,days=pr.map(p=>p.d)
    const pm=new Map(),sm=new Map()
    for(const p of pr){const k=key(p.d),o=pm.get(k)||{s:0,n:0};o.s+=p.c;o.n++;pm.set(k,o)}
    for(const r of rows){let d=r.published_date;if(!d||d<from||d>to||(f.src&&r.source_name!==f.src)||(f.sent&&r.sentiment!==f.sent))continue
      if(gran==='day'){d=days.find(x=>x>=d);if(!d)continue}   // weekend and holiday records count towards the next trading day
      const k=key(d);if(!pm.has(k))continue;const o=sm.get(k)||{s:0,n:0};o.s+=+r.sentiment_score||0;o.n++;sm.set(k,o)}
    const keys=[...pm.keys()],price=keys.map(k=>+(pm.get(k).s/pm.get(k).n).toFixed(2)),sent=keys.map(k=>sm.has(k)?+(sm.get(k).s/sm.get(k).n).toFixed(3):null)
    const pairs=keys.map((_,i)=>[price[i],sent[i]]).filter(p=>p[1]!==null)
    return{keys,price,sent,cnt:keys.map(k=>sm.get(k)?.n||0),gran,first:pr[0].d,last:pr.at(-1).d,n:pairs.length,r:pairs.length>2?pearson(pairs):null,recs:[...sm.values()].reduce((a,o)=>a+o.n,0)}
  },[prices,b,rows,f])
  if(prices===null)return<div className="empty">Loading prices…</div>
  if(!b)return<div className="empty">No price data found. Run <code>npm run prices</code> to download it.</div>
  const dirty=JSON.stringify(f)!==JSON.stringify(EMPTY),unit={day:'days',week:'weeks',month:'months'}
  const filters=<div className="stf">
    <label>From<input type="date" value={f.from} min={b.min} max={b.max} onChange={e=>set('from',e.target.value)}/></label>
    <label>To<input type="date" value={f.to} min={b.min} max={b.max} onChange={e=>set('to',e.target.value)}/></label>
    <div className="qr">{[['30D',30],['90D',90],['1Y',365],['All',0]].map(([l,n])=><button key={l} onClick={()=>setF(o=>({...o,from:n?addDays(b.max,-n):'',to:''}))}>{l}</button>)}</div>
    <label>Price min (₹)<input type="number" placeholder={b.lo} value={f.pmin} onChange={e=>set('pmin',e.target.value)}/></label>
    <label>Price max (₹)<input type="number" placeholder={b.hi} value={f.pmax} onChange={e=>set('pmax',e.target.value)}/></label>
    <label>Time<select value={f.gran} onChange={e=>set('gran',e.target.value)}><option value="auto">Auto</option><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label>
    <label>Source<select value={f.src} onChange={e=>set('src',e.target.value)}><option value="">All sources</option>{srcs.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Sentiment<select value={f.sent} onChange={e=>set('sent',e.target.value)}><option value="">All</option><option value="positive">Positive</option><option value="negative">Negative</option><option value="neutral">Neutral</option></select></label>
    {dirty&&<button className="rst" onClick={()=>setF(EMPTY)}>Reset</button>}</div>
  if(m.none)return<div>{filters}<div className="empty">No trading days match these price and date filters.</div></div>
  const data={labels:m.keys,datasets:[
    {type:'bar',label:'Avg sentiment score',data:m.sent,backgroundColor:m.sent.map(v=>(v>=0?COL.positive:COL.negative)+'bb'),borderRadius:4,yAxisID:'y',order:2},
    {type:'line',label:'JK Cement close (₹)',data:m.price,borderColor:'#ffd479',backgroundColor:'#ffd47922',tension:.3,pointRadius:m.keys.length<40?3:0,borderWidth:2.5,yAxisID:'y1',order:1}]}
  const opt={maintainAspectRatio:false,interaction:{mode:'index',intersect:false},animation:{duration:1400,easing:'easeOutQuart'},
    scales:{x:{grid:{display:false},ticks:{maxTicksLimit:12}},y:{min:-1,max:1,grid:{color:GRID},title:{display:true,text:'Sentiment score'}},
      y1:{position:'right',grid:{drawOnChartArea:false},title:{display:true,text:'Price (₹)'},ticks:{callback:v=>'₹'+v.toLocaleString('en-IN')}}},
    plugins:{legend:{position:'bottom',labels:{usePointStyle:true}},tooltip:{backgroundColor:'rgba(15,20,30,.92)',borderColor:'rgba(255,255,255,.15)',borderWidth:1,padding:10,callbacks:{afterBody:it=>`Records: ${m.cnt[it[0].dataIndex]}`}}}}
  return<div>{filters}
    <div className="chips"><span>{m.gran[0].toUpperCase()+m.gran.slice(1)} · {m.first} to {m.last}</span><span>{m.recs.toLocaleString()} records</span><span>Correlation (price vs score): <b>{m.r==null?'n/a':m.r.toFixed(2)}</b> over {m.n} {unit[m.gran]} with records</span>{ent&&<span>Sentiment filtered to {ent}</span>}</div>
    <div style={{height:340}}><Mixed type="bar" data={data} options={opt}/></div>
   </div>}
