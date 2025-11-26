import React from 'react'
import ChatWidget from '../../../components/ChatWidget'

export default function ChatPanel({ systemContext = '', initialMessages = [] }){
  return (
    <div className="bg-white/3 p-4 rounded h-full flex flex-col">
      <h3 className="font-semibold">Chat contextual</h3>
      <div className="mt-3 flex-1">
        <ChatWidget initialSystem={systemContext} initialMessages={initialMessages} />
      </div>
    </div>
  )
}
