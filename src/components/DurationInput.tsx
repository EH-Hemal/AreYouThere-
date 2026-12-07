import {useId,useRef,useEffect} from 'react';

export function formatDuration(seconds:number){
 const total=Math.max(0,Math.ceil(seconds)),minutes=Math.floor(total/60),rest=total%60;
 return minutes?`${minutes} min${rest?` ${rest} sec`:''}`:`${rest} sec`;
}

export function DurationInput({label,name,value,onChange,min=0,max=3600}:{label:string;name:string;value:number;onChange:(value:number)=>void;min?:number;max?:number}){
 const id=useId(),minutes=Math.floor(value/60),seconds=value%60;
 const secondsInput=useRef<HTMLInputElement>(null);
 useEffect(()=>{secondsInput.current?.setCustomValidity(value<min||value>max?`Choose a total between ${formatDuration(min)} and ${formatDuration(max)}.`:'')},[value,min,max]);
 return <fieldset className="duration-field"><legend>{label}</legend><div className="duration-inputs">
  <label htmlFor={`${id}-minutes`}>Minutes<input id={`${id}-minutes`} aria-label={`${label} minutes`} type="number" min={0} max={Math.floor(max/60)} step={1} value={minutes} required onChange={e=>onChange(Number(e.target.value)*60+seconds)}/></label>
  <label htmlFor={`${id}-seconds`}>Seconds<input ref={secondsInput} id={`${id}-seconds`} aria-label={`${label} seconds`} type="number" min={0} max={59} step={1} value={seconds} required onChange={e=>onChange(minutes*60+Number(e.target.value))}/></label>
 </div><input type="hidden" name={name} value={value}/><p className="field-hint">{formatDuration(value)} · Allowed: {formatDuration(min)}–{formatDuration(max)}</p>
 </fieldset>
}
