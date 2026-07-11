import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Avatar from '../ui/Avatar';

export default function NewGroupSidebar({ onBack, onSuccess }: { onBack: () => void, onSuccess: (convId: number) => void }) {
  const [contacts, setContacts] = useState<any[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getContacts().then(setContacts).catch(console.error);
  }, []);

  const toggleSelect = (id: number) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || selectedIds.size === 0) return;
    
    setLoading(true);
    setError("");
    try {
      const conv = await api.createConversation(Array.from(selectedIds), true, name);
      onSuccess(conv.id);
    } catch (err: any) {
      setError(err.message || "Failed to create group");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-sidebar">
      <div className="p-4 flex items-center shrink-0 h-16 border-b border-divider">
        <button onClick={onBack} className="text-secondary hover:text-foreground mr-4">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h1 className="text-foreground font-semibold text-xl">New Group</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
        <div className="p-4 border-b border-divider shrink-0">
          <input 
            type="text"
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Group Name"
            className="w-full bg-background border border-divider text-foreground rounded-lg px-4 py-3 outline-none focus:border-accent transition-colors"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {error && <div className="text-red-500 text-sm p-2 text-center">{error}</div>}
          <div className="px-4 py-2 text-xs font-semibold text-secondary uppercase tracking-wider">Select Members</div>
          {contacts.map(c => (
            <div 
              key={c.contact_id} 
              onClick={() => toggleSelect(c.contact_id)}
              className="flex items-center px-4 py-3 hover:bg-hover rounded-lg cursor-pointer transition-colors"
            >
              <div className="w-6 h-6 rounded border flex items-center justify-center mr-3 shrink-0 border-gray-600">
                {selectedIds.has(c.contact_id) && <div className="w-4 h-4 bg-accent rounded-sm" />}
              </div>
              <Avatar name={c.display_name} size="sm" />
              <span className="ml-3 text-foreground flex-1 truncate">{c.display_name}</span>
            </div>
          ))}
          {contacts.length === 0 && (
            <div className="text-center text-secondary p-4 text-sm">No contacts found</div>
          )}
        </div>
        
        <div className="p-4 border-t border-divider shrink-0">
          <button 
            type="submit" 
            disabled={loading || selectedIds.size === 0 || !name.trim()}
            className="w-full bg-accent text-foreground font-medium py-3 rounded-lg disabled:opacity-50 hover:opacity-90"
          >
            {loading ? "Creating..." : `Create Group (${selectedIds.size})`}
          </button>
        </div>
      </form>
    </div>
  );
}
