import {test,expect,chromium} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const credentials=JSON.parse(fs.readFileSync('.runtime/browser-test.json','utf-8'));
test('actual extension creates a repeat plan with a complete-cycle preview',async()=>{
 const context=await chromium.launchPersistentContext('',{channel:'msedge',headless:true,args:[`--disable-extensions-except=${path.resolve('dist/extension')}`,`--load-extension=${path.resolve('dist/extension')}`]});
 try{
  let [worker]=context.serviceWorkers();if(!worker)worker=await context.waitForEvent('serviceworker');
  const panel=await context.newPage();await panel.setViewportSize({width:390,height:900});
  await panel.goto(`chrome-extension://${worker.url().split('/')[2]}/extension/panel.html`);
  await panel.getByLabel('Log in as').selectOption('teacher');await panel.getByLabel('Email address').fill(credentials.teacher);await panel.getByLabel('Password',{exact:true}).fill(credentials.password);await panel.getByRole('button',{name:'Sign in',exact:true}).last().click();
  await panel.getByRole('button',{name:'Create session',exact:true}).first().click();
  await panel.getByLabel('Class duration minutes').fill('10');
  await panel.getByLabel('When should questions appear?').selectOption('fixed');
  await panel.getByLabel('Quiet interval between cycles minutes').fill('1');
  await panel.getByLabel('Default answer time minutes').fill('0');await panel.getByLabel('Default answer time seconds').fill('30');
  await panel.getByLabel('Ask about a missed question after seconds').fill('10');
  await panel.getByLabel('Time to explain the miss minutes').fill('0');await panel.getByLabel('Time to explain the miss seconds').fill('20');
  await expect(panel.getByRole('status')).toContainText('Up to 5 questions can fit');
  await panel.getByLabel('Would you like to add questions now?').selectOption('now');
  await panel.getByLabel('Which questions should be sent?').selectOption('repeat');
  await panel.getByRole('button',{name:'Use “Are you there?” check-in'}).click();
  await panel.screenshot({path:'verification/class-plan.png',fullPage:true});
  await panel.getByLabel('Session title').fill('Repeated presence checks');
  await panel.getByRole('dialog').getByRole('button',{name:'Create session',exact:true}).click();
  await expect(panel.getByRole('heading',{name:'Repeated presence checks'})).toBeVisible();await expect(panel.locator('.class-settings-summary')).toContainText('Fixed intervals');await expect(panel.locator('.class-settings-summary')).toContainText('10 min');await expect(panel.locator('.class-settings-summary')).toContainText('Repeat the first question');await panel.locator('.class-settings-summary').screenshot({path:'verification/saved-class-settings.png'});await panel.reload();await expect(panel.locator('.class-settings-summary')).toContainText('Fixed intervals');
  await expect(panel.locator('.teacher-extension-questions')).toContainText('Are you there?');await expect(panel.getByRole('heading',{name:'Attendance sheet',exact:true})).toBeVisible();await panel.getByLabel('Maximum missed checkpoints (%)').fill('25');await panel.getByRole('button',{name:'Apply attendance rule'}).click();await expect(panel.getByText('Attendance rule applied to this class.')).toBeVisible();await panel.locator('.attendance-sheet').screenshot({path:'verification/extension-attendance.png'});await panel.getByRole('tab',{name:'Report',exact:true}).click();await expect(panel.getByRole('heading',{name:'Response sheet'})).toBeVisible();
  await expect(panel.getByText('Timer starts when the teacher starts the class.')).toBeVisible();
  await panel.getByRole('button',{name:'Start session',exact:true}).click();
  await expect(panel.locator('.class-timing')).toContainText('Ends at');
  await expect(panel.locator('.class-timing')).toContainText(/\d{2}:\d{2} remaining/);
  await panel.getByRole('button',{name:'End session',exact:true}).click();
  await panel.getByRole('dialog').getByRole('button',{name:'End session',exact:true}).click();
  await expect(panel.locator('.class-timing')).toContainText('Class ended');
  await expect(panel.locator('.class-timing')).not.toContainText('remaining');
  await panel.screenshot({path:'verification/teacher-timing.png',fullPage:true});
 }finally{await context.close()}
});
