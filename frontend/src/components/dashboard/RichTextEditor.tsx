'use client';

import React, { useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Bold, Italic, List, Heading1, Heading2, Sparkles, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RichTextEditorProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    id?: string;
    disabled?: boolean;
    onAiRefine?: () => void;
}

export function RichTextEditor({
    value,
    onChange,
    placeholder,
    id,
    disabled,
    onAiRefine
}: RichTextEditorProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const applyFormat = useCallback((prefix: string, suffix: string = '', defaultText: string = '') => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selection = value.substring(start, end);
        const before = value.substring(0, start);
        const after = value.substring(end);

        const insertedText = selection || defaultText;
        const newValue = `${before}${prefix}${insertedText}${suffix}${after}`;

        onChange(newValue);

        // Reset focus and selection
        setTimeout(() => {
            textarea.focus();
            const newCursorStart = start + prefix.length;
            const newCursorEnd = newCursorStart + insertedText.length;
            textarea.setSelectionRange(newCursorStart, newCursorEnd);
        }, 0);
    }, [value, onChange]);

    const insertLinePrefix = useCallback((prefix: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const before = value.substring(0, start);
        // Find the start of the current line
        const lastNewline = before.lastIndexOf('\n');
        const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;

        const lineBeforePosition = value.substring(0, lineStart);
        const lineAfterPosition = value.substring(lineStart);

        const newValue = `${lineBeforePosition}${prefix}${lineAfterPosition}`;
        onChange(newValue);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + prefix.length, start + prefix.length);
        }, 0);
    }, [value, onChange]);

    return (
        <div className={cn(
            "group border-2 border-neutral-200 rounded-2xl overflow-hidden focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-100 transition-all duration-300 bg-white shadow-sm hover:shadow-md",
            disabled && "opacity-60 cursor-not-allowed"
        )}>
            {/* Premium Toolbar */}
            <div className="flex items-center justify-between p-2 bg-neutral-50/80 border-b border-neutral-100 backdrop-blur-sm">
                <div className="flex items-center gap-1">
                    <ToolbarButton
                        onClick={() => applyFormat('**', '**', 'bold text')}
                        icon={<Bold className="h-4 w-4" />}
                        title="Bold"
                        disabled={disabled}
                    />
                    <ToolbarButton
                        onClick={() => applyFormat('_', '_', 'italic text')}
                        icon={<Italic className="h-4 w-4" />}
                        title="Italic"
                        disabled={disabled}
                    />
                    <div className="w-px h-5 bg-neutral-200 mx-1" />
                    <ToolbarButton
                        onClick={() => insertLinePrefix('# ')}
                        icon={<Heading1 className="h-4 w-4" />}
                        title="Heading 1"
                        disabled={disabled}
                    />
                    <ToolbarButton
                        onClick={() => insertLinePrefix('## ')}
                        icon={<Heading2 className="h-4 w-4" />}
                        title="Heading 2"
                        disabled={disabled}
                    />
                    <div className="w-px h-5 bg-neutral-200 mx-1" />
                    <ToolbarButton
                        onClick={() => insertLinePrefix('- ')}
                        icon={<List className="h-4 w-4" />}
                        title="Bullet List"
                        disabled={disabled}
                    />
                </div>

                {onAiRefine && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onAiRefine}
                        disabled={disabled}
                        className="h-8 gap-2 text-violet-600 hover:text-violet-700 hover:bg-violet-50 rounded-xl font-semibold border border-violet-100/50"
                    >
                        <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                        <span className="text-xs">Aura AI</span>
                    </Button>
                )}
            </div>

            <textarea
                ref={textareaRef}
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        const form = e.currentTarget.closest('form');
                        if (form) {
                            form.requestSubmit();
                        }
                    }
                }}
                placeholder={placeholder}
                disabled={disabled}
                className="w-full min-h-[60px] p-4 text-sm bg-transparent border-0 focus:ring-0 resize-y text-neutral-800 placeholder:text-neutral-400 font-medium leading-relaxed"
            />

            <div className="px-4 py-2 bg-neutral-50/50 border-t border-neutral-100 flex justify-between items-center">
                <span className="text-[10px] text-neutral-400 font-medium">✨ Markdown Supported</span>
                <span className="text-[10px] text-neutral-400 font-medium">{value.length} characters</span>
            </div>
        </div>
    );
}

function ToolbarButton({
    onClick,
    icon,
    title,
    disabled
}: {
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    disabled?: boolean
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="p-2 text-neutral-500 hover:text-violet-600 hover:bg-white rounded-xl border border-transparent hover:border-violet-100 hover:shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            title={title}
        >
            {icon}
        </button>
    );
}
