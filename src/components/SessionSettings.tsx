import {JoinCodeForm} from './JoinIdentity';
import {useState,useEffect} from 'react';
import {api} from '../api';
import {Button} from './ui/button';
import {Notice,Status} from './shared';
import type {Room,Question,Cell} from '../types';

export function ClassDirectory({onJoined}:{onJoined:(room:Room)=>void}){
 const [classes,setClasses]=useState<{id:number;title:string;teacher:string;status:string}[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false);
 useEffect(()=>{let alive=true;async function load(){try{const list=await api<typeof classes>('/classes/');if(alive){setClasses(list);setError('')}}catch(e){if(alive)setError((e as Error).message)}finally{if(alive)setLoading(false)}}load();const timer=setInterval(load,8000);return()=>{alive=false;clearInterval(timer)}},[]);
 return <section className="extension-history"><h2>Classes you can join</h2><Notice text={error}/>{loading?<p>Loading classes…</p>:!classes.length?<p className="muted small">No classes are open yet.</p>:classes.map(c=><article className="card" key={c.id} style={{marginBottom:12}}><div className="row-between"><h3>{c.title}</h3><Status status={c.status}/></div><p className="muted small">{c.teacher}</p><JoinCodeForm onJoined={onJoined} sessionId={c.id} label="Class code"/></article>)}</section>
}

export function RecoveryPrompt({sessionId,questions,cells,now,onDone}:{sessionId:number;questions:Question[];cells:Cell[];now:number;onDone:()=>void}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 const missed=questions.filter(q=>q.recovery_opens_at&&q.recovery_closes_at&&now>=Date.parse(q.recovery_opens_at)&&now<Date.parse(q.recovery_closes_at)&&cells.some(c=>c.question_id===q.id&&c.answer===null&&c.participation!=='not_eligible'&&!c.reason));
 return <>{missed.map(q=><section className="card" key={q.id} style={{marginBottom:16}} aria-label="Missed question recovery"><h2>What happened?</h2><p className="small">You missed: {q.prompt}</p><p className="field-hint">{Math.max(0,Math.ceil((Date.parse(q.recovery_closes_at!)-now)/1000))} seconds left to explain. Your teacher will review your reason.</p><Notice text={error}/><form onSubmit={async e=>{e.preventDefault();setBusy(true);try{await api(`/sessions/${sessionId}/questions/${q.id}/reason/`,Object.fromEntries(new FormData(e.currentTarget)));onDone();setError('')}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><label>Why did you miss this question?<textarea name="text" required maxLength={1000} rows={3}/></label><Button disabled={busy}>Send reason</Button></form></section>)}</>
}
