/**
 * Using useChat Hook Example
 */

import React, { useState } from 'react'
import { useChat, MessageList, MessageInput } from 'nexus-agent-chat'
import 'nexus-agent-chat/styles'

function CustomChat() {
  const [input, setInput] = useState('')
  
  const {
    messages,
    events,
    isProcessing,
    isConnected,
    error,
    sendMessage,
    clearMessages
  } = useChat({
    serverUrl: 'http://localhost:1100',
    onMessage: (msg) => console.log('Message:', msg),
    onError: (err) => console.error('Error:', err)
  })

  const handleSubmit = async (message: string) => {
    await sendMessage(message)
    setInput('')
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid #ccc' }}>
        <h2>Custom Chat</h2>
        <div>
          Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
        {error && <div style={{ color: 'red' }}>Error: {error}</div>}
        <button onClick={clearMessages}>Clear</button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '16px' }}>
        <MessageList events={events} />
      </div>

      <div style={{ padding: '16px', borderTop: '1px solid #ccc' }}>
        <MessageInput
          value={input}
          onChange={setInput}
          onSubmit={handleSubmit}
          disabled={!isConnected}
          loading={isProcessing}
        />
      </div>
    </div>
  )
}

export default CustomChat

