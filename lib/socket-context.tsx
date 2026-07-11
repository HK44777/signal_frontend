'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { socketManager } from './socket';
import { useAuth } from './auth-context';

interface SocketContextType {
  socket: typeof socketManager;
  isConnected: boolean;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isLoading && user && token) {
      socketManager.connect(user.id, token);
      setIsConnected(true);
      
      return () => {
        socketManager.disconnect();
        setIsConnected(false);
      };
    } else if (!user && !isLoading) {
      socketManager.disconnect();
      setIsConnected(false);
    }
  }, [user, token, isLoading]);

  return (
    <SocketContext.Provider value={{ socket: socketManager, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}
