import {useEffect,useState} from 'react';
import {Button} from './ui/button';
import {Notice} from './shared';

export function PromptSettings(){
 const [enabled,setEnabled]=useState(false),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{
  chrome.storage.local.get(['autoOpenPrompts','promptError']).then(d=>{setEnabled(d.autoOpenPrompts===true);setError(d.promptError||'');setReady(true)}).catch(()=>setError('Could not load popup settings.'));
  const changed=(changes:{[key:string]:chrome.storage.StorageChange},area:string)=>{if(area!=='local')return;if(changes.autoOpenPrompts)setEnabled(changes.autoOpenPrompts.newValue===true);if(changes.promptError)setError(changes.promptError.newValue||'')};
  chrome.storage.onChanged.addListener(changed);return()=>chrome.storage.onChanged.removeListener(changed);
 },[]);
 return <details className="prompt-settings" open={!new URLSearchParams(location.search).has('prompt')}><summary>Popup settings · {enabled?'On':'Off'}</summary><label className="check-label"><input type="checkbox" checked={enabled} disabled={!ready||busy} onChange={async e=>{const next=e.target.checked;setEnabled(next);setBusy(true);try{await chrome.storage.local.set({autoOpenPrompts:next});setEnabled(next);setError('')}catch{setError('Could not save your choice.');setEnabled(!next)}finally{setBusy(false)}}}/>Auto-open question window</label><p className="field-hint">{enabled?'A small window opens for a new question or a missed-question recovery prompt.':'Notifications only. Enable to open questions in a small window automatically.'} Keep Chrome and your local class service running.</p><Notice text={error}/><Button type="button" size="sm" variant="outline" disabled={!ready} onClick={async()=>{try{const result=await chrome.runtime.sendMessage({type:'test-prompt'});if(!result?.ok)setError('Could not open a test window.')}catch{setError('Could not open a test window.')}}}>Test question window</Button></details>
}
