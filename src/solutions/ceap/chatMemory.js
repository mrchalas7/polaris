// Simple in-memory chat memory for the CEAP Channel.
// This stores messages in a module-scoped variable so it persists while the page
// is open (SPA navigation) but is reset when the page reloads.

let _history = []

export function getHistory(){
  return _history.slice()
}

export function setHistory(h){
  _history = Array.isArray(h) ? h.slice() : []
}

export function pushMessage(msg){
  _history.push(msg)
}

export function clearHistory(){
  _history = []
}

const chatMemory = {
  getHistory, setHistory, pushMessage, clearHistory
}

export default chatMemory
