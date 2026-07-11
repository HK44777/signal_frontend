'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Avatar from '../ui/Avatar';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useSocket } from '@/lib/socket-context';
import { useAuth } from '@/lib/auth-context';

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

export default function ConversationList() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [messageResults, setMessageResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchingMessages, setSearchingMessages] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { socket } = useSocket();
  const { user } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const isChatSearch = searchParams.get('search') === 'true';
  const currentConvId = parseInt(pathname.replace('/', ''));
  const activeConv = !isNaN(currentConvId) ? conversations.find(c => c.id === currentConvId) : null;

  const loadConversations = () => {
    api.getConversations()
      .then(data => {
        if (!isNaN(currentConvId)) {
          data = data.map((c: any) => c.id === currentConvId ? { ...c, unread_count: 0 } : c);
        }
        setConversations(data);
      })
      .catch(err => console.error("Failed to load conversations", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (pathname) {
      if (!isNaN(currentConvId)) {
        setConversations(prev => prev.map(c => 
          c.id === currentConvId ? { ...c, unread_count: 0 } : c
        ));
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (isChatSearch && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isChatSearch]);

  // Handle Message Searching
  useEffect(() => {
    if (!isChatSearch || !searchQuery.trim() || isNaN(currentConvId)) {
      setMessageResults([]);
      return;
    }
    
    setSearchingMessages(true);
    const timeoutId = setTimeout(() => {
      api.searchMessages(searchQuery.trim(), currentConvId)
        .then(setMessageResults)
        .catch(err => console.error("Failed to search messages", err))
        .finally(() => setSearchingMessages(false));
    }, 300); // 300ms debounce
    
    return () => clearTimeout(timeoutId);
  }, [searchQuery, isChatSearch, currentConvId]);

  // Socket Listeners
  useEffect(() => {
    const handleNewMessage = (data: any) => {
      setConversations(prev => {
        const idx = prev.findIndex(c => c.id === data.message.conversation_id);
        if (idx === -1) {
           loadConversations();
           return prev;
        }
        
        const updated = [...prev];
        const conv = { ...updated[idx] };
        conv.last_message = data.message;
        
        if (currentConvId !== conv.id) {
          conv.unread_count = (conv.unread_count || 0) + 1;
        }
        
        updated.splice(idx, 1);
        updated.unshift(conv);
        return updated;
      });
    };

    const handleStatusUpdate = (data: any) => {
      setConversations(prev => prev.map(c => {
        if (c.last_message && c.last_message.id === data.message_id) {
          return {
            ...c,
            last_message: {
              ...c.last_message,
              status: data.status
            }
          };
        }
        return c;
      }));
    };

    const handleMessageAck = (data: any) => {
      if (data.message) {
        handleNewMessage({ message: data.message });
      }
    };

    const handleOptimisticMessage = (e: any) => {
      const msg = e.detail;
      handleNewMessage({ message: { ...msg, conversation_id: currentConvId } });
    };

    socket.on("new_message", handleNewMessage);
    socket.on("message_ack", handleMessageAck);
    socket.on("status_update", handleStatusUpdate);
    socket.on("conversation_created", loadConversations);
    
    window.addEventListener('optimistic_message', handleOptimisticMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("message_ack", handleMessageAck);
      socket.off("status_update", handleStatusUpdate);
      socket.off("conversation_created", loadConversations);
      window.removeEventListener('optimistic_message', handleOptimisticMessage);
    };
  }, [socket, currentConvId]);

  const filteredConversations = conversations.filter(c => {
    if (showUnreadOnly && !c.unread_count) return false;
    if (searchQuery && !isChatSearch) {
      const name = c.name || 'Unknown';
      return name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  const getChatName = (c: any) => {
    return c.name || 'Unknown User';
  };
  
  const getAvatarName = (c: any) => {
    return c.name || 'User';
  };

  const closeChatSearch = () => {
    setSearchQuery('');
    router.push(`/${currentConvId}`);
  };

  return (
    <>
      <div className="px-4 pb-2 border-b border-divider flex items-center space-x-2">
        <div className="bg-hover rounded-full px-3 py-1.5 flex-1 flex items-center border border-transparent min-w-0">
          {!isChatSearch && (
            <svg className="w-4 h-4 text-secondary mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
          {isChatSearch && activeConv && (
            <div className="flex items-center bg-hover rounded-full pl-1 pr-2 py-0.5 mr-2 max-w-[120px] shrink-0">
              <div className="scale-75 origin-left">
                <Avatar name={getAvatarName(activeConv)} size="sm" />
              </div>
              <button 
                onClick={closeChatSearch}
                className="text-secondary hover:text-foreground ml-1 shrink-0 p-0.5 rounded-full hover:bg-gray-700 transition-colors"
                title="Exit chat search"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
          )}
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Search" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-foreground w-full text-sm min-w-0"
          />
        </div>
        <button 
          onClick={() => setShowUnreadOnly(!showUnreadOnly)} 
          className={`p-1.5 rounded-full transition-colors shrink-0 ${showUnreadOnly ? 'bg-accent text-foreground' : 'text-secondary hover:text-foreground'}`}
          title="Filter by unread"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-secondary">Loading...</div>
        ) : isChatSearch ? (
          <div className="mt-2">
            <div className="px-4 py-2 text-sm font-semibold text-secondary">Messages</div>
            {!searchQuery ? (
               <div className="p-8 text-center text-sm text-secondary">Type to search in {activeConv ? getChatName(activeConv) : 'chat'}...</div>
            ) : searchingMessages ? (
              <div className="p-4 text-center text-sm text-secondary">Searching messages...</div>
            ) : messageResults.length > 0 ? (
              messageResults.map((msg) => (
                <Link href={`/${msg.conversation_id}?messageId=${msg.id}&search=true&t=${Date.now()}`} key={msg.id} className="block">
                  <div className="flex items-center px-4 py-3 hover:bg-hover cursor-pointer border-b border-divider/50 transition-colors">
                    <Avatar name={msg.conversation_name || "Chat"} />
                    <div className="ml-3 flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-foreground/80 font-medium truncate">{msg.conversation_name || "Chat"}</h3>
                        <span className="text-xs text-secondary whitespace-nowrap ml-2">
                          {formatTime(msg.created_at)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <p className="text-sm text-secondary truncate font-semibold">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-secondary">
                No matches found for "{searchQuery}".
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col">
            {filteredConversations.map((conv) => (
              <Link href={`/${conv.id}`} key={conv.id} className="block">
                <div className={`mx-2 my-1 flex items-center px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${currentConvId === conv.id ? 'bg-active' : 'hover:bg-hover'}`}>
                  <Avatar name={getAvatarName(conv)} />
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-foreground/80 font-medium truncate">{getChatName(conv)}</h3>
                      <span className={`text-xs whitespace-nowrap ml-2 ${conv.unread_count > 0 ? 'text-accent font-semibold' : currentConvId === conv.id ? 'text-secondary' : 'text-secondary'}`}>
                        {formatTime(conv.last_message?.created_at)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <p className={`text-sm truncate ${conv.unread_count > 0 ? 'text-foreground font-semibold' : currentConvId === conv.id ? 'text-secondary' : 'text-secondary'}`}>
                        {conv.is_group && conv.last_message?.sender_id !== user?.id && conv.last_message?.sender_name && (
                          <span className="font-medium mr-1">{conv.last_message.sender_name}:</span>
                        )}
                        {conv.last_message?.content || "No messages yet"}
                      </p>
                      {conv.unread_count > 0 ? (
                        <div className="bg-accent text-foreground text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full ml-2 shrink-0">
                          {conv.unread_count}
                        </div>
                      ) : (
                        conv.last_message?.sender_id === user?.id && (
                          <div className="ml-2 shrink-0 flex items-center" title={conv.last_message.status}>
                            {conv.last_message.status === 'read' ? (
                              <div className="flex -space-x-1.5 ml-1">
                                <svg className="w-3.5 h-3.5 text-secondary z-10 bg-sidebar rounded-full" viewBox="0 0 24 24" fill="currentColor">
                                  <circle cx="12" cy="12" r="10" /><path stroke="var(--color-sidebar)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M8 12.5l3 3 5-6" />
                                </svg>
                                <svg className="w-3.5 h-3.5 text-secondary" viewBox="0 0 24 24" fill="currentColor">
                                  <circle cx="12" cy="12" r="10" /><path stroke="var(--color-sidebar)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" d="M8 12.5l3 3 5-6" />
                                </svg>
                              </div>
                            ) : conv.last_message.status === 'delivered' ? (
                              <div className="flex -space-x-1.5 ml-1">
                                <svg className="w-3.5 h-3.5 text-secondary z-10 bg-sidebar rounded-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                                </svg>
                                <svg className="w-3.5 h-3.5 text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                                </svg>
                              </div>
                            ) : (
                              <svg className="w-3.5 h-3.5 text-secondary ml-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l3 3 5-6" />
                              </svg>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            
            {filteredConversations.length === 0 && !searchQuery && (
              <div className="p-8 text-center text-secondary">
                No conversations found.
              </div>
            )}
            
            {filteredConversations.length === 0 && searchQuery && (
              <div className="p-8 text-center text-secondary">
                No conversations found for "{searchQuery}".
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
