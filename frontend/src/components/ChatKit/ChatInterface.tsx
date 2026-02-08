/**
 * ChatInterface component - Premium AI Chat Interface
 * Features:
 * - Dual Mode: Widget (Glassmorphism Light) & FullScreen (Dialogix AI Dark Premium)
 * - Smooth animations (Framer Motion)
 * - Thinking/Typing indicators
 * - Markdown support
 * - Task integration
 * - Chat History View
 */

'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Message, Conversation } from '@/types/chat';
import { Button } from '@/components/ui/button';
import { chatSessionManager } from '@/services/chatSessionManager';
import { chatApiService } from '@/services/chatApi';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Sparkles, Bot, User, Loader2, X, Minimize2, Maximize2, Trash2,
  MoreVertical, Plus, ExternalLink, MessageSquare, ChevronLeft, Clock,
  Search, Settings, HelpCircle, LayoutGrid, Zap, BarChart3, GraduationCap, Mic
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";

interface ChatInterfaceProps {
  userId: string;
  token: string;
  onClose: () => void;
  onTaskOperationsComplete?: () => void;
  isFullScreen?: boolean;
}

type ViewMode = 'chat' | 'history' | 'settings';

export function ChatInterface({ userId, token, onClose, onTaskOperationsComplete, isFullScreen = false }: ChatInterfaceProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<string | number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const messageIdCounter = useRef(0);

  // Initialize Token early
  useEffect(() => {
    if (token) {
      chatApiService.setToken(token);
    }
  }, [token]);

  // Persistence: Save/Load current conversation
  useEffect(() => {
    if (typeof window !== 'undefined' && currentConversationId) {
      localStorage.setItem('aura_last_convo_id', currentConversationId.toString());
    }
  }, [currentConversationId]);

  useEffect(() => {
    if (typeof window !== 'undefined' && !currentConversationId && token) {
      const savedId = localStorage.getItem('aura_last_convo_id');
      if (savedId) {
        loadConversation(savedId);
      }
    }
  }, [token]);
  const isMountedRef = useRef(true);

  // Generate unique ID
  const generateUniqueId = useCallback(() => {
    messageIdCounter.current += 1;
    return Date.now() + messageIdCounter.current;
  }, []);

  // Initialize Session
  useEffect(() => {
    let isCancelled = false;

    const initSession = async () => {
      try {
        if (chatApiService && typeof chatApiService.setToken === 'function') {
          chatApiService.setToken(token);
        }

        await chatSessionManager.initSession(userId, null);

        // Fetch conversations initially
        const fetchedConvos = await chatApiService.getConversations(userId);
        if (!isCancelled && fetchedConvos) {
          setConversations(fetchedConvos);
          if (fetchedConvos.length > 0 && !currentConversationId) {
            const mostRecent = fetchedConvos.reduce((prev, current) =>
              new Date(current.updatedAt) > new Date(prev.updatedAt) ? current : prev
            );
            loadConversation(mostRecent.id);
          }
        }
      } catch (error) {
        console.error('Failed to init session:', error);
      }
    };

    initSession();

    return () => {
      isCancelled = true;
      isMountedRef.current = false;
      chatSessionManager.endSession();
    };
  }, [token, userId]);

  // Load specific conversation
  const loadConversation = async (id: string | number) => {
    setIsLoading(true);
    try {
      const { messages: loadedMessages } = await chatApiService.getConversation(userId, id);
      if (isMountedRef.current) {
        setMessages(Array.isArray(loadedMessages) ? loadedMessages : []);
        setCurrentConversationId(id);
        chatSessionManager.updateConversation(id);
        setViewMode('chat');
      }
    } catch (e) {
      console.error("Failed to load conversation", e);
    } finally {
      setIsLoading(false);
    }
  };

  const [isListening, setIsListening] = useState(false);
  const router = useRouter();

  // Voice Input Logic
  const toggleVoiceInput = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue((prev) => prev ? `${prev} ${transcript}` : transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (e) {
      console.error('Failed to start recognition', e);
      setIsListening(false);
    }
  }, [isListening]);

  const handleCreateNewChat = () => {
    setMessages([]);
    setCurrentConversationId(null);
    localStorage.removeItem('aura_last_convo_id');
    setIsExpanded(false);
    setViewMode('chat');
  };

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (viewMode === 'chat') {
      scrollToBottom();
    }
  }, [messages, isThinking, viewMode, scrollToBottom]);

  const handleFullScreen = useCallback(() => {
    router.push('/dashboard/chat');
  }, [router]);


  // Animation for typing effect
  const typeMessage = async (fullText: string, messageId: number) => {
    const chars = fullText.split('');
    let currentText = '';

    for (let i = 0; i < chars.length; i++) {
      if (!isMountedRef.current) return;
      currentText += chars[i];

      setMessages(prev => prev.map(msg =>
        msg.id === messageId ? { ...msg, content: currentText } : msg
      ));

      // Smooth Word-by-Word feel: Variable delay
      // Space implies word end, pause slightly longer. Random jitter for realism.
      const isSpace = chars[i] === ' ';
      const delay = isSpace ? 30 : 15 + Math.random() * 10;

      await new Promise(resolve => setTimeout(resolve, delay));
    }

    setMessages(prev => prev.map(msg =>
      msg.id === messageId ? { ...msg, streaming: false } : msg
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const trimmedInput = inputValue.trim();
    setInputValue('');
    setIsLoading(true);
    setIsThinking(true);
    setViewMode('chat');

    // Add user message
    const userMessage: Message = {
      id: generateUniqueId(),
      conversationId: currentConversationId || 'new',
      userId,
      role: 'user',
      content: trimmedInput,
      createdAt: new Date(),
      status: 'sent',
      streaming: false,
    };

    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await chatApiService.sendMessage(userId, trimmedInput, currentConversationId || undefined);

      if (response && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';
        let done = false;
        let buffer = '';

        // Helper to add assistant message only once
        let assistantMsgId: number | null = null;
        const addAssistantMessage = () => {
          if (assistantMsgId !== null) return assistantMsgId;
          const newId = generateUniqueId();
          const assistantMessage: Message = {
            id: newId,
            conversationId: currentConversationId || 'new',
            userId: 'assistant',
            role: 'assistant',
            content: '',
            createdAt: new Date(),
            status: 'sent',
            streaming: true,
          };
          setMessages(prev => [...prev, assistantMessage]);
          assistantMsgId = newId;
          return newId;
        };

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            buffer += decoder.decode(value, { stream: !done });
            const lines = buffer.split('\n');

            // Keep the last partial line in the buffer
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('data: ')) {
                try {
                  const data = JSON.parse(trimmedLine.substring(6));

                  if (data.error) {
                    const detailedError = data.error;
                    console.error('SSE Error:', detailedError);
                    throw new Error(detailedError);
                  }

                  if (data.message) {
                    if (isThinking) setIsThinking(false);
                    const currentId = addAssistantMessage();
                    fullContent += data.message;
                    // Update assistant message content in real-time
                    setMessages(prev => prev.map(msg =>
                      msg.id === currentId ? { ...msg, content: fullContent } : msg
                    ));
                  }

                  if (data.conversation_id && !currentConversationId) {
                    const newId = data.conversation_id;
                    setCurrentConversationId(newId);
                    chatSessionManager.updateConversation(newId);
                    chatApiService.getConversations(userId).then(setConversations).catch(console.error);
                  }
                } catch (e) {
                  // Ignore parse errors for partial JSON or keep going
                  console.warn('Failed to parse SSE line:', trimmedLine, e);
                }
              }
            }
          }
        }

        // Finalize the message if it was created
        if (assistantMsgId !== null) {
          setMessages(prev => prev.map(msg =>
            msg.id === assistantMsgId ? { ...msg, streaming: false } : msg
          ));
        }

      } else {
        throw new Error('No response body received');
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      setIsThinking(false);
      const errorMessage = error.message || 'Sorry, I encountered an error. Please try again.';
      setMessages(prev => [...prev, {
        id: generateUniqueId(),
        conversationId: currentConversationId || 'error',
        userId: 'system',
        role: 'assistant',
        content: errorMessage,
        createdAt: new Date(),
        status: 'error',
        streaming: false
      }]);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
      setIsThinking(false);
    }
  };

  /**
   * FULL SCREEN RENDER (Dark Mode)
   */
  if (isFullScreen) {
    return (
      <div className="flex h-screen w-full bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 overflow-hidden font-sans">
        {/* Sidebar */}
        <div className="w-64 bg-white/80 backdrop-blur-xl border-r border-neutral-200/60 flex flex-col hidden md:flex shadow-sm">
          {/* Header */}
          <div className="p-6 flex items-center gap-3">
            <div className="relative">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-neutral-900">Aura AI</span>
          </div>

          {/* Nav Items */}
          <div className="flex-1 overflow-y-auto py-2 px-3 space-y-1 custom-scrollbar">
            <div className="px-3 py-2 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Menu</div>

            <button
              onClick={handleCreateNewChat}
              className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all", viewMode === 'chat' && !currentConversationId ? "bg-indigo-50 text-indigo-700" : "text-neutral-600 hover:text-indigo-700 hover:bg-indigo-50/50")}
            >
              <Plus className="h-4 w-4" /> New Chat
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={cn("w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all", viewMode === 'history' ? "bg-indigo-50 text-indigo-700" : "text-neutral-600 hover:text-indigo-700 hover:bg-indigo-50/50")}
            >
              <MessageSquare className="h-4 w-4" /> Chats
            </button>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-100">
            {/* Removed Upgrade/Profile sections as requested */}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col relative bg-white/50">
          {/* Top Navigation */}
          <div className="h-16 border-b border-neutral-100 flex items-center justify-between px-6 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <span className="hover:text-indigo-600 cursor-pointer">Version 1.0</span>
              <span className="text-neutral-300">|</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-emerald-600 font-medium">Online</span>
              </div>
            </div>

            {/* Active Chat Info (Mobile only mostly) */}
            <div className="md:hidden font-bold text-neutral-900">Aura AI</div>

            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-neutral-500 hover:text-indigo-600 hover:bg-indigo-50"
                onClick={() => setViewMode('settings')}
              >
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-hidden flex flex-col relative w-full max-w-5xl mx-auto">
            {viewMode === 'settings' ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-y-auto p-8 custom-scrollbar"
              >
                <div className="flex items-center gap-4 mb-8">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setViewMode('chat')}
                    className="text-neutral-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </Button>
                  <h2 className="text-3xl font-bold text-neutral-900">Settings</h2>
                </div>

                <div className="max-w-2xl space-y-8">
                  <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">Account</h3>
                    <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl">
                      <div className="h-12 w-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
                        {userId.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-neutral-900">User ID: {userId.substring(0, 8)}...</div>
                        <div className="text-sm text-neutral-500">Premium Plan Subscriber</div>
                      </div>
                    </div>
                  </section>

                  <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">Aura Features</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 hover:bg-neutral-50 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <Zap className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-medium text-neutral-800">High-Performance Mode</div>
                            <div className="text-xs text-neutral-500">Faster response times for critical tasks.</div>
                          </div>
                        </div>
                        <div className="h-6 w-10 bg-indigo-600 rounded-full relative">
                          <div className="absolute right-1 top-1 h-4 w-4 bg-white rounded-full" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-3 hover:bg-neutral-50 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <LayoutGrid className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-medium text-neutral-800">Advanced Task Logic</div>
                            <div className="text-xs text-neutral-500">Better task recognition and categorization.</div>
                          </div>
                        </div>
                        <div className="h-6 w-10 bg-neutral-200 rounded-full relative">
                          <div className="absolute left-1 top-1 h-4 w-4 bg-white rounded-full" />
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-4">Privacy & Data</h3>
                    <Button variant="outline" className="w-full justify-start gap-2 border-rose-100 text-rose-600 hover:bg-rose-50 hover:border-rose-200">
                      <Trash2 className="h-4 w-4" /> Clear All Conversations
                    </Button>
                  </section>
                </div>
              </motion.div>
            ) : viewMode === 'history' ? (
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <h2 className="text-3xl font-bold mb-8 text-neutral-900">Chat History</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => loadConversation(conv.id)}
                      className="group bg-white border border-neutral-200 hover:border-indigo-300 p-6 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/50"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 text-indigo-500 group-hover:text-indigo-600 transition-colors">
                          <MessageSquare className="h-5 w-5" />
                        </div>
                        <span className="text-xs text-neutral-400 font-mono">{new Date(conv.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="font-semibold text-lg line-clamp-2 mb-2 group-hover:text-indigo-700 text-neutral-800">Conversation #{conv.id}</h3>
                      <p className="text-sm text-neutral-500 line-clamp-3">
                        Resume this conversation to continue where you left off.
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-0 animate-in fade-in duration-700">
                    <div className="h-24 w-24 bg-gradient-to-tr from-violet-100 to-indigo-100 rounded-3xl flex items-center justify-center mb-6 border border-indigo-200/50 shadow-2xl shadow-indigo-100/50 backdrop-blur-sm">
                      <Bot className="h-12 w-12 text-indigo-500" />
                    </div>
                    <h2 className="text-3xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-500">Welcome back, User</h2>
                    <p className="text-neutral-500 mb-8 max-w-md text-center">I'm Aura, your premium AI assistant. How can I help you be more productive today?</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                      {[
                        { title: "Plan my week", desc: "Create a schedule based on my tasks" },
                        { title: "Debug code", desc: "Fix an issue in my React component" },
                        { title: "Write an email", desc: "Draft a professional follow-up" },
                        { title: "Brainstorm ideas", desc: "Generate creative concepts for marketing" }
                      ].map((item) => (
                        <button
                          key={item.title}
                          onClick={() => setInputValue(item.desc)}
                          className="text-left p-4 bg-white border border-neutral-200 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 transition-all group shadow-sm"
                        >
                          <h4 className="font-semibold text-sm text-neutral-800 group-hover:text-indigo-600 transition-colors">{item.title}</h4>
                          <p className="text-xs text-neutral-500 mt-1">{item.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, idx) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "group flex gap-4 max-w-3xl mx-auto",
                          msg.role === 'user' ? "flex-row-reverse" : ""
                        )}
                      >
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center shrink-0 border shadow-md mt-1",
                          msg.role === 'user' ? "bg-indigo-600 border-indigo-500" : "bg-white border-neutral-200"
                        )}>
                          {msg.role === 'user' ? (
                            <span className="text-xs font-bold text-white">JD</span>
                          ) : (
                            <Bot className="h-5 w-5 text-indigo-500" />
                          )}
                        </div>

                        <div className="flex-1 space-y-2">
                          <div className={cn(
                            "text-sm font-semibold flex items-center gap-2",
                            msg.role === 'user' ? "justify-end text-neutral-700" : "text-neutral-700"
                          )}>
                            {msg.role === 'user' ? '@johndoe' : 'Aura AI'}
                            <span className="text-[10px] font-normal text-neutral-400">{new Date(msg.createdAt!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>

                          <div className={cn(
                            "p-5 rounded-2xl text-[15px] leading-relaxed shadow-sm",
                            msg.role === 'user'
                              ? "bg-indigo-50 text-neutral-800 rounded-tr-sm border border-indigo-100"
                              : "bg-white text-neutral-700 rounded-tl-sm border border-neutral-200"
                          )}>
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3 }}
                              className="prose prose-sm max-w-none relative"
                            >
                              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                                {msg.content}
                              </ReactMarkdown>
                              {msg.streaming && (
                                <motion.span
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
                                  className="inline-block w-1.5 h-4 ml-1 bg-indigo-500 align-middle"
                                />
                              )}
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {isThinking && (
                      <div className="flex gap-4 max-w-3xl mx-auto">
                        <div className="h-10 w-10 rounded-full bg-white border border-neutral-200 flex items-center justify-center shrink-0 mt-1">
                          <Sparkles className="h-4 w-4 text-indigo-500 animate-spin" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-neutral-700 mb-2">Aura AI</div>
                          <div className="flex gap-1.5 items-center p-4 bg-white rounded-2xl rounded-tl-sm border border-neutral-200 w-fit shadow-sm">
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" />
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>
            )}

            {/* Input Area */}
            <div className="p-6 md:px-12 md:pb-8 bg-gradient-to-t from-white via-white to-transparent">
              <div className="max-w-3xl mx-auto relative bg-white rounded-2xl border border-neutral-200 focus-within:border-indigo-400 focus-within:ring-1 focus-within:ring-indigo-200 transition-all shadow-xl shadow-indigo-100/20 overflow-hidden">
                <form onSubmit={handleSubmit} className="flex flex-col">
                  <textarea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Send a message..."
                    className="w-full bg-transparent border-0 focus:ring-0 p-4 min-h-[60px] max-h-40 resize-none text-base text-neutral-800 placeholder:text-neutral-400 focus:outline-none custom-scrollbar"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    disabled={isLoading}
                  />
                  <div className="flex items-center justify-between px-3 pb-3 pt-0">
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={toggleVoiceInput}
                        className={cn(
                          "h-8 w-8 rounded-lg transition-all duration-300",
                          isListening
                            ? "bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 animate-pulse"
                            : "text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50"
                        )}
                      >
                        {isListening ? (
                          <div className="h-3 w-3 rounded-full bg-red-500 animate-ping" />
                        ) : (
                          <Mic className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <Button
                      type="submit"
                      disabled={!inputValue.trim() || isLoading}
                      className={cn(
                        "h-9 px-4 rounded-lg font-medium transition-all flex items-center gap-2",
                        inputValue.trim()
                          ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200"
                          : "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                      )}
                    >
                      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Send <Send className="h-3 w-3" /></>}
                    </Button>
                  </div>
                </form>
              </div>
              <p className="text-center text-[10px] text-neutral-400 mt-4">
                Aura AI can make mistakes. Consider checking important information.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /**
   * WIDGET RENDER (Light Mode - Glassmorphism)
   */
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        height: isExpanded ? '85vh' : '540px',
        width: isExpanded ? '90vw' : '400px',
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        "flex flex-col overflow-hidden bg-white/80 backdrop-blur-xl border border-white/20 fixed bottom-4 right-20 z-[60] shadow-2xl rounded-3xl ring-1 ring-black/5",
        isExpanded ? "right-1/2 translate-x-1/2 bottom-1/2 translate-y-1/2 z-[100]" : ""
      )}
    >
      {/* Premium Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shrink-0">
        <div className="flex items-center gap-3">
          {viewMode === 'history' && (
            <Button variant="ghost" size="icon" onClick={() => setViewMode('chat')} className="text-white/80 hover:bg-white/20 -ml-2 rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md border border-white/10">
            <Sparkles className="h-5 w-5 text-yellow-200 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-lg leading-tight">Aura AI</h3>
            <p className="text-xs text-indigo-100 font-medium opacity-80">{viewMode === 'history' ? 'Conversation History' : 'Premium Assistant'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-white/80 hover:bg-white/20 hover:text-white rounded-full">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuPortal>
              <DropdownMenuContent align="end" className="w-48 bg-white/95 backdrop-blur-xl border-white/30 shadow-2xl rounded-xl z-[9999]" sideOffset={8}>
                <DropdownMenuLabel className="text-indigo-600 font-semibold">Options</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-indigo-100" />
                <DropdownMenuItem onClick={handleCreateNewChat} className="cursor-pointer gap-2 hover:bg-indigo-50 focus:bg-indigo-50">
                  <Plus className="h-4 w-4 text-indigo-500" /> New Chat
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setViewMode('history')} className="cursor-pointer gap-2 hover:bg-indigo-50 focus:bg-indigo-50">
                  <MessageSquare className="h-4 w-4 text-indigo-500" /> Conversations
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleFullScreen} className="cursor-pointer gap-2 hover:bg-indigo-50 focus:bg-indigo-50">
                  <ExternalLink className="h-4 w-4 text-indigo-500" /> Full Screen
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenuPortal>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={() => setIsExpanded(!isExpanded)} className="text-white/80 hover:bg-white/20 hover:text-white rounded-full">
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white/80 hover:bg-white/20 hover:text-white rounded-full">
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'history' ? (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-indigo-100">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-400">
              <MessageSquare className="h-12 w-12 mb-2 opacity-20" />
              <p>No conversations yet</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => loadConversation(conv.id)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl border transition-all duration-200 group relative overflow-hidden",
                  currentConversationId === conv.id
                    ? "bg-indigo-50 border-indigo-200 shadow-sm"
                    : "bg-white border-neutral-100 hover:border-indigo-100 hover:shadow-md"
                )}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-neutral-700 group-hover:text-indigo-600 transition-colors">Conversation #{conv.id}</span>
                  <span className="text-[10px] bg-neutral-100 px-2 py-1 rounded-full text-neutral-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(conv.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        /* Messages Area */
        <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-indigo-100 scrollbar-track-transparent">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 opacity-70">
              <div className="h-20 w-20 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-full flex items-center justify-center mb-4 animate-bounce-slow">
                <Bot className="h-10 w-10 text-indigo-500" />
              </div>
              <h4 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-600">
                How can I assist you today?
              </h4>
              <div className="grid grid-cols-1 gap-2 w-full max-w-xs">
                {['Plan my day', 'Create a detailed task', 'Suggest properties'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInputValue(suggestion)}
                    className="px-4 py-2 text-sm bg-white border border-indigo-100 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all text-indigo-600 font-medium"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                key={msg.id}
                className={cn(
                  "flex gap-3 max-w-[90%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}
              >
                <div className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center shrink-0 shadow-sm border",
                  msg.role === 'user' ? "bg-indigo-600 border-indigo-500" : "bg-white border-neutral-100"
                )}>
                  {msg.role === 'user' ? <User className="h-5 w-5 text-white" /> : <Bot className="h-5 w-5 text-indigo-600" />}
                </div>

                <div className={cn(
                  "p-3 rounded-2xl shadow-sm border text-sm leading-relaxed",
                  msg.role === 'user'
                    ? "bg-indigo-600 text-white border-indigo-500 rounded-tr-sm"
                    : "bg-white text-neutral-800 border-neutral-100 rounded-tl-sm"
                )}>
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="prose prose-sm max-w-none dark:prose-invert relative"
                  >
                    <ReactMarkdown>
                      {msg.content}
                    </ReactMarkdown>
                    {msg.streaming && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
                        className="inline-block w-1.5 h-4 ml-1 bg-white align-middle"
                      />
                    )}
                  </motion.div>
                </div>
              </motion.div>
            ))
          )}

          {/* Thinking Indicator */}
          <AnimatePresence>
            {isThinking && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex gap-3 mr-auto max-w-[80%]"
              >
                <div className="h-8 w-8 rounded-full bg-white border border-neutral-100 flex items-center justify-center shrink-0 shadow-sm">
                  <Sparkles className="h-4 w-4 text-indigo-500 animate-spin" />
                </div>
                <div className="bg-white/80 p-3 rounded-2xl rounded-tl-sm border border-neutral-200/50 shadow-sm flex items-center gap-1.5">
                  <motion.div className="h-2 w-2 bg-indigo-400 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6 }} />
                  <motion.div className="h-2 w-2 bg-indigo-400 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                  <motion.div className="h-2 w-2 bg-indigo-400 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                  <span className="text-xs text-indigo-400 font-medium ml-1">Thinking...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Area (Always shown) */}
      <div className="p-4 bg-white/90 backdrop-blur border-t border-neutral-100">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-2 p-2 bg-neutral-50 border border-neutral-200 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100 rounded-2xl transition-all">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleVoiceInput}
            className={cn(
              "h-9 w-9 rounded-xl transition-all duration-300 shrink-0",
              isListening
                ? "bg-red-50 text-red-500 animate-pulse"
                : "text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50"
            )}
          >
            <Mic className={cn("h-5 w-5", isListening && "animate-bounce")} />
          </Button>
          <input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={viewMode === 'history' ? "Start a new chat..." : "Ask Aura anything..."}
            className="flex-1 bg-transparent border-0 focus:ring-0 p-2 min-h-[44px] max-h-32 resize-none text-sm font-medium placeholder:text-neutral-400 focus:outline-none"
            disabled={isLoading}
            onFocus={() => {
              if (viewMode === 'history') {
                handleCreateNewChat();
              }
            }}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!inputValue.trim() || isLoading}
            className={cn(
              "rounded-xl h-10 w-10 transition-all duration-300 shrink-0",
              inputValue.trim()
                ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 scale-100"
                : "bg-neutral-200 text-neutral-400 scale-90"
            )}
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </Button>
        </form>
        <div className="text-[10px] text-center text-neutral-400 mt-2 font-medium">
          Powered by OpenAI • AI can make mistakes
        </div>
      </div>
    </motion.div>
  );
}
