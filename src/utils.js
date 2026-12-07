import Papa from 'papaparse'
export const SENT=['positive','negative','neutral']
export const COL={positive:'#16f08b',negative:'#ff5a7a',neutral:'#6ea8ff'}
export const SKIP=new Set(['jk','cement','cements','amp','nbsp'])
export async function loadData(){
  const t=(await (await fetch('/data.csv')).text()).replace(/^\uFEFF/,'')
  return Papa.parse(t,{header:true,skipEmptyLines:true,dynamicTyping:false}).data
}
// -> [[label, positive, negative, neutral, total]] sorted by total desc
export function groupSent(rows,keyFn){
  const m=new Map()
  for(const r of rows){const k=keyFn(r);if(!k)continue
    const o=m.get(k)||{positive:0,negative:0,neutral:0};o[r.sentiment]++;m.set(k,o)}
  return [...m].map(([k,o])=>[k,o.positive,o.negative,o.neutral,o.positive+o.negative+o.neutral]).sort((a,b)=>b[4]-a[4])
}
export function words(rows,s){
  const c=new Map()
  for(const r of rows){const v=r[s+'_words'];if(!v)continue
    for(let w of v.split(',')){w=w.trim();if(!w||(s==='neutral'&&SKIP.has(w)))continue;c.set(w,(c.get(w)||0)+1)}}
  return [...c].sort((a,b)=>b[1]-a[1]).slice(0,60)
}

// ---- source / author icons (real site favicons, fallback to initials) ----
const DOM={youtube:'youtube.com',economictimes:'economictimes.indiatimes.com',ndtvprofit:'ndtvprofit.com',moneycontrol:'moneycontrol.com',businessstandard:'business-standard.com',cnbctv18:'cnbctv18.com',financialexpress:'financialexpress.com',businesstoday:'businesstoday.in',timesofindia:'timesofindia.indiatimes.com',hindubusinessline:'thehindubusinessline.com',businessline:'thehindubusinessline.com',stocktwits:'stocktwits.com',zeebusiness:'zeebiz.com',goodreturns:'goodreturns.in',valuepickr:'valuepickr.com',news18:'news18.com',scanx:'scanx.trade',bestmedia:'bestmediainfo.com',indiainfoline:'indiainfoline.com',fortuneindia:'fortuneindia.com',globalcement:'globalcement.com',exchange4media:'exchange4media.com',investywise:'investywise.com',asiannewsinternational:'aninews.in',afaqs:'afaqs.com',indiablooms:'indiablooms.com',webindia123:'webindia123.com',outlookbusiness:'outlookbusiness.com',jkcement:'jkcement.com',livemint:'livemint.com',mint:'livemint.com',msn:'msn.com',twitter:'x.com',instagram:'instagram.com',reddit:'reddit.com',facebook:'facebook.com',linkedin:'linkedin.com'}
export function domainFor(name){
  const n=name.toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]/g,'')
  if(DOM[n])return DOM[n]
  if(n.startsWith('et'))return DOM.economictimes
  const k=Object.keys(DOM).find(k=>n.includes(k));return k?DOM[k]:null
}
export const ini=n=>n.replace(/[^A-Za-z0-9 ]/g,'').split(' ').filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?'
export const hue=n=>{let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return `hsl(${h} 55% 45%)`}
