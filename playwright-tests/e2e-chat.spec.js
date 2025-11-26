const { chromium } = require('playwright');

;(async ()=>{
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  try{
    console.log('Opening frontend...')
    await page.goto('http://127.0.0.1:3000')

    // wait for main app to load
    await page.waitForSelector('body')

    // Try to open the CEAP app via 'Abrir app' link (common on home tiles)
    const abrir = await page.$('a:has-text("Abrir app")')
    if(abrir){
      console.log('Clicking first Abrir app link')
      await abrir.click()
      // wait for the CEAP app to mount
      await page.waitForTimeout(1200)
    } else {
      console.log('No Abrir app link found — searching for direct ChatWidget container')
    }

    // Wait for input inside chat widget (Channel uses placeholder starting with 'Describe' in redesigned UI)
    await page.waitForTimeout(800)
    await page.waitForSelector('input[placeholder^="Describe"], input[placeholder^="Escribe"], input[aria-label="Mensaje"]', { timeout: 6000 }).catch(()=>{})
    // Try other common placeholders
    const input = await page.$('input[placeholder="Escribe tu pregunta..."]') || await page.$('input[placeholder^="Escribe"]') || await page.$('input[aria-label="Mensaje"]') || await page.$('input')
    if(!input){
      console.log('No input found in page — aborting E2E.')
      await browser.close()
      process.exit(2)
    }

    const question = 'Prueba E2E automática: ¿Cuál es el estado operativo?'
    await input.fill(question)

    // Try to click send button nearby
    const send = await page.$('button:has-text("Enviar")') || await page.$('button:has-text("Enviar")') || await page.$('button[aria-label="Enviar mensaje"]') || await page.$('button:has-text("➤")')
    if(send){
      await send.click()
    } else {
      // press Enter
      await input.press('Enter')
    }

    // Wait for an assistant bubble and capture its text
    await page.waitForSelector('.chat-bubble.assistant, .chat-bubble.user, .chat-bubble', { timeout: 8000 }).catch(()=>{})
    await page.waitForTimeout(900)
    const assistantBubbles = await page.$$('.chat-bubble.assistant')
    let lastText = ''
    if(assistantBubbles.length){
      const last = assistantBubbles[assistantBubbles.length-1]
      lastText = (await last.innerText()).trim()
    } else {
      // fallback: any bubble
      const bubbles = await page.$$('.chat-bubble')
      if(bubbles.length){ lastText = (await bubbles[bubbles.length-1].innerText()).trim() }
    }
    if(!lastText){
      // fallback: read visible messages area
      const msgArea = await page.$('div:has-text("Error: no se pudo contactar")') || await page.$('div[role="status"]') || await page.$('div')
      lastText = msgArea ? (await msgArea.innerText()) : ''
    }

    console.log('--- Captured assistant text start ---')
    console.log(lastText || 'NO_TEXT_DETECTED')
    console.log('--- Captured assistant text end ---')

    await browser.close()
    process.exit(0)
  }catch(e){
    console.error('E2E error', e)
    await browser.close()
    process.exit(3)
  }
})()
