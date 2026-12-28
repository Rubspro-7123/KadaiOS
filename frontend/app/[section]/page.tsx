"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CrownOperations from "../crown-operations";

type Cafe = {name:string; ingredients:{name:string; current_qty:number; unit:string}[]; employees:{name:string; role:string; monthly_salary_inr:number}[]};
export default function Section() {
  const {section} = useParams<{section:string}>();
  const [cafe,setCafe] = useState<Cafe|null>(null);
  const [error,setError] = useState("");
  const [question,setQuestion] = useState("");
  const [reply,setReply] = useState("");
  const [pay,setPay] = useState("");
  useEffect(() => {fetch("/api/cafe").then(r => {if(!r.ok) throw Error(); return r.json();}).then(setCafe).catch(() => setError("Start the backend to load cafe data."));},[]);
  async function ask() {
    try {const r=await fetch("/api/ask?question="+encodeURIComponent(question)); if(!r.ok) throw Error(); setReply((await r.json()).reply);}
    catch {setError("Could not reach the backend.");}
  }
  async function salary(name:string) {
    try {const r=await fetch("/api/payroll/"+encodeURIComponent(name)); if(!r.ok) throw Error(); const p=await r.json(); setPay(name+" · Gross ₹"+p.gross+" − advance ₹"+p.advance+" = ₹"+p.net);}
    catch {setError("Could not calculate payroll.");}
  }
  if (["inventory","payroll","agent"].includes(section)) return <CrownOperations section={section}/>;
  const titles:Record<string,string>={inventory:"Inventory",payroll:"Payroll & attendance",agent:"AI assistant",sandbox:"Sandbox workspace",login:"Account"};
  return <main><div className="banner">SANDBOX / SIMULATION MODE — Synthetic cafe data</div>
    <section className="shell"><div className="intro"><div className="eyebrow">KADAIOS WORKSPACE</div><h1>{titles[section] || "Page not found"}</h1><p>{cafe?.name}</p></div>
    {error && <p className="error" role="alert">{error}</p>}
    {section==="inventory" && <article><h2>Stock on hand</h2>{cafe?.ingredients.map(i=><div className="row" key={i.name}><span>{i.name}</span><b>{i.current_qty} {i.unit}</b></div>)}</article>}
    {section==="payroll" && <article><h2>Team payroll</h2>{cafe?.employees.map(e=><div className="row" key={e.name}><span>{e.name} · {e.role}</span><button onClick={()=>void salary(e.name)}>Calculate</button></div>)}{pay && <p className="reply">{pay}</p>}</article>}
    {section==="agent" && <article><h2>Ask KadaiOS</h2><form onSubmit={e=>{e.preventDefault(); void ask();}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Show stock" aria-label="Question" required/><button>Ask</button></form>{reply && <p className="reply" role="status">{reply}</p>}</article>}
    {section==="sandbox" && <article><h2>Demo business</h2><p>{cafe?.name} uses synthetic local fixture data.</p></article>}
    {section==="login" && <article><h2>Workspace account</h2><p>Account sign-in is not available in this local prototype.</p></article>}
    </section></main>;
}
