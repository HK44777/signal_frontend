'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Avatar from '../ui/Avatar';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

const formatTime = (dateString: string) => {
  if (!dateString) return '';
  const normalizedStr = dateString.endsWith('Z') ? dateString : dateString + 'Z';
  const date = new Date(normalizedStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatSearchSidebar({ conversationId, onClose }: { conversationId: number, onClose: () => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [messageResults, setMessageResults] = useState<any[]>([]);
  const [searchingMessages, setSearchingMessages] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    // Focus the input when opened
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setMessageResults([]);
      return;
    }
    
    setSearchingMessages(true);
    const timeoutId = setTimeout(() => {
      api.searchMessages(searchQuery.trim(), conversationId)
        .then(setMessageResults)
        .catch(err => console.error("Failed to search messages", err))
        .finally(() => setSearchingMessages(false));
    }, 300); // 300ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery, conversationId]);

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-gray-800 w-[340px] flex-shrink-0">
      <div className="p-4 flex items-center shrink-0 h-16 border-b border-gray-800">
        <button onClick={onClose} className="text-gray-400 hover:text-white mr-4">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h1 className="text-white font-semibold text-xl">Search chat</h1>
      </div>
      
      <div className="p-4 pb-2 border-b border-gray-800">
        <div className="bg-background rounded-full px-3 py-1.5 flex items-center border border-gray-700">
          <svg className="w-4 h-4 text-gray-400 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-white w-full text-sm"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-gray-400 hover:text-white shrink-0 ml-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          )}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto pb-4">
        {searchQuery && (messageResults.length > 0 || searchingMessages) && (
          <div className="mt-2">
            <div className="px-4 py-2 text-sm font-semibold text-gray-400">Messages</div>
            {searchingMessages ? (
              <div className="p-4 text-center text-sm text-gray-500">Searching...</div>
            ) : (
              messageResults.map((msg) => (
                <Link href={`/${msg.conversation_id}?messageId=${msg.id}&search=true`} key={msg.id} className="block">
                  <div className="flex items-center px-4 py-3 hover:bg-gray-800 cursor-pointer border-b border-gray-800/50 transition-colors">
                    <Avatar name={msg.conversation_name || "Chat"} />
                    <div className="ml-3 flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-white font-medium truncate">{msg.conversation_name || "Chat"}</h3>
                        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                          {formatTime(msg.created_at)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-sm text-gray-300 truncate font-semibold">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {searchQuery && messageResults.length === 0 && !searchingMessages && (
          <div className="p-8 text-center text-gray-500">
            No matches found for "{searchQuery}".
          </div>
        )}
      </div>
    </div>
  );
}
