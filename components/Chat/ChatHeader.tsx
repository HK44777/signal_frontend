import React from 'react';
import Avatar from '../ui/Avatar';
import { Phone, Video, Search, Info } from 'lucide-react';
import toast from 'react-hot-toast';

interface ChatHeaderProps {
  name: string;
  memberCount?: number;
  onTogglePanel?: () => void;
  onSearchClick?: () => void;
  isOnline?: boolean;
  lastSeen?: string | null;
}

export default function ChatHeader({ name, memberCount, onTogglePanel, onSearchClick, isOnline, lastSeen }: ChatHeaderProps) {
  const getStatusText = () => {
    if (memberCount) return `${memberCount} members`;
    if (isOnline) return "Online";
    if (lastSeen) {
      const normalizedStr = lastSeen.endsWith('Z') ? lastSeen : lastSeen + 'Z';
      const date = new Date(normalizedStr);
      const today = new Date();
      const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
      const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `Last seen ${isToday ? 'today at' : date.toLocaleDateString()} ${timeStr}`;
    }
    return "Offline";
  };

  const handleComingSoon = (e: React.MouseEvent, feature: string) => {
    e.stopPropagation();
    toast(`${feature} is coming soon!`, { icon: '🚧', style: { borderRadius: '10px', background: 'var(--hover-bg)', color: 'var(--foreground)' } });
  };

  return (
    <div className="h-16 flex items-center justify-between px-6 border-b border-divider bg-background shrink-0 cursor-pointer" onClick={onTogglePanel}>
      <div className="flex items-center">
        <Avatar name={name} size="md" />
        <div className="ml-3">
          <h2 className="text-foreground font-semibold text-lg leading-tight">{name}</h2>
          <p className={`text-sm leading-tight ${isOnline ? 'text-accent' : 'text-secondary'}`}>
            {getStatusText()}
          </p>
        </div>
      </div>
      
      <div className="flex items-center space-x-6 text-secondary">
        <button onClick={(e) => handleComingSoon(e, "Video calls")} className="hover:text-foreground transition-colors" title="Video Call">
          <Video className="w-5 h-5" />
        </button>
        <button onClick={(e) => handleComingSoon(e, "Voice calls")} className="hover:text-foreground transition-colors" title="Voice Call">
          <Phone className="w-5 h-5" />
        </button>
        {onSearchClick && (
          <button onClick={(e) => { e.stopPropagation(); onSearchClick(); }} className="hover:text-foreground transition-colors" title="Search messages">
            <Search className="w-5 h-5" />
          </button>
        )}
        {onTogglePanel && (
          <button className="hover:text-foreground transition-colors" title="Group Info">
            <Info className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
