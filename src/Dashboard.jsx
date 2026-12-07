import {useEffect,useMemo,useState} from 'react'
import {Chart as CJ,CategoryScale,LinearScale,BarElement,ArcElement,LineElement,PointElement,Tooltip,Legend,Filler} from 'chart.js'
import {Bar,Doughnut,Line} from 'react-chartjs-2'
import {groupSent,SENT,COL} from './utils'
import Icon from './Icon'
import WordCloud from './WordCloud'
import StockChart from './StockChart'
CJ.register(CategoryScale,LinearScale,BarElement,ArcElement,LineElement,PointElement,Tooltip,Legend,Filler)
CJ.defaults.color='#b9c5d4';CJ.defaults.font.family='Plus Jakarta Sans';CJ.defaults.borderColor='rgba(255,255,255,.08)'
const GRID='rgba(255,255,255,.08)',tip={backgroundColor:'rgba(15,20,30,.92)',borderColor:'rgba(255,255,255,.15)',borderWidth:1,padding:10}
const cap=s=>s[0].toUpperCase()+s.slice(1)
const isC=r=>r.record_type==='comment'||r.record_type==='reply'
const NAV=[['stock','Stock','<path d="M3 17l5-6 4 4 8-9"/><path d="M15 6h5v5"/>'],['overview','Overview','<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'],['sources','Sources','<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],['authors','Authors','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 3-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 010 6.4M18 14.3c2 .7 3.5 2.5 3.5 5.7"/>'],['trends','Trends','<path d="M3 12h4l3-8 4 16 3-8h4"/>'],['words','Words','<path d="M4 5h16v11H9l-5 4z"/>'],['comments','Comments','<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>']]

function useCount(v){const[n,setN]=useState(0)
  useEffect(()=>{let f,t0=performance.now();const st=t=>{const p=Math.min((t-t0)/1200,1);setN(Math.round(v*(1-(1-p)**3)));if(p<1)f=requestAnimationFrame(st)};f=requestAnimationFrame(st);return()=>cancelAnimationFrame(f)},[v]);return n}
const KPI=({label,value,sub,color,i})=>{const n=useCount(value);return<div className="glass kpi" style={{'--g':color,animationDelay:i*.07+'s'}}><div className="k">{label}</div><div className="n">{n.toLocaleString()}</div><div className="s">{sub}</div></div>}
const Card=({id,title,sub,children,right,cls='',d=0})=><section id={id} className={'glass card '+cls} style={{animationDelay:.3+d*.07+'s'}}><div className="ch"><div><h2>{title}</h2><div className="sub">{sub}</div></div>{right}</div>{children}</section>

function RankList({rows,names,max}){const m=Math.max(...rows.map(r=>r[4]),1)
  return<div className="rl" style={{maxHeight:max}}>{rows.map((r,i)=><div className="row" key={r[0]} title={`${r[0]}\nPositive ${r[1]} · Negative ${r[2]} · Neutral ${r[3]}`}>
    <Icon name={r[0]} person={r.person}/>{names&&<span className="nm">{r[0]}</span>}
    <div className="track"><div className="bar" style={{width:r[4]/m*100+'%',animationDelay:i*35+'ms'}}>{SENT.map((s,j)=><i key={s} style={{flex:r[j+1],background:COL[s]}}/>)}</div></div>
    <span className="cnt"><em style={{color:COL.positive}}>{r[1]}</em><em style={{color:COL.negative}}>{r[2]}</em><em style={{color:COL.neutral}}>{r[3]}</em></span></div>)}</div>}

function Stacked({rows,horizontal=true,pct=false,max}){
  const data={labels:rows.map(r=>String(r[0]).length>30?String(r[0]).slice(0,29)+'…':r[0]),datasets:SENT.map((s,i)=>({label:cap(s),data:rows.map(r=>pct?r[i+1]/r[4]*100:r[i+1]),backgroundColor:COL[s],borderRadius:5,borderSkipped:false}))}
  const opt={indexAxis:horizontal?'y':'x',maintainAspectRatio:false,animation:{duration:1400,easing:'easeOutQuart',delay:c=>c.dataIndex*30},scales:{x:{stacked:true,grid:{display:horizontal,color:GRID},ticks:{autoSkip:false}},y:{stacked:true,grid:{display:!horizontal,color:GRID},ticks:{autoSkip:false}}},plugins:{legend:{display:!horizontal,position:'bottom',labels:{usePointStyle:true}},tooltip:{...tip,mode:'index',intersect:false}}}
  const box=<div style={{height:horizontal?Math.max(200,rows.length*30+40):280}}><Bar data={data} options={opt}/></div>
  return max?<div className="rl" style={{maxHeight:max}}>{box}</div>:box}

const hl=r=>{const L=k=>new Set((r[k]||'').split(',').map(w=>w.trim().toLowerCase()).filter(Boolean)),P=L('positive_words'),N=L('negative_words')
  return(r.text||'').slice(0,360).split(/([\p{L}][\p{L}']*)/u).map((p,i)=>{const l=p.toLowerCase();return P.has(l)?<mark key={i} style={{color:COL.positive}}>{p}</mark>:N.has(l)?<mark key={i} style={{color:COL.negative}}>{p}</mark>:p})}
function CommentList({rows}){
  if(!rows.length)return<div className="empty">No comments in the current view. Rows with record_type comment or reply in the CSV appear here automatically.</div>
  return<div className="rl cml">{[...rows].sort((a,b)=>(b.published_date||'')>(a.published_date||'')?1:-1).slice(0,60).map(r=><div className="cm" key={r.id}><Icon name={r.source_name}/><div><div className="cmh"><b>{r.author_display}</b><span className="badge" style={{color:COL[r.sentiment],background:COL[r.sentiment]+'22'}}>{cap(r.sentiment)}</span><span className="mu">{r.source_name} · {r.published_date}</span>{/^https?:\/\//.test(r.final_url||'')&&<a className="go open" href={r.final_url} target="_blank" rel="noopener noreferrer">Open ↗</a>}</div><p>{hl(r)}</p></div></div>)}</div>}

export default function Dashboard({all}){
  const[ent,setEnt]=useState(''),[typ,setTyp]=useState(''),[q,setQ]=useState(''),[people,setPeople]=useState(false),[names,setNames]=useState(false),[topN,setTopN]=useState(15),[scope,setScope]=useState('all'),[wn,setWn]=useState(150)
  const rows=useMemo(()=>{const k=q.trim().toLowerCase();return all.filter(r=>(!ent||r.entity===ent)&&(!typ||r.source_type===typ)&&(!k||`${r.title} ${r.source_name} ${r.author_display} ${r.text}`.toLowerCase().includes(k)))},[all,ent,typ,q])
  const A=useMemo(()=>{
    const tot={positive:0,negative:0,neutral:0};rows.forEach(r=>tot[r.sentiment]++)
    const persons=new Set(rows.filter(r=>r.has_person_author==='True').map(r=>r.author_display))
    const byAuth=groupSent(rows,r=>r.author_display).map(a=>Object.assign(a,{person:persons.has(a[0])})).filter(a=>!people||a.person)
    const bins=Array(10).fill(0);rows.forEach(r=>{const s=+r.sentiment_score;bins[Math.min(9,Math.max(0,Math.floor((s+1)/.2)))]++})
    return{tot,bySrc:groupSent(rows,r=>r.source_name),byAuth,bins,avg:rows.length?rows.reduce((a,r)=>a+(+r.sentiment_score||0),0)/rows.length:0,trend:groupSent(rows,r=>r.published_year_month).sort((a,b)=>a[0]<b[0]?-1:1),byEnt:groupSent(rows,r=>r.entity),byKw:groupSent(rows,r=>r.matched_keyword),byType:groupSent(rows,r=>r.source_type),byYear:groupSent(rows,r=>r.published_year).sort((a,b)=>a[0]-b[0])}
  },[rows,people])
  const comments=useMemo(()=>rows.filter(isC),[rows])
  const cloudRows=useMemo(()=>scope==='comments'?comments:scope==='content'?rows.filter(r=>!isC(r)):rows,[rows,comments,scope])
  const T=rows.length,p=k=>T?(A.tot[k]/T*100).toFixed(1)+'% of records':'–',pos=T?Math.round(A.tot.positive/T*100):0
  const ents=[...new Set(all.map(r=>r.entity))].sort()
  const kp=[['Total records',T,'#f2f6fb','in current view'],['Positive',A.tot.positive,COL.positive,p('positive')],['Negative',A.tot.negative,COL.negative,p('negative')],['Neutral',A.tot.neutral,COL.neutral,p('neutral')],['Sources',A.bySrc.length,'#ffd479','publishers and platforms'],['Authors',new Set(rows.map(r=>r.author_display)).size,'#c3a2ff','distinct authors']]
  return<>
    <nav className="side glass">{NAV.map(n=><button key={n[0]} title={n[1]} aria-label={n[1]} onClick={()=>document.getElementById(n[0])?.scrollIntoView({behavior:'smooth'})}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{__html:n[2]}}/></button>)}</nav>
    <div className="wrap">
      <header className="glass top"><img src="/logo.png" alt="Logo"/><div className="t"><h1>Welcome</h1><p>JK Cement sentiment · average score {T?(A.avg>=0?'+':'')+A.avg.toFixed(3):'–'}</p></div>
        <input className="search" placeholder="Search source, author or keyword" value={q} onChange={e=>setQ(e.target.value)}/>
        <div className="seg">{[['','All'],['news','News'],['social','Social']].map(([v,l])=><button key={v} className={typ===v?'on':''} onClick={()=>setTyp(v)}>{l}</button>)}<a className="go" href="#/sources">Sources ↗</a></div></header>
      <div className="pills">{['',...ents].map(e=><button key={e} className={ent===e?'on':''} onClick={()=>setEnt(e)}>{e||'All entities'}</button>)}</div>
      <div className="kpis">{kp.map((k,i)=><KPI key={k[0]} label={k[0]} value={k[1]} sub={k[3]} color={k[2]} i={i}/>)}</div>
      <Card id="stock" title="Stock price vs sentiment score" sub="" d={0}><StockChart rows={rows} ent={ent}/></Card>
      <div className="grid g48">
        <Card id="overview" title="Overall sentiment" sub="Share of records" d={0}><div className="dn"><Doughnut data={{labels:SENT.map(cap),datasets:[{data:SENT.map(s=>A.tot[s]),backgroundColor:SENT.map(s=>COL[s]),borderColor:'rgba(20,26,38,.9)',borderWidth:4,hoverOffset:10}]}} options={{maintainAspectRatio:false,cutout:'72%',animation:{duration:1600},plugins:{legend:{position:'bottom',labels:{usePointStyle:true,padding:16}},tooltip:tip}}}/><div className="mid"><b>{pos}%</b><span>positive</span></div></div></Card>
        <Card id="sources" title="Sentiment by source" sub="Hover a logo for the source name. Numbers: positive, negative, neutral." d={1} right={<label className="chk"><input type="checkbox" checked={names} onChange={e=>setNames(e.target.checked)}/> Show names</label>}><RankList rows={A.bySrc} names={names} max={340}/></Card></div>
      <div className="grid g57">
        <Card id="authors" title="Sentiment by author" sub="Posts per author, split by sentiment" d={2} right={<div className="ctl"><label className="chk"><input type="checkbox" checked={people} onChange={e=>setPeople(e.target.checked)}/> People only</label><select value={topN} onChange={e=>setTopN(+e.target.value)}>{[10,15,25,40].map(n=><option key={n} value={n}>Top {n}</option>)}</select></div>}><RankList rows={A.byAuth.slice(0,topN)} names max={420}/></Card>
        <Card id="trends" title="Sentiment over time" sub="Records per month" d={3}><div style={{height:380}}><Line data={{labels:A.trend.map(r=>r[0]),datasets:SENT.map((s,i)=>({label:cap(s),data:A.trend.map(r=>r[i+1]),borderColor:COL[s],backgroundColor:COL[s]+'22',fill:true,tension:.35,pointRadius:0,borderWidth:2}))}} options={{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},animation:{duration:1600},scales:{x:{grid:{display:false},ticks:{maxTicksLimit:9}},y:{grid:{color:GRID}}},plugins:{legend:{position:'bottom',labels:{usePointStyle:true}},tooltip:tip}}}/></div></Card></div>
      <div className="grid g3">
        <Card title="By entity" sub="Parent and subsidiaries" d={4}><Stacked rows={A.byEnt} horizontal={false}/></Card>
        <Card title="By keyword" sub="Matched search keyword" d={5}><Stacked rows={A.byKw} max={300}/></Card>
        <Card title="By source type" sub="Share within each type (%)" d={6}><Stacked rows={A.byType} horizontal={false} pct/></Card></div>
      <div className="grid g2">
        <Card title="Sentiment by year" sub="Records published each year" d={7}><Stacked rows={A.byYear} horizontal={false}/></Card>
        <Card title="Score distribution" sub="Records by sentiment score, −1 to +1" d={8}><div style={{height:280}}><Bar data={{labels:['-1.0','-0.8','-0.6','-0.4','-0.2','0','0.2','0.4','0.6','0.8'].map(l=>l+' to '+(+l+.2).toFixed(1)),datasets:[{data:A.bins,backgroundColor:A.bins.map((_,i)=>i<5?COL.negative:COL.positive),borderRadius:6}]}} options={{maintainAspectRatio:false,animation:{duration:1200},scales:{x:{grid:{display:false},ticks:{maxRotation:60}},y:{grid:{color:GRID}}},plugins:{legend:{display:false},tooltip:tip}}}/></div></Card></div>
      <Card id="words" title="Word cloud" sub="" d={9} right={<div className="ctl"><select value={scope} onChange={e=>setScope(e.target.value)} aria-label="Records included"><option value="all">All records</option><option value="content">Articles and posts</option><option value="comments">Comments only</option></select><select value={wn} onChange={e=>setWn(+e.target.value)} aria-label="Number of words">{[60,100,150,250,350].map(n=><option key={n} value={n}>{n} words</option>)}</select></div>}><WordCloud rows={cloudRows} total={wn}/></Card>
      <div className="grid g2">
        <Card id="comments" title="Comment words" sub={`${comments.length} comments and replies in the current view · words from comments only`} d={10}>{comments.length?<><WordCloud rows={comments} total={80}/><div className="subh">Comments by source</div><RankList rows={groupSent(comments,r=>r.source_name)} names max={200}/></>:<div className="empty">No comments in the current view.</div>}</Card>
        <Card title="Latest comments" sub="Positive and negative words are highlighted" d={11}><CommentList rows={comments}/></Card></div>
      <footer className="foot">AJAlabs.ai © 2026</footer>
    </div></>
}
