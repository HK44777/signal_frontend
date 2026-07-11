import React from 'react';

interface MessageBubbleProps {
  content: string;
  timestamp: string;
  isMine: boolean;
  status?: 'sending' | 'failed' | 'sent' | 'delivered' | 'read';
  type?: 'text' | 'system';
  senderName?: string;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  replyToMessage?: {
    id: number;
    content: string;
    sender_name: string;
  };
  isGroup?: boolean;
  onReply?: () => void;
  onQuoteClick?: () => void;
}

const formatTime = (dateString: string) => {
  if (!dateString) return '';
  const normalizedStr = dateString.endsWith('Z') ? dateString : dateString + 'Z';
  const date = new Date(normalizedStr);
  
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 60 && diffMins >= 0) {
    return `${diffMins === 0 ? 1 : diffMins}m`;
  }
  
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ 
  content, timestamp, isMine, status, senderName, type = 'text', 
  isFirstInGroup = true, isLastInGroup = true, replyToMessage, isGroup = false, onReply, onQuoteClick
}: MessageBubbleProps) {
  if (type === 'system') {
    return (
      <div className="flex justify-center my-4">
        <span className="text-xs text-secondary font-medium tracking-wide text-center max-w-[80%]">
          {content}
        </span>
      </div>
    );
  }

  // Signal specific grouping rounded corners
  const mineCorners = `rounded-l-2xl ${isFirstInGroup ? 'rounded-tr-2xl' : 'rounded-tr-[4px]'} ${isLastInGroup ? 'rounded-br-2xl' : 'rounded-br-[4px]'}`;
  const theirCorners = `rounded-r-2xl ${isFirstInGroup ? 'rounded-tl-2xl' : 'rounded-tl-[4px]'} ${isLastInGroup ? 'rounded-bl-2xl' : 'rounded-bl-[4px]'}`;

  // Use slightly less bottom margin if we are in the middle of a group
  const marginBottom = isLastInGroup ? 'mb-4' : 'mb-0.5';

  return (
    <div className={`flex flex-col ${marginBottom} ${isMine ? 'items-end' : 'items-start'}`}>
      {!isMine && senderName && isFirstInGroup && (
        <span className="text-xs text-secondary ml-1 mb-1">{senderName}</span>
      )}
      <div className={`group flex items-center ${isMine ? 'flex-row-reverse' : 'flex-row'} max-w-full`}>
        <div 
          className={`relative max-w-[85%] sm:max-w-[70%] px-3 py-1.5 text-[15px] shadow-sm
          ${isMine ? 'bg-bubble-sent text-white' : 'bg-bubble-received text-foreground'}
          ${isMine ? mineCorners : theirCorners} flex flex-col`}
        >
          {replyToMessage && (
            <div 
              onClick={onQuoteClick}
              className={`mb-1.5 p-2 rounded-[6px] border-l-[3px] ${isMine ? 'border-l-white/60 bg-black/10' : 'border-l-accent bg-black/5 dark:bg-white/5'} flex flex-col cursor-pointer hover:opacity-90 transition-opacity`}
            >
              {isGroup && (
                <div className={`text-[11px] font-bold mb-0.5 tracking-wide ${isMine ? 'text-white/90' : 'text-accent'}`}>
                  {replyToMessage.sender_name}
                </div>
              )}
              <div className={`text-xs line-clamp-3 leading-snug ${isMine ? 'text-white/90' : 'text-secondary'} max-w-[220px]`}>
                {replyToMessage.content}
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-0.5">
            <div className="break-words leading-relaxed" style={{ wordBreak: 'break-word', maxWidth: '100%' }}>
              {content}
            </div>
          
          {isLastInGroup && (
            <div className={`flex items-center space-x-1 flex-shrink-0 text-[10.5px] ml-auto translate-y-[2px] ${isMine ? 'text-white/70' : 'text-secondary/70'}`}>
              <span>{formatTime(timestamp)}</span>
              {isMine && (
                <span className="flex items-center h-[14px]">
                  {status === 'sending' && (
                    <svg className="w-3.5 h-3.5 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="10" strokeWidth="2" /><path d="M12 7v5l3 3" strokeWidth="2" strokeLinecap="round" /></svg>
                  )}
                  {status === 'failed' && (
                    <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="10" strokeWidth="2" /><path d="M12 8v4m0 4h.01" strokeWidth="2" strokeLinecap="round" /></svg>
                  )}
                  {status === 'sent' && (
                    <svg className="w-3.5 h-3.5 text-white/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                    </svg>
                  )}
                  {status === 'delivered' && (
                    <div className="flex -space-x-1.5 ml-1">
                      <svg className="w-3.5 h-3.5 text-white/70 z-10 bg-bubble-sent rounded-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                      </svg>
                      <svg className="w-3.5 h-3.5 text-white/70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                      </svg>
                    </div>
                  )}
                  {status === 'read' && (
                    <div className="flex -space-x-1.5 ml-1">
                      <svg className="w-3.5 h-3.5 text-white z-10 bg-bubble-sent rounded-full" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="10" /><path stroke="var(--color-bubble-sent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M8 12.5l3 3 5-6" />
                      </svg>
                      <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="12" r="10" /><path stroke="var(--color-bubble-sent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M8 12.5l3 3 5-6" />
                      </svg>
                    </div>
                  )}
                </span>
              )}
            </div>
          )}
        </div>
        </div>
        
        {/* Reply Action Button */}
        {onReply && (
          <button
            onClick={onReply}
            className={`opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ${isMine ? 'mr-2' : 'ml-2'} p-1.5 bg-sidebar rounded-full shadow-sm text-secondary hover:text-foreground`}
            title="Reply"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
