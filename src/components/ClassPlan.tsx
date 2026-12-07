import {useState} from 'react';
import {DurationInput,formatDuration} from './DurationInput';
import {Button} from './ui/button';

type Draft={prompt:string;kind:'short'|'mcq';options:string[];correct_option:number};
const blank=():Draft=>({prompt:'',kind:'short',options:['',''],correct_option:0});
export function ClassPlan(){
 const [mode,setMode]=useState('manual'),[prepare,setPrepare]=useState(false),[repeat,setRepeat]=useState(false);
 const [duration,setDuration]=useState(3600),[answer,setAnswer]=useState(60),[delay,setDelay]=useState(30),[recovery,setRecovery]=useState(60),[gap,setGap]=useState(300),[maxGap,setMaxGap]=useState(600);
 const [drafts,setDrafts]=useState<Draft[]>([blank()]);
 const cycle=answer+delay+recovery;
 const maximum=Math.floor(duration/(cycle+gap)),minimum=Math.floor(duration/(cycle+(mode==='random'?maxGap:gap)));
 const limit=Math.min(200,mode==='manual'?200:maximum);
 function update(index:number,values:Partial<Draft>){setDrafts(drafts.map((q,i)=>i===index?{...q,...values}:q))}
 function number(label:string,name:string,value:number,set:(n:number)=>void,min:number,max=3600){return <DurationInput label={label.replace(' (seconds)','')} name={name} value={value} onChange={set} min={min} max={max}/>}

 return <section className="class-plan">
 <fieldset><legend>1 · Plan your class</legend><label>Session title<input name="title" required maxLength={160} placeholder="e.g. Introduction to data structures"/></label>
 {number('Class duration (seconds)','class_duration',duration,setDuration,60,43200)}
 <label>When should questions appear?<select name="delivery_mode" value={mode} onChange={e=>setMode(e.target.value)}><option value="manual">When I press Send now</option><option value="fixed">Automatically, with a fixed quiet interval</option><option value="random">Automatically, with a random quiet interval</option></select></label>
 {mode!=='manual'&&<>{number(mode==='random'?'Minimum quiet interval (seconds)':'Quiet interval between cycles (seconds)','interval_seconds',gap,setGap,10)}{mode==='random'&&<><input type="hidden" name="random_min" value={gap}/>{number('Maximum quiet interval (seconds)','random_max',maxGap,setMaxGap,gap)}</>}</>}
 <p className="field-hint">The first question waits for the quiet interval. Each later interval begins after the previous answer and recovery cycle finishes.</p>
 </fieldset>
 <fieldset><legend>2 · Answer and recovery</legend>
 {number('Default answer time (seconds)','question_duration',answer,setAnswer,10)}
 {number('Ask about a missed question after (seconds)','recovery_delay',delay,setDelay,0)}
 {number('Time to explain the miss (seconds)','recovery_duration',recovery,setRecovery,10)}
 <div className="plan-preview" role="status"><strong>{mode==='manual'?'You control delivery':mode==='random'?`${minimum}–${maximum} questions can fit`:`Up to ${maximum} questions can fit`}</strong><p>{formatDuration(answer)} answer + {formatDuration(delay)} wait + {formatDuration(recovery)} recovery{mode!=='manual'?` + ${formatDuration(gap)}${mode==='random'?`–${formatDuration(maxGap)}`:''} quiet interval`:''}.</p><p>No new question starts during recovery. A complete cycle must fit before class ends.</p></div>
 </fieldset>
 <fieldset><legend>3 · Prepare your questions</legend>
 <label>Would you like to add questions now?<select value={prepare?'now':'later'} onChange={e=>setPrepare(e.target.value==='now')}><option value="later">I will add them during class</option><option value="now">Prepare questions now</option></select></label>
 {mode!=='manual'&&!prepare&&<p className="field-hint">Automatic delivery waits until you add questions to the queue.</p>}
 {prepare&&<><label>Which questions should be sent?<select value={repeat?'repeat':'different'} onChange={e=>{setRepeat(e.target.value==='repeat');if(e.target.value==='repeat'&&mode==='manual')setMode('fixed');setDrafts([drafts[0]])}}><option value="different">Different questions, in order</option><option value="repeat">Repeat the same check-in question</option></select></label>
 {repeat&&<Button type="button" variant="outline" size="sm" onClick={()=>setDrafts([{...blank(),prompt:'Are you there? Reply “Present” to check in.'}])}>Use “Are you there?” check-in</Button>}
 <p className="field-hint">{repeat?'Each repeat is a new response opportunity with its own history.':`${drafts.length} question${drafts.length===1?'':'s'} prepared${mode!=='manual'?` · maximum ${limit}`:''}. You can prepare fewer than the maximum.`}</p>
 {drafts.map((q,index)=><article className="plan-question" key={index}><div className="row-between"><strong>{repeat?'Repeated question':`Question ${index+1}`}</strong>{!repeat&&drafts.length>1&&<Button type="button" size="sm" variant="ghost" onClick={()=>setDrafts(drafts.filter((_,i)=>i!==index))}>Remove</Button>}</div><label>Question text<textarea value={q.prompt} maxLength={2000} required rows={2} onChange={e=>update(index,{prompt:e.target.value})}/></label><label>Answer format<select value={q.kind} onChange={e=>update(index,{kind:e.target.value as Draft['kind']})}><option value="short">Short answer</option><option value="mcq">Multiple choice</option></select></label>{q.kind==='mcq'&&<>{q.options.map((v,i)=><label key={i}>Choice {String.fromCharCode(65+i)}<input value={v} required maxLength={300} onChange={e=>update(index,{options:q.options.map((o,n)=>i===n?e.target.value:o)})}/></label>)}{q.options.length<6&&<Button type="button" size="sm" variant="ghost" onClick={()=>update(index,{options:[...q.options,'']})}>Add choice</Button>}<label>Correct choice<select value={q.correct_option} onChange={e=>update(index,{correct_option:Number(e.target.value)})}>{q.options.map((_,i)=><option key={i} value={i}>{String.fromCharCode(65+i)}</option>)}</select></label></>}</article>)}
 {!repeat&&<Button type="button" variant="outline" disabled={drafts.length>=limit} onClick={()=>setDrafts([...drafts,blank()])}>Add next question</Button>}
 {mode!=='manual'&&(maximum===0||(!repeat&&drafts.length>limit))&&<p role="alert">This plan needs more class time or shorter timing. Adjust it before creating the class.</p>}
 </>}
 <input type="hidden" name="repeat_question" value={String(prepare&&repeat)}/><input type="hidden" name="prepared_questions" value={JSON.stringify(prepare?drafts:[])}/>
 </fieldset>
 </section>
}
