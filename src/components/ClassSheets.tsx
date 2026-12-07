import {useState} from 'react';
import type {Room} from '../types';
import {AttendanceSheet} from './AttendanceSheet';
import {ResponseSheet} from './ResponseSheet';

export function ClassSheets({room,onRefresh}:{room:Room;onRefresh:()=>unknown}){
 const [view,setView]=useState('attendance');
 return <div className="class-sheets"><div className="section-tabs" role="tablist" aria-label="Class sheets"><button role="tab" aria-selected={view==='attendance'} className={view==='attendance'?'active':''} onClick={()=>setView('attendance')}>Attendance sheet</button><button role="tab" aria-selected={view==='report'} className={view==='report'?'active':''} onClick={()=>setView('report')}>Report</button></div><div role="tabpanel" aria-label={view==='attendance'?'Attendance sheet':'Report'}>{view==='attendance'?<AttendanceSheet room={room} onRefresh={onRefresh}/>:<ResponseSheet room={room} onRefresh={onRefresh}/>}</div></div>
}
