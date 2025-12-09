/**
 * Custom Widgets Example
 */

import React from 'react'
import { ChatInterface, registerWidget } from 'nexus-agent-chat'
import 'nexus-agent-chat/styles'

// Custom widget component
function MyCustomWidget({ data }: { data: any }) {
  return (
    <div style={{ padding: '16px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h3>Custom Widget</h3>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  )
}

// Register custom widget
registerWidget('my_custom_tool', (toolOutput) => {
  return <MyCustomWidget data={toolOutput} />
})

function App() {
  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <ChatInterface
        serverUrl="http://localhost:1100"
        widgets={{
          // You can also pass widgets via props
          'another_tool': (output) => (
            <div>Another custom widget: {output.message}</div>
          )
        }}
      />
    </div>
  )
}

export default App

