'use client';

import React, { use, useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ChatHeader from '@/components/Chat/ChatHeader';
import MessageBubble from '@/components/Chat/MessageBubble';
import MessageInput from '@/components/Chat/MessageInput';
import TypingIndicator from '@/components/Chat/TypingIndicator';
import GroupMembersPanel from '@/components/Chat/GroupMembersPanel';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useSocket } from '@/lib/socket-context';

export default function ChatPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const resolvedParams = use(params);
  const convId = parseInt(resolvedParams.conversationId);

  const isSameDay = (date1: Date, date2: Date) => {
    return date1.getDate() === date2.getDate() && 
           date1.getMonth() === date2.getMonth() && 
           date1.getFullYear() === date2.getFullYear();
  };

  const formatDateDivider = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString.endsWith('Z') ? dateString : dateString + 'Z');
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    
    if (isSameDay(date, now)) return 'Today';
    if (isSameDay(date, yesterday)) return 'Yesterday';
    
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'long' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
  };
  const { user } = useAuth();
  const { socket } = useSocket();
  const searchParams = useSearchParams();
  const router = useRouter();
  const targetMessageId = searchParams.get('messageId');
  const [highlightedMsgId, setHighlightedMsgId] = useState<number | null>(null);
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  
  const [messages, setMessages] = useState<any[]>([]);
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<{id: number, name: string}[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!targetMessageId) {
      scrollToBottom();
    }
  }, [messages, targetMessageId]);

  const loadData = () => {
    setLoading(true);
    
    // If targetMessageId is provided, fetch messages before targetMessageId + 50
    // so that the target message is included in the loaded chunk.
    const beforeId = targetMessageId ? parseInt(targetMessageId) + 25 : undefined;

    Promise.all([
      api.getConversationDetails(convId),
      api.getMessages(convId, 50, beforeId)
    ])
    .then(([convDetails, msgs]) => {
      setDetails(convDetails);
      const sortedMsgs = msgs.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      setMessages(sortedMsgs);
      
      msgs.forEach((m: any) => {
        if (m.sender_id !== user?.id && m.status !== 'read') {
          socket.send({ type: "read", message_id: m.id });
        }
      });
    })
    .catch(err => console.error("Failed to load chat", err))
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isNaN(convId)) return;
    loadData();
  }, [convId, user?.id, socket, targetMessageId]);

  const timestamp = searchParams.get('t');

  const handleScrollToMessage = (msgId: number) => {
    const element = document.getElementById(`message-${msgId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(null);
      setTimeout(() => {
        setHighlightedMsgId(msgId);
        setTimeout(() => setHighlightedMsgId(null), 3000);
      }, 50);
    }
  };

  useEffect(() => {
    if (targetMessageId && messages.length > 0) {
      handleScrollToMessage(parseInt(targetMessageId));
    }
  }, [messages, targetMessageId, timestamp]);

  // Handle Socket Events
  useEffect(() => {
    const handleNewMessage = (data: any) => {
      if (data.message.conversation_id === convId) {
        setMessages(prev => [...prev, data.message]);
        
        // Immediately mark as read if it's not from us
        if (data.message.sender_id !== user?.id) {
          socket.send({ type: "read", message_id: data.message.id });
        }
      }
    };

    const handleMessageAck = (data: any) => {
      if (data.conversation_id === convId) {
        setMessages((prev: any[]) => prev.map(m => 
          (m.id === data.temp_id || m.id === data.message_id) 
            ? { ...m, id: data.message_id, status: 'sent' } 
            : m
        ));
      }
    };

    const handleStatusUpdate = (data: any) => {
      setMessages((prev: any[]) => prev.map(m => 
        m.id === data.message_id ? { ...m, status: data.status } : m
      ));
    };

    const handleParticipantUpdate = (data: any) => {
      if (data.conversation_id === convId) {
        loadData(); // Re-fetch details to get updated participant list
      }
    };
    
    const handleTypingStart = (data: any) => {
      if (data.conversation_id === convId && data.user_id !== user?.id) {
        setTypingUsers((prev: {id: number, name: string}[]) => {
          if (prev.find(u => u.id === data.user_id)) return prev;
          return [...prev, { id: data.user_id, name: data.display_name }];
        });
      }
    };

    const handleTypingStop = (data: any) => {
      if (data.conversation_id === convId) {
        setTypingUsers((prev: {id: number, name: string}[]) => prev.filter(u => u.id !== data.user_id));
      }
    };

    const handlePresence = (data: any) => {
      setDetails((prev: any) => {
        if (!prev || !prev.participants) return prev;
        return {
          ...prev,
          participants: prev.participants.map((p: any) => 
            p.id === data.user_id 
              ? { ...p, is_online: data.is_online, last_seen: data.last_seen } 
              : p
          )
        };
      });
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_ack", handleMessageAck);
    socket.on("status_update", handleStatusUpdate);
    socket.on("typing_start", handleTypingStart);
    socket.on("typing_stop", handleTypingStop);
    socket.on("participant_added", handleParticipantUpdate);
    socket.on("participant_removed", handleParticipantUpdate);
    socket.on("presence", handlePresence);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_ack", handleMessageAck);
      socket.off("status_update", handleStatusUpdate);
      socket.off("typing_start", handleTypingStart);
      socket.off("typing_stop", handleTypingStop);
      socket.off("participant_added", handleParticipantUpdate);
      socket.off("participant_removed", handleParticipantUpdate);
      socket.off("presence", handlePresence);
    };
  }, [convId, socket, user?.id]);

  const handleSend = (content: string) => {
    if (!user) return;
    
    // 1. Optimistic Update
    const tempId = Date.now();
    const optimisticMsg = {
      id: tempId,
      content,
      sender_id: user.id,
      created_at: new Date().toISOString(),
      status: "sending",
      reply_to_message: replyingTo ? {
        id: replyingTo.id,
        content: replyingTo.content,
        sender_name: replyingTo.sender?.display_name || (replyingTo.sender_id === user.id ? "You" : "Unknown")
      } : undefined
    };
    
    setMessages(prev => [...prev, optimisticMsg]);
    setReplyingTo(null);
    
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('optimistic_message', { detail: optimisticMsg }));
    }

    // 2. Send via Socket
    socket.send({ 
      type: "message", 
      conversation_id: convId, 
      content,
      temp_id: tempId,
      reply_to_id: replyingTo?.id
    });

    // Fallback Timeout
    setTimeout(() => {
      setMessages(prev => prev.map(m => 
        (m.id === tempId && m.status === 'sending') ? { ...m, status: 'failed' } : m
      ));
    }, 5000);
  };

  const handleTyping = (isTyping: boolean) => {
    if (socket) {
      socket.send({ 
        type: isTyping ? "typing_start" : "typing_stop", 
        conversation_id: convId 
      });
    }
  };

  if (isNaN(convId)) {
    return null;
  }

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-secondary">Loading chat...</div>;
  }

  if (!details) {
    return <div className="flex-1 flex items-center justify-center text-secondary">Conversation not found</div>;
  }

  let headerName = details.name;
  let isOnline = false;
  let lastSeen = null;

  if (details.is_group) {
    headerName = details.name || "Group";
  } else {
    const otherParticipant = details.participants?.find((p: any) => p.id !== user?.id);
    if (otherParticipant) {
      headerName = otherParticipant.display_name;
      isOnline = otherParticipant.is_online;
      lastSeen = otherParticipant.last_seen;
    }
  }

  let isParticipant = false;
  if (details.participants) {
    isParticipant = details.participants.some((p: any) => p.id === user?.id);
  }

  return (
    <div className="flex flex-1 overflow-hidden h-full">
      <div className="flex flex-col flex-1 relative min-w-0">
        <ChatHeader 
          name={details.is_group ? details.name : (details.participants?.find((p: any) => p.id !== user?.id)?.display_name || 'Chat')}
          memberCount={details.is_group ? details.participants?.length : undefined}
          onTogglePanel={details.is_group ? () => setShowMembers(!showMembers) : undefined}
          onSearchClick={() => {
            router.push(`/${convId}?search=true`);
          }}
          isOnline={isOnline}
          lastSeen={lastSeen}
        />
        
        <div className="flex-1 overflow-y-auto p-6 space-y-2">
          
          {/* E2E Encryption Mock Banner */}
          <div className="flex justify-center mb-8 mt-2">
            <div className="bg-hover text-secondary text-xs px-4 py-2 rounded-lg flex items-center">
              <svg className="w-3.5 h-3.5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Messages and calls are end-to-end encrypted.
            </div>
          </div>
          {messages.map((msg, index) => {
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const nextMsg = index < messages.length - 1 ? messages[index + 1] : null;
            
            const msgDate = new Date(msg.created_at.endsWith('Z') ? msg.created_at : msg.created_at + 'Z');
            const prevMsgDate = prevMsg ? new Date(prevMsg.created_at.endsWith('Z') ? prevMsg.created_at : prevMsg.created_at + 'Z') : null;
            const nextMsgDate = nextMsg ? new Date(nextMsg.created_at.endsWith('Z') ? nextMsg.created_at : nextMsg.created_at + 'Z') : null;
            
            const showDateDivider = !prevMsgDate || !isSameDay(msgDate, prevMsgDate);
            const nextShowDateDivider = nextMsgDate ? !isSameDay(msgDate, nextMsgDate) : true;
            
            const showSenderName = details.is_group && (!prevMsg || prevMsg.sender_id !== msg.sender_id || showDateDivider || prevMsg.msg_type === 'system');

            const isSameGroupAsPrev = prevMsg && 
              prevMsg.sender_id === msg.sender_id && 
              !showDateDivider && 
              prevMsg.msg_type !== 'system' && msg.msg_type !== 'system' &&
              prevMsg.status === msg.status && // Split if read status is different
              (msgDate.getTime() - prevMsgDate!.getTime()) < 10 * 60 * 1000;

            const isSameGroupAsNext = nextMsg && 
              nextMsg.sender_id === msg.sender_id && 
              !nextShowDateDivider && 
              nextMsg.msg_type !== 'system' && msg.msg_type !== 'system' &&
              nextMsg.status === msg.status && // Split if read status is different
              (nextMsgDate!.getTime() - msgDate.getTime()) < 10 * 60 * 1000;

            const isFirstInGroup = !isSameGroupAsPrev;
            const isLastInGroup = !isSameGroupAsNext;

            return (
              <React.Fragment key={msg.id}>
                {showDateDivider && (
                  <div className="flex justify-center my-6">
                    <span className="text-xs font-medium text-secondary bg-background px-3 py-1 rounded-full border border-divider shadow-sm">
                      {formatDateDivider(msg.created_at)}
                    </span>
                  </div>
                )}
                <div id={`message-${msg.id}`} className={`transition-colors duration-1000 ${highlightedMsgId === msg.id ? 'bg-active rounded-lg p-2 -mx-2' : ''}`}>
                  <MessageBubble 
                    content={msg.content}
                    timestamp={msg.created_at}
                    isMine={msg.sender_id === user?.id}
                    status={msg.status as any}
                    type={msg.msg_type as any}
                    senderName={showSenderName ? msg.sender?.display_name : undefined}
                    isFirstInGroup={isFirstInGroup}
                    isLastInGroup={isLastInGroup}
                    replyToMessage={msg.reply_to_message ? { ...msg.reply_to_message, sender_name: msg.reply_to_message.sender_id === user?.id ? "You" : msg.reply_to_message.sender_name } : undefined}
                    isGroup={details?.is_group}
                    onReply={() => setReplyingTo(msg)}
                    onQuoteClick={() => msg.reply_to_message?.id && handleScrollToMessage(msg.reply_to_message.id)}
                  />
                </div>
              </React.Fragment>
            );
          })}
          {messages.length === 0 && (
            <div className="text-center text-secondary mt-4">No messages yet. Send one!</div>
          )}
          
          {typingUsers.length > 0 && (
            <div className="flex flex-col mb-4">
              {details.is_group && (
                <span className="text-[13px] text-secondary mb-1 ml-2">
                  {typingUsers.map(u => u.name).join(', ')} {typingUsers.length === 1 ? 'is typing...' : 'are typing...'}
                </span>
              )}
              <TypingIndicator />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {!isParticipant ? (
          <div className="p-4 bg-background border-t border-divider text-center text-secondary">
            You left this group. You can no longer send or receive messages.
          </div>
        ) : (
          <MessageInput 
            onSendMessage={handleSend} 
            onTyping={handleTyping} 
            replyingTo={replyingTo}
            onCancelReply={() => setReplyingTo(null)}
            currentUserId={user?.id}
          />
        )}
      </div>
      
      {showMembers && details.is_group && (
        <GroupMembersPanel 
          conversationId={convId}
          participants={details.participants}
          createdBy={details.created_by}
          onClose={() => setShowMembers(false)}
          onRefresh={loadData}
        />
      )}
    </div>
  );
}
