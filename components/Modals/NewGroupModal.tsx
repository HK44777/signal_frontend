'use client';
import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Avatar from '../ui/Avatar';

export default function NewGroupModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: (convId: number) => void }) {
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
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-sidebar w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-white font-semibold text-lg">New Group</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <input 
              type="text"
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Group Name"
              className="w-full bg-background border border-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:border-accent transition-colors"
            />
          </div>
          
          <div className="flex-1 overflow-y-auto p-2">
            {error && <div className="text-red-500 text-sm p-2 text-center">{error}</div>}
            {contacts.map(c => (
              <div 
                key={c.contact_id} 
                onClick={() => toggleSelect(c.contact_id)}
                className="flex items-center p-2 hover:bg-gray-800 rounded-lg cursor-pointer transition-colors"
              >
                <div className="w-6 h-6 rounded border flex items-center justify-center mr-3 shrink-0 border-gray-600">
                  {selectedIds.has(c.contact_id) && <div className="w-4 h-4 bg-accent rounded-sm" />}
                </div>
                <Avatar name={c.display_name} size="sm" />
                <span className="ml-3 text-white flex-1 truncate">{c.display_name}</span>
              </div>
            ))}
            {contacts.length === 0 && (
              <div className="text-center text-gray-500 p-4">No contacts found. Use the API to add some!</div>
            )}
          </div>
          
          <div className="p-4 border-t border-gray-800 shrink-0">
            <button 
              type="submit" 
              disabled={loading || selectedIds.size === 0 || !name.trim()}
              className="w-full bg-accent text-white font-medium py-3 rounded-lg disabled:opacity-50 hover:opacity-90"
            >
              {loading ? "Creating..." : `Create Group (${selectedIds.size})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
