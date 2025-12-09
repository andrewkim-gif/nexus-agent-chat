/**
 * StreamingMessageParser - Parses araArtifact tags from LLM streaming output
 *
 * Based on bolt.new's message-parser pattern:
 * - LLM outputs <araArtifact> tags in text stream
 * - Parser extracts file/shell actions from <araAction> tags
 * - Callbacks notify when actions are ready for execution
 *
 * CRITICAL: This parser is designed for streaming where each call receives
 * the FULL accumulated content (not incremental chunks).
 * It tracks which actions have already been processed to avoid duplicates.
 */

const ARTIFACT_TAG_OPEN = '<araArtifact'
const ARTIFACT_TAG_CLOSE = '</araArtifact>'
const ARTIFACT_ACTION_TAG_OPEN = '<araAction'
const ARTIFACT_ACTION_TAG_CLOSE = '</araAction>'

export type ActionType = 'file' | 'shell' | 'wallet_connect'

export interface FileAction {
  type: 'file'
  filePath: string
  content: string
}

export interface ShellAction {
  type: 'shell'
  content: string
}

export interface WalletConnectAction {
  type: 'wallet_connect'
  action: string  // 'qr_login', 'disconnect', etc.
  content: string
}

export type AraAction = FileAction | ShellAction | WalletConnectAction

export interface AraArtifactData {
  id: string
  title: string
}

export interface ArtifactCallbackData extends AraArtifactData {
  messageId: string
}

export interface ActionCallbackData {
  artifactId: string
  messageId: string
  actionId: string
  action: AraAction
}

export type ArtifactCallback = (data: ArtifactCallbackData) => void
export type ActionCallback = (data: ActionCallbackData) => void

export interface ParserCallbacks {
  onArtifactOpen?: ArtifactCallback
  onArtifactClose?: ArtifactCallback
  onActionOpen?: ActionCallback
  onActionClose?: ActionCallback
}

interface AraActionData {
  type?: ActionType
  filePath?: string
  content: string
  action?: string
}

export interface StreamingMessageParserOptions {
  callbacks?: ParserCallbacks
  logger?: (message: string, level?: 'log' | 'warn' | 'error') => void
}

interface MessageState {
  completedActionIds: Set<string>
  openedArtifactIds: Set<string>
  closedArtifactIds: Set<string>
}

export class StreamingMessageParser {
  private _messages = new Map<string, MessageState>()
  private _options: StreamingMessageParserOptions
  private logger: (message: string, level?: 'log' | 'warn' | 'error') => void

  constructor(options: StreamingMessageParserOptions = {}) {
    this._options = options
    this.logger = options.logger || ((msg, level = 'log') => {
      if (level === 'error') console.error(msg)
      else if (level === 'warn') console.warn(msg)
      else console.log(msg)
    })
  }

  /**
   * Parse FULL accumulated content and extract artifacts/actions
   * Returns the text content with artifact tags removed
   */
  parse(messageId: string, input: string): string {
    let state = this._messages.get(messageId)

    if (!state) {
      state = {
        completedActionIds: new Set(),
        openedArtifactIds: new Set(),
        closedArtifactIds: new Set()
      }
      this._messages.set(messageId, state)
    }

    let output = ''
    let i = 0
    let insideArtifact = false
    let insideAction = false
    let currentArtifact: AraArtifactData | undefined
    let currentAction: AraActionData = { content: '' }
    let actionId = 0

    while (i < input.length) {
      if (insideArtifact) {
        if (currentArtifact === undefined) {
          this.logger('[StreamingMessageParser] Artifact not initialized', 'error')
          break
        }

        if (insideAction) {
          const closeIndex = input.indexOf(ARTIFACT_ACTION_TAG_CLOSE, i)

          if (closeIndex !== -1) {
            currentAction.content += input.slice(i, closeIndex)
            let content = currentAction.content.trim()

            if (currentAction.type === 'file') {
              content += '\n'
            }

            currentAction.content = content

            const uniqueActionId = `${currentArtifact.id}-action-${actionId - 1}`

            if (!state.completedActionIds.has(uniqueActionId)) {
              state.completedActionIds.add(uniqueActionId)
              this._options.callbacks?.onActionClose?.({
                artifactId: currentArtifact.id,
                messageId,
                actionId: String(actionId - 1),
                action: currentAction as AraAction
              })
            }

            insideAction = false
            currentAction = { content: '' }
            i = closeIndex + ARTIFACT_ACTION_TAG_CLOSE.length
          } else {
            currentAction.content += input.slice(i)
            break
          }
        } else {
          const actionOpenIndex = input.indexOf(ARTIFACT_ACTION_TAG_OPEN, i)
          const artifactCloseIndex = input.indexOf(ARTIFACT_TAG_CLOSE, i)

          if (actionOpenIndex !== -1 && (artifactCloseIndex === -1 || actionOpenIndex < artifactCloseIndex)) {
            const actionEndIndex = input.indexOf('>', actionOpenIndex)

            if (actionEndIndex !== -1) {
              insideAction = true
              currentAction = this._parseActionTag(input, actionOpenIndex, actionEndIndex)

              const uniqueActionId = `${currentArtifact.id}-action-${actionId}`

              if (!state.completedActionIds.has(uniqueActionId + '-opened')) {
                state.completedActionIds.add(uniqueActionId + '-opened')
                this._options.callbacks?.onActionOpen?.({
                  artifactId: currentArtifact.id,
                  messageId,
                  actionId: String(actionId),
                  action: currentAction as AraAction
                })
              }

              actionId++
              i = actionEndIndex + 1
            } else {
              break
            }
          } else if (artifactCloseIndex !== -1) {
            if (!state.closedArtifactIds.has(currentArtifact.id)) {
              state.closedArtifactIds.add(currentArtifact.id)
              this._options.callbacks?.onArtifactClose?.({ messageId, ...currentArtifact })
            }

            insideArtifact = false
            currentArtifact = undefined
            i = artifactCloseIndex + ARTIFACT_TAG_CLOSE.length
          } else {
            break
          }
        }
      } else if (input[i] === '<' && input[i + 1] !== '/') {
        let j = i
        let potentialTag = ''

        while (j < input.length && potentialTag.length < ARTIFACT_TAG_OPEN.length) {
          potentialTag += input[j]

          if (potentialTag === ARTIFACT_TAG_OPEN) {
            const nextChar = input[j + 1]

            if (nextChar && nextChar !== '>' && nextChar !== ' ') {
              output += input.slice(i, j + 1)
              i = j + 1
              break
            }

            const openTagEnd = input.indexOf('>', j)

            if (openTagEnd !== -1) {
              const artifactTag = input.slice(i, openTagEnd + 1)
              const artifactTitle = this._extractAttribute(artifactTag, 'title') as string
              const artifactId = this._extractAttribute(artifactTag, 'id') as string

              if (!artifactTitle) {
                this.logger('[StreamingMessageParser] Artifact title missing', 'warn')
              }

              if (!artifactId) {
                this.logger('[StreamingMessageParser] Artifact id missing', 'warn')
              }

              insideArtifact = true
              currentArtifact = { id: artifactId, title: artifactTitle }

              if (!state.openedArtifactIds.has(artifactId)) {
                state.openedArtifactIds.add(artifactId)
                this._options.callbacks?.onArtifactOpen?.({ messageId, ...currentArtifact })
              }

              i = openTagEnd + 1
            } else {
              output += input.slice(i)
              i = input.length
            }

            break
          } else if (!ARTIFACT_TAG_OPEN.startsWith(potentialTag)) {
            output += input.slice(i, j + 1)
            i = j + 1
            break
          }

          j++
        }

        if (j === input.length && ARTIFACT_TAG_OPEN.startsWith(potentialTag)) {
          break
        }
      } else {
        output += input[i]
        i++
      }
    }

    return output
  }

  reset(): void {
    this._messages.clear()
  }

  private _parseActionTag(input: string, actionOpenIndex: number, actionEndIndex: number): AraActionData {
    const actionTag = input.slice(actionOpenIndex, actionEndIndex + 1)
    const actionType = this._extractAttribute(actionTag, 'type') as ActionType

    const actionAttributes: AraActionData = {
      type: actionType,
      content: ''
    }

    if (actionType === 'file') {
      const filePath = this._extractAttribute(actionTag, 'filePath') as string

      if (!filePath) {
        this.logger('[StreamingMessageParser] File path not specified', 'warn')
      }

      actionAttributes.filePath = filePath
    } else if (actionType === 'wallet_connect') {
      const walletAction = this._extractAttribute(actionTag, 'action') as string
      actionAttributes.action = walletAction || 'qr_login'
    } else if (actionType !== 'shell') {
      this.logger(`[StreamingMessageParser] Unknown action type '${actionType}'`, 'warn')
    }

    return actionAttributes
  }

  private _extractAttribute(tag: string, attributeName: string): string | undefined {
    const match = tag.match(new RegExp(`${attributeName}="([^"]*)"`, 'i'))
    return match ? match[1] : undefined
  }
}

