'use client';
import React, { useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import SearchBar from '@/components/Sidebar/SearchBar';
import ConversationList from '@/components/Sidebar/ConversationList';
import Avatar from '@/components/ui/Avatar';
import NewChatSidebar from '@/components/Sidebar/NewChatSidebar';
import NewGroupSidebar from '@/components/Sidebar/NewGroupSidebar';
import SettingsSidebar, { SettingsCategory } from '@/components/Settings/SettingsSidebar';
import SettingsMainContent from '@/components/Settings/SettingsMainContent';
import toast, { Toaster } from 'react-hot-toast';
import { useSearchParams } from 'next/navigation';
import { MessageCircle, Phone, CircleDashed, Settings, LogOut, Menu } from 'lucide-react';

export type SidebarState = 'chats' | 'new_chat' | 'new_group' | 'settings';

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [sidebarState, setSidebarState] = React.useState<SidebarState>('chats');
  const [showNavRail, setShowNavRail] = React.useState(true);
  const [activeSettingsCategory, setActiveSettingsCategory] = React.useState<SettingsCategory>('Appearance');

  useEffect(() => {
    if (!isLoading && !user && pathname !== '/login') {
      router.push('/login');
    } else if (user) {
      if (!sessionStorage.getItem('signal_app_initialized')) {
        sessionStorage.setItem('signal_app_initialized', 'true');
        if (pathname !== '/' && pathname !== '/login') {
          router.push('/');
        }
      }
    }
  }, [isLoading, user, router, pathname]);

  if (isLoading || !user) {
    return <div className="flex h-screen w-full bg-background items-center justify-center text-foreground">Loading...</div>;
  }

  const handleComingSoon = (feature: string) => {
    toast(`${feature} is coming soon!`, { icon: '🚧', style: { borderRadius: '10px', background: 'var(--hover-bg)', color: 'var(--foreground)' } });
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      <Toaster position="top-center" />
      {/* Far Left Navigation Rail */}
      {showNavRail && (
        <div className="w-[60px] flex-shrink-0 flex flex-col items-center py-4 bg-sidebar border-r border-divider space-y-6">
           <div className="flex flex-col space-y-4 flex-1">
             <button onClick={() => setShowNavRail(false)} className="p-2 text-secondary hover:text-foreground rounded-lg transition-colors mb-2" title="Collapse Menu">
               <Menu className="w-5 h-5" />
             </button>
             <button onClick={() => setSidebarState('chats')} className={`p-2 rounded-lg transition-colors ${sidebarState === 'chats' ? 'bg-active text-foreground' : 'text-secondary hover:text-foreground'}`} title="Chats">
               <MessageCircle className="w-5 h-5" fill={sidebarState === 'chats' ? "currentColor" : "none"} strokeWidth={sidebarState === 'chats' ? 0 : 2} />
             </button>
             <button onClick={() => handleComingSoon("Calls")} className="p-2 text-secondary hover:text-foreground rounded-lg transition-colors" title="Calls">
               <Phone className="w-5 h-5" fill="none" />
             </button>
             <button onClick={() => handleComingSoon("Stories")} className="p-2 text-secondary hover:text-foreground rounded-lg transition-colors" title="Stories">
               <CircleDashed className="w-5 h-5" fill="none" />
             </button>
           </div>
           <div className="flex flex-col space-y-4">
             <button onClick={() => setSidebarState('settings')} className={`p-2 rounded-lg transition-colors ${sidebarState === 'settings' ? 'bg-active text-foreground' : 'text-secondary hover:text-foreground'}`} title="Settings">
               <Settings className="w-5 h-5" fill={sidebarState === 'settings' ? "currentColor" : "none"} strokeWidth={sidebarState === 'settings' ? 0 : 2} />
             </button>
             <button onClick={logout} className="p-2 text-secondary hover:text-foreground rounded-lg transition-colors" title="Logout">
               <LogOut className="w-5 h-5" />
             </button>
           </div>
        </div>
      )}

      {/* Primary Sidebar (Chats, New Chat, Settings, etc) */}
      <div className="w-[340px] flex-shrink-0 flex flex-col bg-sidebar border-r border-divider">
        {sidebarState === 'settings' && (
          <SettingsSidebar activeCategory={activeSettingsCategory} onSelectCategory={setActiveSettingsCategory} />
        )}

        {sidebarState === 'chats' && (
          <>
            <div className="p-4 flex items-center shrink-0 h-16">
               {!showNavRail && (
                 <button onClick={() => setShowNavRail(true)} className="mr-3 text-secondary hover:text-foreground transition-colors" title="Show Menu">
                   <Menu className="w-5 h-5" />
                 </button>
               )}
               <h1 className="text-foreground font-semibold text-xl flex-1">Chats</h1>
               <div className="flex gap-2">
                 <button onClick={() => setSidebarState('new_chat')} className="text-secondary hover:text-foreground" title="New Chat">
                   <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                 </button>
               </div>
            </div>
            <ConversationList />
          </>
        )}

        {sidebarState === 'new_chat' && (
          <NewChatSidebar 
            onBack={() => setSidebarState('chats')} 
            onNewGroup={() => setSidebarState('new_group')}
            onSuccess={(convId: number) => {
              setSidebarState('chats');
              router.push(`/${convId}`);
            }}
          />
        )}

        {sidebarState === 'new_group' && (
          <NewGroupSidebar 
            onBack={() => setSidebarState('new_chat')} 
            onSuccess={(convId: number) => {
              setSidebarState('chats');
              router.push(`/${convId}`);
            }}
          />
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative bg-background">
        {sidebarState === 'settings' ? (
          <SettingsMainContent category={activeSettingsCategory} />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
