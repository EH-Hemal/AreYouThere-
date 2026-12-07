import type {Room,User} from '../src/types';
const ORIGIN=import.meta.env.VITE_API_ORIGIN||'http://127.0.0.1:8000';
let socket:WebSocket|null=null,socketKey='',connecting=false;
let keepalive:ReturnType<typeof setInterval>|undefined,boundary:ReturnType<typeof setTimeout>|undefined;
let pending=false,running=false;
async function request<T>(path:string,token:string,post=false):Promise<T>{
 const r=await fetch(`${ORIGIN}/api${path}`,{method:post?'POST':'GET',headers:{Authorization:`Token ${token}`,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:'{}'}:{})});
 if(!r.ok)throw new Error('Local class service unavailable');return r.json();
}
function disconnect(){socketKey='';socket?.close();socket=null;clearInterval(keepalive);}
async function connect(token:string,id:number){
 const key=`${token}:${id}`;
 if(connecting||(socketKey===key&&socket&&(socket.readyState===WebSocket.OPEN||socket.readyState===WebSocket.CONNECTING)))return;
 disconnect();connecting=true;
 try{
  const {ticket}=await request<{ticket:string}>(`/sessions/${id}/ticket/`,token,true);
  const current=await chrome.storage.local.get(['token','sessionId']);
  if(current.token!==token||Number(current.sessionId)!==id)return;
  socketKey=key;
  const ws=new WebSocket(`${ORIGIN.replace(/^http/,'ws')}/ws/sessions/${id}/?ticket=${encodeURIComponent(ticket)}`);socket=ws;
  ws.onopen=()=>{keepalive=setInterval(()=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:'ping'}))},20000);sync()};
  ws.onmessage=e=>{try{if(JSON.parse(e.data).type!=='pong')sync()}catch{}};
  ws.onclose=()=>{if(socket===ws){socket=null;clearInterval(keepalive)}};
  ws.onerror=()=>ws.close();
 }finally{connecting=false}
}
async function openWindow(){
 const {sessionId}=await chrome.storage.local.get('sessionId');
 const {promptWindowId,promptSessionId}=await chrome.storage.session.get(['promptWindowId','promptSessionId']);
 if(typeof promptWindowId==='number'){
  try{if(promptSessionId===sessionId){await chrome.windows.update(promptWindowId,{focused:true});return}await chrome.windows.remove(promptWindowId)}catch{/* Window was closed. */}
 }
 const window=await chrome.windows.create({url:chrome.runtime.getURL('extension/panel.html?prompt=1'),type:'popup',width:430,height:730,focused:true});
 if(window.id!==undefined)await chrome.storage.session.set({promptWindowId:window.id,promptSessionId:sessionId});
}
async function poll(){
 clearTimeout(boundary);await chrome.alarms.clear('prompt-boundary');
 const {token,sessionId,autoOpenPrompts=false,handledPrompts=[]}=await chrome.storage.local.get(['token','sessionId','autoOpenPrompts','handledPrompts']);
 if(!token||!sessionId){disconnect();await chrome.action.setBadgeText({text:''});return}
 const user=await request<User>('/auth/me/',token);
 if(user.role!=='student'){disconnect();await chrome.action.setBadgeText({text:''});return}
 const room=await request<Room>(`/sessions/${sessionId}/`,token);
 const current=await chrome.storage.local.get(['token','sessionId']);
 if(current.token!==token||current.sessionId!==sessionId)return;
 if(room.status==='ended')disconnect();else await connect(token,Number(sessionId));
 const now=Date.parse(room.server_time),member=room.members.find(m=>m.student_id===user.id);
 const candidates:{key:string;title:string;message:string}[]=[],future:number[]=[];
 for(const q of room.questions){
  const c=member?.cells.find(c=>c.question_id===q.id);
  if(!c||c.participation==='not_eligible'||c.answer!==null||c.reason)continue;
  if(q.status==='open'&&q.deadline&&now<Date.parse(q.deadline)){
   candidates.push({key:`${user.id}:${sessionId}:question:${q.id}`,title:'Your class has a question',message:q.prompt});future.push(Date.parse(q.deadline));
  }
  if(q.recovery_opens_at&&q.recovery_closes_at){
   const opens=Date.parse(q.recovery_opens_at),closes=Date.parse(q.recovery_closes_at);
   if(now<opens)future.push(opens);
   else if(now<closes){candidates.push({key:`${user.id}:${sessionId}:recovery:${q.id}`,title:'Why did you miss this question?',message:q.prompt});future.push(closes)}
  }
 }
 await chrome.action.setBadgeText({text:candidates.length?'1':''});
 await chrome.action.setBadgeBackgroundColor({color:'#13795f'});
 const seen:string[]=Array.isArray(handledPrompts)?handledPrompts:[];
 for(const event of candidates){
  if(seen.includes(event.key))continue;
  seen.push(event.key);await chrome.storage.local.set({handledPrompts:seen.slice(-200)});
  try{await chrome.notifications.create(event.key,{type:'basic',iconUrl:'icon128.png',title:event.title,message:event.message.slice(0,200)})}catch{/* Popup can still work if OS notifications are unavailable. */}
  if(autoOpenPrompts){try{await openWindow();await chrome.storage.local.remove('promptError')}catch{await chrome.storage.local.set({promptError:'The question window could not open. Use the extension icon to answer.'})}}
 }
 const next=future.filter(t=>t>now).sort((a,b)=>a-b)[0];
 if(next){const delay=Math.max(100,next-now+100);boundary=setTimeout(sync,delay);await chrome.alarms.create('prompt-boundary',{when:Date.now()+delay})}
}
function sync(){
 if(running){pending=true;return}running=true;
 void (async()=>{try{do{pending=false;await poll()}while(pending)}catch{/* Alarm retries; panel reports disconnected state. */}finally{running=false}})();
}
function start(){chrome.alarms.create('question-check',{periodInMinutes:.5});chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true});sync()}
chrome.runtime.onInstalled.addListener(start);chrome.runtime.onStartup.addListener(start);
chrome.alarms.onAlarm.addListener(a=>{if(['question-check','prompt-boundary'].includes(a.name))sync()});
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='local')return;
 if(changes.token)void chrome.storage.session.get('promptWindowId').then(async d=>{if(typeof d.promptWindowId==='number'){try{await chrome.windows.remove(d.promptWindowId)}catch{}}});
 if(['token','sessionId','autoOpenPrompts'].some(k=>k in changes))sync();
});
chrome.runtime.onMessage.addListener((message,_sender,respond)=>{
 if(message?.type==='sync'){sync();respond({ok:true})}
 if(message?.type==='test-prompt'){openWindow().then(()=>respond({ok:true})).catch(()=>respond({ok:false}));return true}
});
chrome.notifications.onClicked.addListener(()=>{void openWindow()});
chrome.windows.onRemoved.addListener(id=>{void chrome.storage.session.get('promptWindowId').then(d=>{if(d.promptWindowId===id)return chrome.storage.session.remove('promptWindowId')})});
