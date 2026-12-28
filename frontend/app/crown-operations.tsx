"use client";
import {useEffect,useState} from "react";
import {branches} from "./crown-workspace";

const people=[{name:"Ravi",role:"Head Barista",salary:22000},{name:"Priya",role:"Cashier",salary:16500},{name:"Karthik",role:"Barista",salary:15000}];
const money=(n:number)=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2});
export default function CrownOperations({section}:{section:string}) {
  const [scope,setScope]=useState<number|null>(null);
  const [branch,setBranch]=useState(0);
  const [person,setPerson]=useState<number|null>(null);
  const [month,setMonth]=useState("2026-12");
  const [question,setQuestion]=useState("");
  const [result,setResult]=useState<number|null>(null);
  const [messages,setMessages]=useState<{question:string;answer:string}[]>([]);
  const [notice,setNotice]=useState("");
  const [progress,setProgress]=useState("");
  const [confirm,setConfirm]=useState("");
  const [schedule,setSchedule]=useState("2026-12-30");
  const [voiceError,setVoiceError]=useState("");
  useEffect(()=>{const update=()=>setProgress(localStorage.getItem("crown-progress-"+branch)||"");update();window.addEventListener("storage",update);return()=>window.removeEventListener("storage",update);},[branch]);
  function record(stage:string){localStorage.setItem("crown-progress-"+branch,stage);setProgress(stage);setNotice("Demo update saved for "+b.area);setConfirm("");}
  function listen(){
    type Speech={lang:string;onresult:((e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;onerror:(()=>void)|null;start:()=>void};
    const w=window as Window & {SpeechRecognition?:new()=>Speech;webkitSpeechRecognition?:new()=>Speech};
    const Engine=w.SpeechRecognition||w.webkitSpeechRecognition;
    if(!Engine){setVoiceError("Voice input is unavailable in this browser.");return;}
    const r=new Engine();r.lang="en-IN";r.onresult=e=>setQuestion(e.results[0][0].transcript);r.onerror=()=>setVoiceError("Voice input failed.");r.start();
  }
  useEffect(()=>{const raw=sessionStorage.getItem("crown-demo");if(raw){const s=JSON.parse(raw);if(s.role==="manager"){setScope(s.branch);setBranch(s.branch);}}},[]);
  const b=branches[branch];
  const days=new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).getDate();
  const monthSeed=Number(month.slice(5,7));
  const absences=1+(monthSeed+branch)%4;
  const overtime=2+(monthSeed*3+branch)%12, rate=120, paid=days-absences;
  const gross=person===null?0:people[person].salary*paid/days;
  function ask() {
    const found=branches.findIndex(x=>question.toLowerCase().includes(x.area.toLowerCase()));
    const chosen=scope===null?(found<0?result??branch:found):scope;
    setBranch(chosen);setResult(chosen);
    const sales=branches[chosen].sales.reduce((a,c)=>a+c,0);
    const q=question.toLowerCase();
    const details=[];
    if(/stock|resource|inventory|order|workflow|progress|how/.test(q)) details.push("Coffee beans cover about "+(6.2/(2*(1+chosen*.05))).toFixed(1)+" days. Reorder planning is urgent.");
    if(/review|rating|customer|workflow|progress|how/.test(q)) details.push("Demo customer rating is "+(4.2+chosen*.1).toFixed(1)+"/5.");
    if(/sale|revenue|workflow|progress|how|performance/.test(q)) details.push("Weekly sales total "+money(sales)+".");
    if(!details.length) details.push("I can summarize this branch’s sales, stock and reviews. Which would you like to explore?");
    setMessages(m=>[...m,{question,answer:branches[chosen].area+" · "+details.join(" ")}]);setQuestion("");
  }
  return <main><div className="banner">SANDBOX / SIMULATION MODE — Synthetic cafe data</div>
    <section className="shell"><div className="intro"><div className="eyebrow">CROWN CAFE OPERATIONS</div>
      <h1>{section==="inventory"?"Stock planning":section==="payroll"?"Payroll & attendance":"AI assistant"}</h1>
      <p>Branch operations workspace</p></div>
      {scope===null?<select aria-label="Cafe branch" value={branch} onChange={e=>{setBranch(Number(e.target.value));setResult(null);}}>
        {branches.map((x,i)=>(scope===null||scope===i)&&<option key={x.area} value={i}>Crown Cafe {x.area}</option>)}
      </select>:<div className="pill">Crown Cafe {branches[scope].area} · Assigned branch</div>}
      {section==="inventory" && <article className="chart-card"><h2>Inventory forecast</h2><p>Estimated consumption based on recent activity.</p>
        {[{name:"Coffee beans",qty:6.2,unit:"kg",burn:2,lead:2},{name:"Milk",qty:18,unit:"L",burn:9,lead:1},{name:"Cups",qty:200,unit:"units",burn:40,lead:3}].map(i=>{
          const burn=i.burn*(1+branch*.05), cover=i.qty/burn;
          return <div className="stock-item" key={i.name}><div className="row"><div><b>{i.name}</b><p>{i.qty} {i.unit} · {burn.toFixed(1)} {i.unit}/day · {cover.toFixed(1)} days left</p></div><button onClick={()=>setConfirm(cover<=i.lead+1?"Order "+i.name:"Schedule "+i.name)}>{cover<=i.lead+1?"Request order":"Plan reorder"}</button></div><div className="stock-meter"><span style={{width:Math.min(100,cover/7*100)+"%"}}/></div></div>;
        })}
      </article>}
      {section==="payroll" && <article className="chart-card"><div className="eyebrow">ESTIMATED BRANCH PAYROLL</div><strong>{money(people.reduce((sum,p)=>sum+p.salary*paid/days+overtime*rate,0))}</strong><h2>Team payroll</h2>
        <input type="month" value={month} onChange={e=>{if(e.target.value)setMonth(e.target.value);}} aria-label="Payroll period"/>
        {people.map((p,i)=><div className="row" key={p.name}><span>{p.name} · {p.role}</span><button onClick={()=>setPerson(i)}>View calendar</button></div>)}
        <button onClick={()=>setConfirm("Attendance review")}>Submit attendance for review</button></article>}
      {section==="agent" && <article className="chart-card"><h2>Ask about a branch</h2><p>Try “How are sales and reviews in Alwarpet?”</p>
        <form onSubmit={e=>{e.preventDefault();ask();}}><input value={question} onChange={e=>setQuestion(e.target.value)} required aria-label="Question"/><button>Ask assistant</button> <button type="button" onClick={listen}>Voice input</button></form>{voiceError && <p>{voiceError}</p>}
        <div className="chat-history" aria-live="polite">{messages.map((m,i)=><div key={i}><p className="chat-question">{m.question}</p><div className="reply">{m.answer}</div></div>)}</div>
        {result!==null && <div className="reply"><h2>Crown Cafe {branches[result].area}</h2><p>Weekly sales {money(branches[result].sales.reduce((a,c)=>a+c,0))} · Rating {(4.2+result*.1).toFixed(1)}/5 (synthetic)</p>
          <div className="bar-chart">{branches[result].sales.map((v,i)=><div className="bar-column" key={i}><span>{money(v)}</span><div className="bar" style={{height:v/65000*155}}/><small>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</small></div>)}</div>
          <p>Review themes: friendly service and consistent coffee.</p></div>}
      </article>}
    </section>
    {progress && <section className="shell"><div className="reply" role="status">Demo workflow · {progress}</div><button onClick={()=>record("Owner confirmed")}>Confirm as owner (demo)</button></section>}
    {notice && <p className="reply" role="status">{notice}</p>}
    {confirm && <div className="modal-backdrop"><div className="login-card" role="dialog" aria-modal="true" aria-label="Review request">
      <h2>Review {confirm}</h2><p>Crown Cafe {b.area} · Regional manager</p>
      {confirm.startsWith("Schedule")?<input type="date" value={schedule} onChange={e=>setSchedule(e.target.value)}/>:<textarea aria-label="Message draft" defaultValue={confirm+" for Crown Cafe "+b.area+". Please review and confirm."}/>}
      <div className="voice"><button onClick={()=>setConfirm("")}>Cancel</button><button onClick={()=>record(confirm.startsWith("Schedule")?"Scheduled "+schedule:confirm+" · Awaiting owner review")}>Save demo request</button></div>
      <p>Demo only · No email or calendar invitation will be sent.</p>
    </div></div>}
    {person!==null && <div className="modal-backdrop" onClick={()=>setPerson(null)}><div className="login-card calendar-modal" role="dialog" aria-modal="true" aria-label="Payroll calendar" onClick={e=>e.stopPropagation()}>
      <div className="row"><h2>{people[person].name}</h2><button onClick={()=>setPerson(null)}>Close</button></div>
      <input type="month" value={month} onChange={e=>{if(e.target.value)setMonth(e.target.value);}} aria-label="Payroll month"/>
      <div className="calendar-grid">{Array.from({length:days},(_,i)=><span key={i} className={i<absences?"absent":"present"}>{i+1}</span>)}</div>
      <p>Worked {paid} days · Absent {absences} days · Overtime {overtime} hours</p>
      <p>Fixed salary {money(people[person].salary)} · Prorated {money(gross)}</p>
      <p>Overtime {overtime} × {money(rate)} = {money(overtime*rate)}</p>
      <b>Payable {money(gross+overtime*rate)}</b>
    </div></div>}
  </main>;
}
