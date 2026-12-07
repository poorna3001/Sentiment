// Downloads the full daily price history of JK Cement (NSE: JKCEMENT, falls back to BSE: 532644)
// from Yahoo Finance and writes it to public/prices.json.   Usage: npm run prices
import {writeFileSync} from 'node:fs'
const soft=process.argv.includes('--soft')   // --soft: keep the existing file if the download fails
async function get(sym){
  const r=await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}?range=max&interval=1d&events=history`,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw new Error(`${sym}: HTTP ${r.status}`)
  const res=(await r.json()).chart?.result?.[0];if(!res?.timestamp)throw new Error(`${sym}: no data`)
  const c=res.indicators.quote[0].close,out=[]
  res.timestamp.forEach((t,i)=>{if(c[i]!=null)out.push({d:new Date((t+19800)*1000).toISOString().slice(0,10),c:+c[i].toFixed(2)})})   // +5:30 = IST
  return out}
let ok=false
for(const s of ['JKCEMENT.NS','JKCEMENT.BO']){
  try{const rows=await get(s);writeFileSync('public/prices.json',JSON.stringify(rows));console.log(`Saved ${rows.length} daily closes for ${s}: ${rows[0].d} to ${rows.at(-1).d}`);ok=true;break}
  catch(e){console.warn('Price download failed -',e.message)}}
if(!ok){console.warn('Keeping the existing public/prices.json');if(!soft)process.exit(1)}
