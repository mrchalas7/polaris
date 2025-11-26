const { chromium } = require('playwright');
const fs = require('fs');
(async ()=>{
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  try{
    await page.goto('http://127.0.0.1:3000');
    await page.waitForTimeout(800);
    const abrir = await page.$('a:has-text("Abrir app")');
    if(abrir) { await abrir.click(); await page.waitForTimeout(1000); }
    await page.waitForSelector('input[placeholder^="Describe"], input[placeholder^="Escribe"], input[aria-label="Mensaje"]', { timeout: 6000 });
    const input = await page.$('input[placeholder^="Describe"], input[placeholder^="Escribe"], input[aria-label="Mensaje"]');
    if(!input){ console.error('INPUT_NOT_FOUND'); await browser.close(); process.exit(2) }
    const question = 'Prueba screenshot E2E: ¿estado operativo?';
    await input.fill(question);
    const send = await page.$('button[aria-label="Enviar mensaje"]') || await page.$('button:has-text("Enviar")') || await page.$('button:has-text("➤")');
    if(send){ await send.click(); } else { await input.press('Enter') }
    // wait for assistant reply
    await page.waitForSelector('.chat-bubble.assistant, .chat-bubble', { timeout: 10000 }).catch(()=>{});
    await page.waitForTimeout(1000);
    // capture last assistant text
    let lastText = '';
    const assistantBubbles = await page.$$('.chat-bubble.assistant');
    if(assistantBubbles.length){
      lastText = (await assistantBubbles[assistantBubbles.length-1].innerText()).trim();
    } else {
      const bubbles = await page.$$('.chat-bubble');
      if(bubbles.length) lastText = (await bubbles[bubbles.length-1].innerText()).trim();
    }
    // screenshot whole page
    const pngPath = '/tmp/polaris_e2e.png';
    await page.screenshot({ path: pngPath, fullPage: true });
    // write text
    fs.writeFileSync('/tmp/polaris_e2e_text.txt', lastText || 'NO_TEXT_DETECTED');
    console.log('Saved screenshot to', pngPath);
    console.log('Captured text (first 200 chars):', (lastText||'').slice(0,200).replace(/\n/g,' '));
    await browser.close();
    process.exit(0);
  }catch(e){
    console.error('E2E ERROR', e);
    await browser.close();
    process.exit(3);
  }
})();
