import {useEffect,useState} from 'react'
import {loadData} from './utils'
import Dashboard from './Dashboard'
import SourcesPage from './SourcesPage'
import './styles.css'
export default function App(){
  const[all,setAll]=useState(null),[route,setRoute]=useState(location.hash)
  useEffect(()=>{loadData().then(setAll);const f=()=>{setRoute(location.hash);scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  if(!all)return<div className="load">Loading data…</div>
  return route.startsWith('#/sources')?<SourcesPage all={all}/>:<Dashboard all={all}/>
}
