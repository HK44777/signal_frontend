import React from 'react';

export default function EmptyChatState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-gray-500 bg-background">
      <div className="w-24 h-24 mb-6 rounded-full bg-sidebar flex items-center justify-center">
        <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </div>
      <h2 className="text-xl font-medium text-white mb-2">Signal Clone</h2>
      <p>Select a conversation to start messaging</p>
    </div>
  );
}
