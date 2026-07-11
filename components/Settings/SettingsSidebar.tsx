'use client';
import React from 'react';
import { useAuth } from '@/lib/auth-context';
import Avatar from '@/components/ui/Avatar';
import { Settings, User, Bell, Lock, Database, Cloud, Heart, MessageCircle, Phone } from 'lucide-react';

export type SettingsCategory = 'General' | 'Appearance' | 'Notifications' | 'Privacy';

interface SettingsSidebarProps {
  activeCategory: SettingsCategory;
  onSelectCategory: (category: SettingsCategory) => void;
}

export default function SettingsSidebar({ activeCategory, onSelectCategory }: SettingsSidebarProps) {
  const { user } = useAuth();

  const menuItems = [
    { id: 'General', icon: Settings, label: 'General' },
    { id: 'Appearance', icon: User, label: 'Appearance' },
    { id: 'Notifications', icon: Bell, label: 'Notifications' },
    { id: 'Privacy', icon: Lock, label: 'Privacy' },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-divider overflow-y-auto">
      <div className="p-6 pb-2">
        <h1 className="text-foreground font-semibold text-xl mb-6">Settings</h1>
        
        {/* User Profile Summary */}
        <div className="flex items-center space-x-3 mb-6">
          <Avatar name={user?.display_name || ''} size="md" />
          <div>
            <h2 className="text-foreground font-semibold">{user?.display_name}</h2>
            <p className="text-secondary text-sm">{user?.phone_number}</p>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 px-4 pb-6 space-y-1">
        {menuItems.map(item => (
          <button
            key={item.id}
            onClick={() => onSelectCategory(item.id as SettingsCategory)}
            className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors ${
              activeCategory === item.id 
                ? 'bg-hover text-foreground font-medium' 
                : 'text-secondary hover:bg-hover hover:text-foreground'
            }`}
          >
            <item.icon className="w-5 h-5 mr-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
