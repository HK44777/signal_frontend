'use client';
import React, { useState, useRef } from 'react';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
  onTyping?: (isTyping: boolean) => void;
  replyingTo?: any;
  onCancelReply?: () => void;
  currentUserId?: number;
}

export default function MessageInput({ onSendMessage, onTyping, replyingTo, onCancelReply, currentUserId }: MessageInputProps) {
  const [content, setContent] = useState('');
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when reply is triggered
  React.useEffect(() => {
    if (replyingTo && inputRef.current) {
      inputRef.current.focus();
    }
  }, [replyingTo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    
    if (onTyping) {
      onTyping(true);
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 1000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim()) {
      onSendMessage(content.trim());
      setContent("");
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
        if (onTyping) onTyping(false);
      }
    }
  };

  return (
    <div className="p-4 bg-background shrink-0 flex flex-col">
      {replyingTo && (
        <div className="flex items-center bg-sidebar rounded-t-[20px] px-4 py-3 border-l-4 border-l-accent border-t border-r border-divider mx-1 mb-[-1px] z-10 relative">
          <div className="flex-1 min-w-0">
            <p className="text-accent text-sm font-medium mb-1">
              {replyingTo.sender_id === currentUserId ? "You" : (replyingTo.sender?.display_name || "Unknown")}
            </p>
            <p className="text-secondary text-sm truncate">
              {replyingTo.content}
            </p>
          </div>
          <button 
            onClick={onCancelReply}
            className="p-2 ml-2 text-secondary hover:text-foreground rounded-full hover:bg-hover transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      <form onSubmit={handleSubmit} className={`flex items-center bg-sidebar ${replyingTo ? 'rounded-b-[20px] rounded-t-none border-t-0' : 'rounded-[20px]'} p-1 border border-divider relative z-20`}>
        <input
          ref={inputRef}
          type="text"
          value={content}
          onChange={handleChange}
          placeholder="Message"
          className="flex-1 bg-transparent border-none outline-none text-foreground px-4 py-2 min-h-[40px]"
        />
        <button 
          type="submit" 
          disabled={!content.trim()}
          className="bg-accent text-foreground w-10 h-10 rounded-full flex items-center justify-center m-1 disabled:opacity-50 hover:opacity-90 transition-opacity shrink-0"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
