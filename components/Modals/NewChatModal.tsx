'use client';
import React, { useState } from 'react';
import { api } from '@/lib/api';

export default function NewChatModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: (convId: number) => void }) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) return;
    
    setLoading(true);
    setError("");
    try {
      // 1. Add them as a contact
      const contact = await api.addContact(phone.trim());
      
      // 2. Start a conversation with them (if one already exists, the backend returns the existing one)
      const conv = await api.createConversation([contact.contact_id], false);
      
      onSuccess(conv.id);
    } catch (err: any) {
      setError(err.message || "User not found or failed to add contact");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-sidebar w-full max-w-sm rounded-2xl shadow-xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-white font-semibold text-lg">New Message</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label className="block text-gray-400 text-sm mb-2">Phone Number</label>
            <input 
              autoFocus
              type="text"
              maxLength={10}
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="9876543210"
              className="w-full bg-background border border-gray-700 text-white rounded-lg px-4 py-3 outline-none focus:border-accent transition-colors"
            />
          </div>
          
          {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
          
          <button 
            type="submit" 
            disabled={loading || !phone.trim()}
            className="w-full bg-accent text-white font-medium py-3 rounded-lg disabled:opacity-50 hover:opacity-90"
          >
            {loading ? "Searching..." : "Start Chat"}
          </button>
        </form>
      </div>
    </div>
  );
}
