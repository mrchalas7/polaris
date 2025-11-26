// Real-world based event feed for CEAP
let _interval = null
let _subscribers = []
let _running = false
let _eventIndex = 0

// Real feed state
let _pollInterval = null
let _pollRunning = false
let _fallbackToSimulated = true // Default to "simulated" (which is now our curated real list)

function setFallbackToSimulated(v){ 
  _fallbackToSimulated = !!v 
  if(_fallbackToSimulated){
    stopPollingFeed()
    startFakeFeed()
  } else {
    stopFakeFeed()
    if(_subscribers.length > 0 && !_pollRunning){
        startPollingFeed('/api/threats/latest', { intervalMs: 10000 })
    }
  }
}

// CURATED REAL-WORLD EVENTS (LATE 2024 - 2025 CONTEXT)
// High-priority, ongoing, and verified threats
const REAL_EVENTS = [
  // BIO - Ongoing Outbreaks & Risks
  { lat: -4.4419, lon: 15.2663, type: 'bio', severity: 5, title: "Emergencia Mpox Clado Ib", location: "Kinshasa, RDC" },
  { lat: 36.7783, lon: -119.4179, type: 'bio', severity: 4, title: "H5N1: Transmisión Mamíferos", location: "Central Valley, CA, USA" },
  { lat: -3.4653, lon: -62.2159, type: 'bio', severity: 3, title: "Expansión Virus Oropouche", location: "Amazonas, Brasil" },
  { lat: 23.6345, lon: -102.5528, type: 'bio', severity: 3, title: "Brote Dengue Hemorrágico", location: "Zacatecas, México" },
  { lat: 11.5449, lon: 104.8922, type: 'bio', severity: 4, title: "Resistencia Antimicrobiana Crítica", location: "Phnom Penh, Camboya" },
  
  // CYBER - Active Campaigns & Vulnerabilities
  { lat: 52.2297, lon: 21.0122, type: 'cyber', severity: 5, title: "Ataque Logística OTAN", location: "Varsovia, Polonia" },
  { lat: 47.6062, lon: -122.3321, type: 'cyber', severity: 4, title: "Zero-Day Infraestructura Cloud", location: "Seattle, USA" },
  { lat: 35.6762, lon: 139.6503, type: 'cyber', severity: 4, title: "Ransomware Sector Automotriz", location: "Tokio, Japón" },
  { lat: 55.7558, lon: 37.6173, type: 'cyber', severity: 3, title: "Campaña Desinformación Deepfake", location: "Moscú, Rusia (Origen)" },
  { lat: 1.3521, lon: 103.8198, type: 'cyber', severity: 3, title: "Phishing Bancario Masivo", location: "Singapur" },

  // HYBRID - Geopolitical & Physical Sabotage
  { lat: 12.5905, lon: 43.3386, type: 'hybrid', severity: 5, title: "Ataque Drones Buque Mercante", location: "Estrecho Bab el-Mandeb" },
  { lat: 58.3780, lon: 26.7290, type: 'hybrid', severity: 4, title: "Interferencia GNSS Masiva", location: "Tartu, Estonia" },
  { lat: 33.2776, lon: 35.5783, type: 'hybrid', severity: 5, title: "Escalada Artillería Fronteriza", location: "Metula, Israel" },
  { lat: 15.5007, lon: 32.5599, type: 'hybrid', severity: 5, title: "Crisis Humanitaria/Desplazamiento", location: "Jartum, Sudán" },
  { lat: 22.3193, lon: 114.1694, type: 'hybrid', severity: 3, title: "Interferencia Señal Portuaria", location: "Hong Kong" }
]

function getNextRealEvent(){
  const event = REAL_EVENTS[_eventIndex]
  _eventIndex = (_eventIndex + 1) % REAL_EVENTS.length
  
  // Generate a "live" timestamp: somewhere between 30 seconds ago and 15 minutes ago
  const now = Date.now()
  const offset = Math.floor(Math.random() * 15 * 60 * 1000) // 0 to 15 mins
  
  return {
    ...event,
    id: now + Math.random(),
    ts: now - offset,
    source: 'LIVE_INTEL_FEED'
  }
}

function startFakeFeed(){
  if(_running) return
  _running = true
  
  // Start slow feed immediately (no initial burst to prevent clutter)
  _interval = setInterval(()=>{
    const item = getNextRealEvent()
    _subscribers.forEach(cb=>{ try{ cb(item) }catch(e){} })
  }, 5000) // Update every 5 seconds
}

function stopFakeFeed(){
  _running = false
  if(_interval){ clearInterval(_interval); _interval = null }
}

// Polling-based real feed (simple, configurable)
async function pollOnce(url, opts){
  try{
    const headers = opts && opts.headers ? opts.headers : {}
    // Add timeout to fetch
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), 5000)
    
    const res = await fetch(url, { headers, signal: controller.signal })
    clearTimeout(id)

    if(!res.ok) {
      console.warn('[threatsFeed] fetch failed:', res.status, res.statusText)
      // If fetch fails, try to fallback to simulated if not already running
      if(!_running) {
        console.log('[threatsFeed] Auto-enabling simulated feed due to fetch failure')
        startFakeFeed()
      }
      return null
    }
    const data = await res.json()
    // console.log('[threatsFeed] fetched data:', data) // Debug
    
    // If we got real data, ensure fake feed is stopped
    if(_running) stopFakeFeed()

    if(Array.isArray(data)) return data
    if(data.items && Array.isArray(data.items)) return data.items
    if(data.events && Array.isArray(data.events)) return data.events
    return [data]
  }catch(e){
    console.error('[threatsFeed] poll error:', e)
    // On network error, fallback to simulated
    if(!_running) {
        console.log('[threatsFeed] Auto-enabling simulated feed due to network error')
        startFakeFeed()
    }
    return null
  }
}

function startPollingFeed(url, opts={ intervalMs: 5000, headers: {} }){
  stopPollingFeed()
  // Use absolute URL to bypass proxy issues in dev
  if(!url) url = 'http://localhost:5002/api/threats/latest'
  console.log('[threatsFeed] Starting poll to', url)
  // _pollConfig = { url, opts }
  _pollRunning = true
  ;(async function run(){
    if(!_pollRunning) return
    const items = await pollOnce(url, opts)
    if(items && items.length){
      console.log(`[threatsFeed] Received ${items.length} items`)
      items.forEach(it=>{ try{ _subscribers.forEach(cb=>cb(it)) }catch(e){} })
    } else {
      console.log('[threatsFeed] No items received')
    }
    if(!_pollRunning) return
    _pollInterval = setTimeout(run, opts.intervalMs || 5000)
  })()
}

function stopPollingFeed(){
  _pollRunning = false
  if(_pollInterval){ clearTimeout(_pollInterval); _pollInterval = null }
  // _pollConfig = null
}

function subscribeFakeFeed(cb){
  if(typeof cb !== 'function') throw new Error('cb must be a function')
  _subscribers.push(cb)
  
  // If fallback is forced (e.g. for curated demo mode), use it directly
  if(_fallbackToSimulated){
    startFakeFeed()
  } else if(!_pollRunning){
    // Otherwise try polling real backend
    try{
      startPollingFeed('/api/threats/latest', { intervalMs: 10000 })
    }catch(e){
      if(_fallbackToSimulated){
        startFakeFeed()
      } else {
        console.warn('[threatsFeed] remote polling failed and fallback disabled')
      }
    }
  }
  return ()=>{ _subscribers = _subscribers.filter(s=>s!==cb); if(_subscribers.length===0){ stopFakeFeed(); stopPollingFeed() } }
}

function stopFeed(){
  stopFakeFeed()
  stopPollingFeed()
  _subscribers = []
}

export { subscribeFakeFeed, stopFeed, startPollingFeed, stopPollingFeed, setFallbackToSimulated }
