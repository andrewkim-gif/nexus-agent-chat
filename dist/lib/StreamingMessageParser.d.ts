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
export type ActionType = 'file' | 'shell' | 'wallet_connect';
export interface FileAction {
    type: 'file';
    filePath: string;
    content: string;
}
export interface ShellAction {
    type: 'shell';
    content: string;
}
export interface WalletConnectAction {
    type: 'wallet_connect';
    action: string;
    content: string;
}
export type AraAction = FileAction | ShellAction | WalletConnectAction;
export interface AraArtifactData {
    id: string;
    title: string;
}
export interface ArtifactCallbackData extends AraArtifactData {
    messageId: string;
}
export interface ActionCallbackData {
    artifactId: string;
    messageId: string;
    actionId: string;
    action: AraAction;
}
export type ArtifactCallback = (data: ArtifactCallbackData) => void;
export type ActionCallback = (data: ActionCallbackData) => void;
export interface ParserCallbacks {
    onArtifactOpen?: ArtifactCallback;
    onArtifactClose?: ArtifactCallback;
    onActionOpen?: ActionCallback;
    onActionClose?: ActionCallback;
}
export interface StreamingMessageParserOptions {
    callbacks?: ParserCallbacks;
    logger?: (message: string, level?: 'log' | 'warn' | 'error') => void;
}
export declare class StreamingMessageParser {
    private _messages;
    private _options;
    private logger;
    constructor(options?: StreamingMessageParserOptions);
    /**
     * Parse FULL accumulated content and extract artifacts/actions
     * Returns the text content with artifact tags removed
     */
    parse(messageId: string, input: string): string;
    reset(): void;
    private _parseActionTag;
    private _extractAttribute;
}
//# sourceMappingURL=StreamingMessageParser.d.ts.map