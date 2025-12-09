# nexus-agent-chat

Reusable chat interface component for Ara Browser with LangGraph integration.

## Installation

```bash
npm install nexus-agent-chat
```

## Features

- 🚀 LangGraph WebSocket integration
- 🎨 Customizable widget system
- 📝 Markdown support
- 🔌 Type-safe API
- 🎯 Flexible widget registration
- 🎭 Default widgets included

## Quick Start

```typescript
import { ChatInterface } from 'nexus-agent-chat'
import 'nexus-agent-chat/styles'

function App() {
  return (
    <ChatInterface
      serverUrl="http://localhost:1100"
      onMessage={(msg) => console.log(msg)}
    />
  )
}
```

## Widget System

### Register Custom Widgets

```typescript
import { registerWidget } from 'nexus-agent-chat'

registerWidget('my_tool', (toolOutput) => {
  return <MyCustomWidget data={toolOutput} />
})
```

### Pass Widgets via Props

```typescript
<ChatInterface
  serverUrl="http://localhost:1100"
  widgets={{
    'my_tool': (output) => <MyWidget data={output} />
  }}
/>
```

### Default Widgets

The package includes default widgets for common tools:
- `bash_command` - Terminal output display
- `write_file` - File creation notification
- Generic success messages

## Documentation

See [docs/chat-package](../../docs/chat-package/) for detailed documentation:

- [Implementation Plan](../../docs/chat-package/CHAT_PACKAGE_IMPLEMENTATION.md)
- [Technical Specification](../../docs/chat-package/CHAT_PACKAGE_TECHNICAL_SPEC.md)
- [Widget System](../../docs/chat-package/CHAT_PACKAGE_WIDGET_SYSTEM.md)
- [Quick Start Guide](../../docs/chat-package/CHAT_PACKAGE_QUICK_START.md)

## Advanced Usage

### Using the Hook Directly

```typescript
import { useChat, MessageList, MessageInput } from 'nexus-agent-chat'

function CustomChat() {
  const { events, sendMessage, isProcessing } = useChat({
    serverUrl: 'http://localhost:1100'
  })

  return (
    <div>
      <MessageList events={events} />
      <MessageInput onSubmit={sendMessage} loading={isProcessing} />
    </div>
  )
}
```

### Examples

See the `examples/` directory for more usage examples:
- `basic.tsx` - Basic usage
- `with-custom-widgets.tsx` - Custom widgets example
- `with-hook.tsx` - Using the hook directly

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Development mode (watch)
npm run dev
```

## API Reference

### Components

- `ChatInterface` - Main chat component
- `MessageList` - Message list display
- `MessageInput` - Input component
- `EventCard` - Event card component

### Hooks

- `useChat` - Main chat hook
- `useAutoScroll` - Auto-scroll hook

### Library

- `LangGraphClient` - WebSocket client
- `StreamingMessageParser` - Message parser
- `widgetRegistry` - Widget registry
- `registerWidget` - Register custom widget

## License

MIT

