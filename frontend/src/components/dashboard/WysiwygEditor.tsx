'use client';

import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import { Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Dynamic import for ReactQuill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill-new'), {
    ssr: false,
    loading: () => <div className="h-40 w-full animate-pulse bg-neutral-100 rounded-md" />,
});

import 'react-quill-new/dist/quill.snow.css';

interface WysiwygEditorProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    onAiRefine?: () => void;
    isAiLoading?: boolean;
}

export function WysiwygEditor({
    id,
    value,
    onChange,
    placeholder = 'Start typing...',
    disabled = false,
    className,
    onAiRefine,
    isAiLoading = false,
}: WysiwygEditorProps) {

    const modules = useMemo(() => ({
        toolbar: [
            [{ 'header': [1, 2, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['clean']
        ],
    }), []);

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'list'
    ];

    return (
        <div className={cn("relative flex flex-col gap-2", className)}>
            <div className={cn(
                "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden shadow-sm transition-all focus-within:ring-2 focus-within:ring-indigo-100 dark:focus-within:ring-indigo-900/30",
                disabled && "opacity-60 pointer-events-none"
            )}>
                {/* AI Refine Button - Floating or Integrated */}
                {onAiRefine && (
                    <div className="flex justify-end px-2 py-1 bg-neutral-50 dark:bg-neutral-900/50 border-b border-neutral-100 dark:border-neutral-800">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={onAiRefine}
                            disabled={disabled || isAiLoading}
                            className="h-7 text-xs gap-1.5 text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                        >
                            {isAiLoading ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                                <Sparkles className="h-3 w-3" />
                            )}
                            Aura AI Refine
                        </Button>
                    </div>
                )}

                <ReactQuill
                    theme="snow"
                    id={id}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    modules={modules}
                    formats={formats}
                    readOnly={disabled}
                    className="react-quill-custom min-h-[150px]"
                />
            </div>

            <style jsx global>{`
                .react-quill-custom .ql-container {
                    border: none !important;
                    font-size: 0.95rem;
                    font-family: inherit;
                }
                .react-quill-custom .ql-toolbar {
                    border: none !important;
                    border-bottom: 1px solid #e5e5e5 !important;
                    background-color: #f9fafb;
                    border-top-left-radius: 0.75rem;
                    border-top-right-radius: 0.75rem;
                }
                .dark .react-quill-custom .ql-toolbar {
                    background-color: rgba(30, 30, 30, 0.5);
                    border-bottom: 1px solid #333 !important;
                }
                .dark .react-quill-custom .ql-editor {
                    color: #e5e5e5;
                }
                .dark .react-quill-custom .ql-stroke {
                    stroke: #a3a3a3 !important;
                }
                .dark .react-quill-custom .ql-fill {
                    fill: #a3a3a3 !important;
                }
                .react-quill-custom .ql-editor {
                    min-height: 120px;
                    padding: 1rem;
                }
                .react-quill-custom .ql-editor.ql-blank::before {
                    font-style: normal;
                    color: #9ca3af;
                }
            `}</style>
        </div>
    );
}

export default WysiwygEditor;
