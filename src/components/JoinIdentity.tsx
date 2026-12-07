import {useState} from 'react';
import {api} from '../api';
import type {Room} from '../types';
import {Button} from './ui/button';
import {Notice,Modal} from './shared';

export function JoinCodeForm({onJoined,sessionId,label='Session code'}:{onJoined:(room:Room)=>void;sessionId?:number;label?:string}){
 const [selected,setSelected]=useState<{id:number;title:string;code:string;already_joined:boolean}|null>(null),[code,setCode]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 return <><Notice text={!selected?error:''}/><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const result=await api<NonNullable<typeof selected>>('/sessions/resolve/',{code,session_id:sessionId});if(result.already_joined)onJoined(await api<Room>(`/sessions/${result.id}/`));else setSelected(result)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><label>{label}<input name="code" value={code} onChange={e=>setCode(e.target.value)} required pattern="[A-Za-z2-9]{6}" minLength={6} maxLength={6} placeholder="ABC234" className="code-input" autoComplete="off"/></label><Button className="full" disabled={busy}>{busy?'Checking code…':'Continue'}</Button></form>
 {selected&&<Modal title="Enter your class details" onClose={()=>{setSelected(null);setError('')}}><p className="muted">Joining {selected.title}. Enter the name and ID your teacher should see.</p><Notice text={error}/><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{const room=await api<Room>('/sessions/join/',{...Object.fromEntries(new FormData(e.currentTarget)),code:selected.code,session_id:selected.id});setSelected(null);onJoined(room)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><JoinIdentityFields/><div className="modal-actions"><Button type="button" variant="outline" onClick={()=>{setSelected(null);setError('')}}>Back</Button><Button disabled={busy}>{busy?'Joining…':'Join class'}</Button></div></form></Modal>}</>
}

export function JoinIdentityFields(){
 return <><label>Student name<input name="student_name" required maxLength={150} placeholder="Your name for this class" autoComplete="off"/></label><label>Student ID / Roll<input name="student_roll" required maxLength={80} placeholder="e.g. 2026-001" autoComplete="off"/><span className="field-hint">Your teacher will see this name and ID in the class sheets.</span></label></>
}

export function CompleteClassIdentity({room,onDone}:{room:Room;onDone:()=>unknown}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false);
 return <section className="card"><h2>Complete your class details</h2><p className="muted">Enter the name and ID your teacher should see for {room.title}. Your saved answers and original joining time will be kept.</p><Notice text={error}/><form onSubmit={async e=>{e.preventDefault();setBusy(true);try{await api('/sessions/join/',{...Object.fromEntries(new FormData(e.currentTarget)),code:room.code,session_id:room.id});await onDone()}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}><JoinIdentityFields/><Button disabled={busy}>Save class details</Button></form></section>
}
