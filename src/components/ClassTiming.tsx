import type {Room} from '../types';
import {formatDuration} from './DurationInput';

export function ClassTiming({room,now}:{room:Room;now:number}){
 const local=(value:string)=>new Date(value).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZoneName:'short'});
 if(room.status==='ended')return <div className="class-timing" role="status"><strong>Class ended</strong>{room.ended_at&&<span>{local(room.ended_at)}</span>}</div>;
 if(room.status==='lobby')return <div className="class-timing"><strong>{room.class_duration?`${formatDuration(room.class_duration)} class`:'No automatic end time'}</strong><span>Timer starts when the teacher starts the class.</span></div>;
 if(!room.ends_at)return <div className="class-timing"><strong>Class is live</strong><span>No automatic end time.</span></div>;
 const remaining=Math.max(0,Math.ceil((Date.parse(room.ends_at)-now)/1000));
 const hours=Math.floor(remaining/3600),minutes=Math.floor(remaining%3600/60),seconds=remaining%60;
 const countdown=`${hours?`${hours}:`:''}${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
 return <div className="class-timing" role="timer" aria-live="off" aria-label="Class time remaining"><strong>{remaining?`${countdown} remaining`:'Finishing class…'}</strong><span>Ends at {local(room.ends_at)}</span></div>
}
