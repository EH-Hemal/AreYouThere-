import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const credentials=JSON.parse(fs.readFileSync('.runtime/browser-test.json','utf-8'));

test('remembered dashboard login survives tab closure; opt-out and sign-out clear persistent login',async({browser})=>{
 const context=await browser.newContext();
 try{
  let page=await context.newPage();await page.goto('/');
  await expect(page.getByLabel('Email address')).toHaveAttribute('autocomplete','username');
  await expect(page.getByLabel('Password',{exact:true})).toHaveAttribute('autocomplete','current-password');
  await page.getByLabel('Log in as').selectOption('teacher');
  await page.getByLabel('Email address').fill(credentials.teacher);await page.getByLabel('Password',{exact:true}).fill(credentials.password);await page.getByRole('button',{name:'Sign in',exact:true}).last().click();
  await expect(page.getByRole('heading',{name:'Hello, QA.'})).toBeVisible();
  expect(await page.evaluate(()=>!!localStorage.getItem('ayt-token'))).toBe(true);
  expect(await page.evaluate(()=>Object.values(localStorage))).not.toContain(credentials.password);
  await page.close();page=await context.newPage();await page.goto('/');
  await expect(page.getByRole('heading',{name:'Hello, QA.'})).toBeVisible();
  await page.getByRole('button',{name:'Sign out',exact:true}).click();
  await expect(page.getByLabel('Email address')).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('ayt-token'))).toBeNull();
  await expect(page.getByLabel('Log in as')).toHaveValue('teacher');
  await page.getByRole('checkbox',{name:'Keep me signed in on this browser'}).uncheck();
  await page.getByLabel('Email address').fill(credentials.teacher);await page.getByLabel('Password',{exact:true}).fill(credentials.password);await page.getByRole('button',{name:'Sign in',exact:true}).last().click();
  await expect(page.getByRole('heading',{name:'Hello, QA.'})).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('ayt-token'))).toBeNull();
  expect(await page.evaluate(()=>!!sessionStorage.getItem('ayt-token'))).toBe(true);
  await page.close();page=await context.newPage();await page.goto('/');await expect(page.getByLabel('Email address')).toBeVisible();
 }finally{await context.close()}
});
