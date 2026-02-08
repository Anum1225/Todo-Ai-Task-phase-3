'use client';

import React, { useEffect, useState } from 'react';
import { ChatInterface } from '@/components/ChatKit/ChatInterface';
import { useAuthStore } from '@/store/auth-store';

export default function ChatPage() {
    const { user, token } = useAuthStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    if (!user || !token) {
        return (
            <div className="flex items-center justify-center h-screen w-screen bg-[#111111] text-white">
                <div className="text-center text-neutral-500">
                    <p>Please log in to use the chat.</p>
                </div>
            </div>
        );
    }

    // Direct render without wrappers, ChatInterface handles layout
    return (
        <ChatInterface
            userId={user.id}
            token={token}
            onClose={() => { }}
            isFullScreen={true}
        />
    );
}
