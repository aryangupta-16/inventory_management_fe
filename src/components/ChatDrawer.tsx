'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ArrowLeft } from 'lucide-react';
import { formatDateTime } from '@/utils/helpers';
import { StreamingText } from './StreamingText';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type LocalMessage = {
  id: string;
  senderName: string;
  content: string;
  timestamp: string;
  isOwn?: boolean;
  isStreaming?: boolean;
};

type LocalConversation = {
  id: string;
  name: string;
  lastMessage?: string;
  unreadCount?: number;
};

export const ChatDrawer: React.FC<ChatDrawerProps> = ({ isOpen, onClose }) => {
  const [selectedConversationId, setSelectedConversationId] = useState<string>('demo');
  const [conversations, setConversations] = useState<LocalConversation[]>([
    { id: 'demo', name: 'Demo Chat', lastMessage: 'Welcome to the demo chat!' },
  ]);
  const [messages, setMessages] = useState<LocalMessage[]>([
    {
      id: 'm1',
      senderName: 'Assistant',
      content: 'Hi! This is a demo chat. Type something below to see it appear here.',
      timestamp: new Date().toISOString(),
      isOwn: false,
    },
  ]);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // No data fetching – UI-only demo

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    const content = messageInput.trim();
    if (!content || !selectedConversationId) return;

    const userMsg: LocalMessage = {
      id: `u-${Date.now()}`,
      senderName: 'You',
      content,
      timestamp: new Date().toISOString(),
      isOwn: true,
    };

    // Add user message
    setMessages((prev) => [...prev, userMsg]);
    setMessageInput('');

    // Update conversation preview
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedConversationId ? { ...c, lastMessage: content } : c
      )
    );

    // Add a demo assistant reply with streaming effect
    const botMsg: LocalMessage = {
      id: `b-${Date.now()}`,
      senderName: 'Assistant',
      content: "(Demo reply) We'll integrate real APIs later.",
      timestamp: new Date().toISOString(),
      isOwn: false,
      isStreaming: true,
    };
    setMessages((prev) => [...prev, botMsg]);
    setConversations((prev) =>
      prev.map((c) => (c.id === selectedConversationId ? { ...c, lastMessage: botMsg.content } : c))
    );

    // Stop streaming after the typewriter animation finishes
    const typewriterSpeedMs = 50; // must match StreamingText default speed
    const safetyBufferMs = 200;
    const stopAfter = botMsg.content.length * typewriterSpeedMs + safetyBufferMs;
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === botMsg.id ? { ...m, isStreaming: false } : m))
      );
    }, stopAfter);
  };

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
  };

  const handleBack = () => {
    setSelectedConversationId('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full sm:w-96 bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
              {selectedConversationId && (
                <button
                  onClick={handleBack}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                </button>
              )}
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {selectedConversationId ? 'Chat' : 'Conversations'}
              </h2>
            </div>

            {/* Content */}
            {!selectedConversationId ? (
              // Conversations list
              <div className="flex-1 overflow-y-auto">
                {conversations.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    No conversations yet
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => handleSelectConversation(conv.id)}
                      className="w-full p-4 border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{conv.name}</h3>
                        {conv.unreadCount && conv.unreadCount > 0 && (
                          <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      {conv.lastMessage && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                          {conv.lastMessage}
                        </p>
                      )}
                    </button>
                  ))
                )}
              </div>
            ) : (
              // Messages view
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-lg p-3 ${
                          msg.isOwn
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                        }`}
                      >
                        {!msg.isOwn && (
                          <p className="text-xs font-semibold mb-1 opacity-75">{msg.senderName}</p>
                        )}
                        {!msg.isOwn && msg.isStreaming ? (
                          <StreamingText
                            text={msg.content}
                            isStreaming
                            className="text-sm whitespace-pre-wrap"
                          />
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        )}
                        <p className="text-xs mt-1 opacity-75">
                          {formatDateTime(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message input */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={handleSendMessage}
                      className="p-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-shadow"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
