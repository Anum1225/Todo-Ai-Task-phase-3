/**
 * ChatWidget component - Floating chat widget positioned in bottom-right corner
 * Implements the floating chat widget as specified in the requirements
 */

'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useChatWidget } from '@/contexts/ChatWidgetContext';
import { useChatAuth } from '@/hooks/useChatAuth';
import { ChatInterface } from './ChatInterface';
import { Button } from '@/components/ui/button';
import { ResponsiveChatWrapper } from './ResponsiveChatWrapper';
import ChatErrorBoundary from './ChatErrorBoundary';
import { analyticsTracker } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { MessageSquare } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';

/** Routes where the chat widget should never be shown */
const HIDDEN_WIDGET_ROUTES = ['/signin', '/signup'] as const;

export function ChatWidget() {
  const pathname = usePathname();
  const { state, setOpen } = useChatWidget();
  const { isAuthenticated, userId, token } = useChatAuth();

  // Use pathname from router, fallback to window.location for client (usePathname can be null during hydration)
  const currentPath =
    pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '');

  // Track session events - must be called on every render to maintain hook order
  useEffect(() => {
    if (userId) {
      analyticsTracker.setUserId(userId);
    }
  }, [userId]);

  // Hide widget if user is not authenticated (landing, signin, signup, etc.)
  if (!isAuthenticated || !userId) {
    return null;
  }

  // Hide widget on chatbot page (user is already in full chatbot view)
  if (currentPath.startsWith('/chatbot/') || currentPath.startsWith('/dashboard/chat')) {
    return null;
  }

  // Hide widget on auth pages (signin, signup) even if somehow authenticated
  if (HIDDEN_WIDGET_ROUTES.some((route) => currentPath.startsWith(route))) {
    return null;
  }

  const handleOpenChat = () => {
    console.log("Chat opened")
    setOpen(true);
    analyticsTracker.track('widget_opened', { userId });
  };

  const handleCloseChat = () => {
    setOpen(false);
    analyticsTracker.track('widget_closed', { userId });
  };

  return (
    <>
      {/* Floating chat button - Premium Design */}
      {!state.isOpen && (
        <button
          onClick={handleOpenChat}
          className={cn(
            "fixed bottom-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 group",
            state.position.includes('right') ? 'right-6' : 'left-6',
            "bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 text-white"
          )}
          aria-label="Open chat"
        >
          {/* Animated pulse ring */}
          <span className="absolute inset-0 rounded-2xl bg-violet-400 animate-ping opacity-20" />

          {/* Glow effect */}
          <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-400/30 to-blue-400/30 blur-xl opacity-60 group-hover:opacity-100 transition-opacity" />

          {/* Inner hover overlay */}
          <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Icon with animation */}
          <div className="relative z-10 p-1.5 bg-white/20 rounded-xl backdrop-blur-sm border border-white/20">
            <MessageSquare className="h-5 w-5 animate-bounce" style={{ animationDuration: '2s' }} />
          </div>

          {/* Text */}
          <span className="relative z-10 font-semibold text-sm tracking-wide">Ask Aura AI</span>

          {/* Unread badge */}
          {state.unreadCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white shadow-lg animate-pulse">
              {state.unreadCount}
            </span>
          )}
        </button>
      )}


      {/* Chat Interface - only show when open */}
      <AnimatePresence>
        {state.isOpen && (
          <div className={cn(
            "fixed z-[9999] transition-all duration-500",
            state.position.includes('right') ? 'right-20' : 'left-6',
            "bottom-4"
          )}>
            <ChatErrorBoundary>
              {userId && token && (
                <ChatInterface
                  userId={userId}
                  token={token}
                  onClose={handleCloseChat}
                  onTaskOperationsComplete={() => {
                    console.log('Dispatching refreshTasks event from ChatWidget');
                    window.dispatchEvent(new CustomEvent('refreshTasks'));
                  }}
                />
              )}
            </ChatErrorBoundary>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}