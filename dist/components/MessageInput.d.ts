/**
 * MessageInput - Chat input component
 */
export interface MessageInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: (message: string) => void;
    onAbort?: () => void;
    disabled?: boolean;
    loading?: boolean;
    placeholder?: string;
    className?: string;
}
export declare function MessageInput({ value, onChange, onSubmit, onAbort, disabled, loading, placeholder, className }: MessageInputProps): import("react/jsx-runtime").JSX.Element;
//# sourceMappingURL=MessageInput.d.ts.map