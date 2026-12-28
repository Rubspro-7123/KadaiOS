"use client";
import {useEffect,useState} from "react";

export const branches=[
  {area:"Alwarpet",sales:[42000,46500,43800,51000,55200,63100,60200]},
  {area:"Anna Nagar",sales:[38000,40200,41000,45200,49700,57000,53900]},
  {area:"Besant Nagar",sales:[35000,37000,40100,42300,50200,61200,58000]},
  {area:"Nungambakkam",sales:[46000,48000,49200,52000,57000,65000,62000]},
  {area:"RA Puram",sales:[31000,33500,36000,39400,43500,51000,48500]}
];
type Session={role:"owner"|"manager";branch:number;name:string};
const money=(n:number)=>"₹"+n.toLocaleString("en-IN");
export function CrownWorkspace({children}:{children:React.ReactNode}) {
  const [session,setSession]=useState<Session|null>(null);
  const [ready,setReady]=useState(false);
  const [role,setRole]=useState<"owner"|"manager">("owner");
  const [branch]=useState(0);
  const [name,setName]=useState("");
  useEffect(()=>{const raw=sessionStorage.getItem("crown-demo");if(raw) setSession(JSON.parse(raw));setReady(true);},[]);
  if(!ready) return null;
  if(!session) return <div className="login-screen"><div className="login-card">
    <div className="sidebrand"><span className="brandmark">C</span><b>Crown Cafe</b></div>
    <div className="eyebrow">KADAIOS · DEMO WORKSPACE</div><h1>Welcome back</h1>
    <p>Choose your workspace to explore cafe operations.</p>
    <form onSubmit={e=>{e.preventDefault();const s={role,branch,name:name.trim()||(role==="owner"?"Cafe Owner":"Regional Manager")};sessionStorage.setItem("crown-demo",JSON.stringify(s));setSession(s);}}>
      <div className="role-picker"><button type="button" className={role==="owner"?"selected":""} onClick={()=>setRole("owner")}>Owner</button><button type="button" className={role==="manager"?"selected":""} onClick={()=>setRole("manager")}>Regional manager</button></div>
      <label>Display name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label>
      {role==="manager" && <p className="pill">Assigned cafe · Crown Cafe {branches[branch].area}</p>}
      <button className="enter">Enter demo workspace →</button>
    </form><p>Synthetic practice data · Demo role selection</p>
  </div></div>;
  return <div><div className="sessionbar"><span>Crown Cafe · {session.name} · {session.role==="owner"?"Owner":branches[session.branch].area}</span><button onClick={()=>{sessionStorage.removeItem("crown-demo");setSession(null);}}>Switch account</button></div>
    {children}
  </div>;
}
export function CrownDashboard() {
  const [session,setSession]=useState<Session|null>(null);
  const [period,setPeriod]=useState("week");
  const [month,setMonth]=useState("2026-12");
  const [performance,setPerformance]=useState("week");
  useEffect(()=>{const raw=sessionStorage.getItem("crown-demo");if(raw)setSession(JSON.parse(raw));},[]);
  if(!session)return null;
  const visible=session.role==="owner"?branches:[branches[session.branch]];
  const monthIndex=Number(month.slice(5,7))-1;
  const monthFactor=(index:number)=>3.65+((index*7+3)%12)*0.095;
  const yearScale=Math.pow(1.07,Number(month.slice(0,4))-2026);
  const factor=(p:string)=>yearScale*(p==="year"?Array.from({length:monthIndex+1},(_,i)=>monthFactor(i)).reduce((a,b)=>a+b,0):p==="month"?monthFactor(monthIndex):1);
  const branchTotal=(b:typeof branches[number],p:string)=>{
    const index=branches.findIndex(x=>x.area===b.area);
    const base=b.sales.reduce((a,c)=>a+c,0);
    const variation=(m:number)=>1+Math.sin((m+1)*(index+2)*0.8)*0.22;
    const multiplier=p==="year"?Array.from({length:monthIndex+1},(_,m)=>monthFactor(m)*variation(m)).reduce((a,c)=>a+c,0):
      p==="month"?monthFactor(monthIndex)*variation(monthIndex):variation(monthIndex);
    return Math.round(base*yearScale*multiplier);
  };
  const weekly=visible.reduce((sum,b)=>sum+b.sales.reduce((a,c)=>a+c,0),0);
  const values=period==="week"?Array.from({length:7},(_,i)=>visible.reduce((sum,b)=>sum+b.sales[i],0)):
    period==="month"?Array.from({length:4},(_,i)=>Math.round(weekly*monthFactor(monthIndex)*[.23,.25,.26,.26][i])):
    Array.from({length:Math.max(1,Number(month.slice(0,4))-2020)},(_,i)=>2021+i).map(y=>Math.round(weekly*Math.pow(1.07,y-2026)*Array.from({length:y===Number(month.slice(0,4))?monthIndex+1:12},(_,i)=>monthFactor(i)).reduce((a,b)=>a+b,0)));
  const labels=period==="week"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:period==="month"?["Week 1","Week 2","Week 3","Week 4"]:values.map((_,i)=>String(2021+i)+(2021+i===Number(month.slice(0,4))?" YTD":""));
  const max=Math.max(...values);
  return <main><div className="banner">SANDBOX / SIMULATION MODE — Synthetic cafe data</div><section className="shell">
    <div className="intro"><div className="eyebrow">CROWN CAFE · {session.role.toUpperCase()}</div><h1>{session.role==="owner"?"All branches":visible[0].area}</h1><p>Sales and operations overview</p></div>
    <div className="grid"><article><div className="eyebrow">SALES</div><strong>{money(values.reduce((a,b)=>a+b,0))}</strong><p>{period==="week"?"Last 7 days":period==="year"?"Year-to-date estimate":"Monthly estimate"}</p></article>
      <article><div className="eyebrow">{session.role==="owner"?"CAFES":"DAILY AVERAGE"}</div><strong>{session.role==="owner"?visible.length:money(Math.round(weekly/7))}</strong><p>{session.role==="owner"?"Branches in view":"Average daily sales"}</p></article><article><div className="eyebrow">CUSTOMER RATING</div><strong>★ {session.role==="owner"?"4.4":(4.2+session.branch*.1).toFixed(1)}</strong><p>Demo review score</p></article></div>
    <article className="chart-card"><div className="row"><h2>Sales trend</h2><select value={period} onChange={e=>setPeriod(e.target.value)} aria-label="Sales period"><option value="week">Weekly</option><option value="month">Monthly</option><option value="year">Year to date</option></select></div>
      {period!=="week" && <div className="voice"><label>Year <select value={month.slice(0,4)} onChange={e=>setMonth(e.target.value+month.slice(4))}>{Array.from({length:6},(_,i)=>2021+i).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>{period==="year"?"Through month":"Month"} <select value={monthIndex} onChange={e=>setMonth(month.slice(0,4)+"-"+String(Number(e.target.value)+1).padStart(2,"0"))}>{Array.from({length:12},(_,i)=><option key={i} value={i}>{new Date(2026,i,1).toLocaleString("en-IN",{month:"long"})}</option>)}</select></label></div>}
      <div className="bar-chart">{values.map((v,i)=><div className="bar-column" key={i}><span>{money(v)}</span><div className="bar" style={{height:Math.max(8,v/max*155)}}/><small>{labels[i]}</small></div>)}</div></article>
    <article className="chart-card"><div className="row"><h2>{session.role==="owner"?"Branch performance":"Branch timeline"}</h2><select aria-label="Performance period" value={performance} onChange={e=>setPerformance(e.target.value)}><option value="week">Weekly</option><option value="month">Monthly</option><option value="year">Year to date</option></select></div>
    {performance!=="week" && <div className="voice"><label>Year <select value={month.slice(0,4)} onChange={e=>setMonth(e.target.value+month.slice(4))}>{Array.from({length:6},(_,i)=>2021+i).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Month <select value={monthIndex} onChange={e=>setMonth(month.slice(0,4)+"-"+String(Number(e.target.value)+1).padStart(2,"0"))}>{Array.from({length:12},(_,i)=><option key={i} value={i}>{new Date(2026,i,1).toLocaleString("en-IN",{month:"long"})}</option>)}</select></label></div>}
    {session.role==="owner"?[...visible].map(b=>({branch:b,total:branchTotal(b,performance)})).sort((a,b)=>a.total-b.total||a.branch.area.localeCompare(b.branch.area)).map(({branch:b,total},i)=><div className="performance-row" key={b.area}><span className="rank">{i+1}</span><span>Crown Cafe {b.area}</span><b>{money(total)}</b></div>):
    Array.from({length:performance==="year"?monthIndex+1:performance==="month"?4:7},(_,i)=><div className="row" key={i}><span>{performance==="year"?new Date(Number(month.slice(0,4)),i,1).toLocaleString("en-IN",{month:"long"}):performance==="month"?"Week "+(i+1):["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</span><b>{money(Math.round(performance==="week"?visible[0].sales[i]:visible[0].sales.reduce((a,c)=>a+c,0)*yearScale*(performance==="year"?monthFactor(i):monthFactor(monthIndex)/4)))}</b></div>)}</article>
  </section></main>;
}
