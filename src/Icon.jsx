import {useState} from 'react'
import {domainFor,ini,hue} from './utils'
// Real favicon of the source's website; falls back to coloured initials if it can't load
export default function Icon({name,person}){const[bad,setBad]=useState(false);const d=person?null:domainFor(name)
  return<span className="ico">{d&&!bad?<img src={`https://www.google.com/s2/favicons?domain=${d}&sz=64`} alt={name} onError={()=>setBad(true)}/>:<b style={{background:hue(name)}}>{ini(name)}</b>}</span>}
