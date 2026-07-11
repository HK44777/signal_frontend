import React from 'react';

export default function TypingIndicator({ show = true }: { show?: boolean }) {
  if (!show) return null;

  return (
    <div className="flex w-full mb-4 justify-start">
      <div className="bg-bubble-received px-4 py-3 rounded-[18px] rounded-bl-sm flex space-x-1 items-center">
        <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-secondary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  );
}
