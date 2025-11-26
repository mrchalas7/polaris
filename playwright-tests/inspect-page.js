const { chromium } = require('playwright');
;(async ()=>{
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:3000');
  await page.waitForTimeout(2000);
  const btns = await page.$$('button');
  console.log('Buttons count', btns.length);
  for(let i=0;i<btns.length;i++){
    const t = (await btns[i].innerText()).trim();
    if(t) console.log(i, '->', t.slice(0,120));
  }
  const links = await page.$$('a');
  console.log('Links count', links.length);
  for(let i=0;i<Math.min(10,links.length);i++){
    const t = (await links[i].innerText()).trim();
    if(t) console.log('link', i, '->', t.slice(0,120));
  }
  // print headings
  const hs = await page.$$('h1,h2,h3,h4,h5');
  for(let i=0;i<hs.length;i++){
    const t = (await hs[i].innerText()).trim(); if(t) console.log('heading', i, '->', t.slice(0,120));
  }
  await browser.close();
})()
