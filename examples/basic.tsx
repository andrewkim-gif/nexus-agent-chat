/**
 * Basic Usage Example
 */

import React from 'react'
import { ChatInterface } from 'nexus-agent-chat'
import 'nexus-agent-chat/styles'

function App() {
  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <ChatInterface
        serverUrl="http://localhost:1100"
        onMessage={(message) => {
          console.log('New message:', message)
        }}
        onError={(error) => {
          console.error('Error:', error)
        }}
      />
    </div>
  )
}

export default App

