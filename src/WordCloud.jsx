import {useEffect,useMemo,useState} from 'react'
import cloud from 'd3-cloud'
import {SENT,COL,SKIP} from './utils'
import {STOP} from './stopwords'
const cap=s=>s[0].toUpperCase()+s.slice(1)
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const SHARE={positive:.38,negative:.28,neutral:.34}   // share of the words taken from each sentiment, so the mix stays balanced
export default function WordCloud({rows,total=150}){
  const[on,setOn]=useState({positive:true,negative:true,neutral:true}),[laid,setLaid]=useState([])
  const H=total>200?780:total>130?620:440,big=total>150?30:36,min=total>150?11:total>100?12:14
  const items=useMemo(()=>{
    const best=new Map()
    for(const s of SENT){if(!on[s])continue
      const c=new Map()
      for(const r of rows){const v=r[s+'_words'];if(!v)continue
        for(let w of v.split(',')){w=w.trim().toLowerCase();if(w.length<3||/\d/.test(w)||STOP.has(w)||SKIP.has(w))continue;c.set(w,(c.get(w)||0)+1)}}
      const top=[...c].sort((a,b)=>b[1]-a[1]).slice(0,Math.round(total*SHARE[s]));if(!top.length)continue
      for(const[w,n]of top){const cur=best.get(w);if(!cur||n>cur.n)best.set(w,{text:w,dom:s,n,size:min+big*Math.sqrt(n/top[0][1])})}}
    const r=rng(11),a=[...best.values()]
    for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}   // jumble
    return a
  },[rows,on,total])
  useEffect(()=>{let alive=true;const r=rng(7),ang=[0,0,-90,90,-28,28]   // flat, vertical and tilted words give the zig-zag look
    ;(document.fonts?.ready||Promise.resolve()).then(()=>{if(!alive)return
      cloud().size([960,H]).words(items.map(d=>({...d}))).padding(3).rotate(()=>ang[Math.floor(r()*ang.length)]).font('Plus Jakarta Sans').fontWeight(700).fontSize(d=>d.size).random(r).spiral('rectangular').on('end',w=>alive&&setLaid(w)).start()})
    return()=>{alive=false}},[items,H])
  return<div>
    <div className="wl"><div className="seg">{SENT.map(s=><button key={s} className={on[s]?'on':''} style={{'--g':COL[s]}} onClick={()=>setOn({...on,[s]:!on[s]})}>{cap(s)}</button>)}</div><span className="mu">{laid.length} words shown</span></div>
    {laid.length?<svg viewBox={`0 0 960 ${H}`} className="wsvg" role="img" aria-label="Word cloud of positive, negative and neutral words"><g transform={`translate(480,${H/2})`}>{laid.map((d,i)=><g key={d.text} transform={`translate(${d.x},${d.y}) rotate(${d.rotate})`}><text className="cw" textAnchor="middle" style={{fontSize:d.size,fill:COL[d.dom],color:COL[d.dom],animationDelay:i*10+'ms'}}><title>{`${d.text}: ${d.n} mentions (${d.dom})`}</title>{d.text}</text></g>)}</g></svg>:<div className="empty">No words for this selection.</div>}
  </div>}
