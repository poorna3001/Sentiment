import {useMemo,useState} from 'react'
import {COL} from './utils'
import Icon from './Icon'
const PER=25,cap=s=>s[0].toUpperCase()+s.slice(1)
const safe=u=>/^https?:\/\//i.test(u||'')
const COLS=[['source','Source'],['type','Type'],['author','Author'],['title','Title'],['sent','Sentiment'],['score','Score'],['date','Date']]
export default function SourcesPage({all}){
  const[q,setQ]=useState(''),[src,setSrc]=useState(''),[sent,setSent]=useState(''),[typ,setTyp]=useState(''),[sort,setSort]=useState({k:'date',d:-1}),[pg,setPg]=useState(0)
  const data=useMemo(()=>all.map(r=>({id:r.id,source:r.source_name,type:r.source_type,entity:r.entity,author:r.author_display,person:r.has_person_author==='True',title:r.title||'(no title)',sent:r.sentiment,score:+r.sentiment_score||0,date:r.published_date||'',url:r.final_url||r.url||r.article_url})),[all])
  const srcs=useMemo(()=>[...new Set(data.map(r=>r.source))].sort(),[data])
  const rows=useMemo(()=>{const k=q.trim().toLowerCase()
    return data.filter(r=>(!src||r.source===src)&&(!sent||r.sent===sent)&&(!typ||r.type===typ)&&(!k||`${r.source} ${r.author} ${r.title} ${r.entity}`.toLowerCase().includes(k)))
      .sort((a,b)=>(a[sort.k]>b[sort.k]?1:a[sort.k]<b[sort.k]?-1:0)*sort.d)},[data,q,src,sent,typ,sort])
  const pages=Math.max(1,Math.ceil(rows.length/PER)),cur=Math.min(pg,pages-1),view=rows.slice(cur*PER,cur*PER+PER)
  const f=fn=>e=>{fn(e.target.value);setPg(0)}
  return<div className="wrap sp">
    <header className="glass top"><img src="/logo.png" alt="Logo"/><div className="t"><h1>All sources</h1><p>{rows.length.toLocaleString()} of {data.length.toLocaleString()} records · open any row to read the original</p></div>
      <a className="go back" href="#/">← Back to dashboard</a></header>
    <div className="glass card"><div className="flt">
      <input className="search" placeholder="Search source, author or title" value={q} onChange={f(setQ)}/>
      <select value={src} onChange={f(setSrc)}><option value="">All sources</option>{srcs.map(s=><option key={s}>{s}</option>)}</select>
      <select value={sent} onChange={f(setSent)}><option value="">All sentiments</option>{['positive','negative','neutral'].map(s=><option key={s} value={s}>{cap(s)}</option>)}</select>
      <select value={typ} onChange={f(setTyp)}><option value="">News and social</option><option value="news">News</option><option value="social">Social</option></select></div>
      <div className="tw"><table><thead><tr>{COLS.map(([k,l])=><th key={k}><button onClick={()=>setSort(s=>({k,d:s.k===k?-s.d:1}))}>{l}{sort.k===k?(sort.d>0?' ▲':' ▼'):''}</button></th>)}<th>Link</th></tr></thead>
        <tbody>{view.map(r=><tr key={r.id}>
          <td><span className="sc"><Icon name={r.source}/>{r.source}</span></td><td>{r.type}</td>
          <td><span className="sc"><Icon name={r.author} person={r.person}/>{r.author}</span></td>
          <td className="tt" title={r.title}>{r.title}</td>
          <td><span className="badge" style={{color:COL[r.sent],background:COL[r.sent]+'22'}}>{cap(r.sent)}</span></td>
          <td style={{color:r.score>=0?COL.positive:COL.negative,fontWeight:700}}>{(r.score>=0?'+':'')+r.score.toFixed(3)}</td><td>{r.date}</td>
          <td>{safe(r.url)?<a className="go open" href={r.url} target="_blank" rel="noopener noreferrer">Open ↗</a>:<span className="mu">No link</span>}</td></tr>)}</tbody></table></div>
      {!rows.length&&<div className="empty">No records match these filters.</div>}
      <div className="pager"><button disabled={cur===0} onClick={()=>setPg(cur-1)}>Previous</button><span>Page {cur+1} of {pages}</span><button disabled={cur>=pages-1} onClick={()=>setPg(cur+1)}>Next</button></div></div><footer className="foot">AJAlabs.ai © 2026</footer></div>}
