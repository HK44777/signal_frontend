import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Avatar from '../ui/Avatar';

export default function NewChatSidebar({ onBack, onNewGroup, onSuccess }: { onBack: () => void, onNewGroup: () => void, onSuccess: (convId: number) => void }) {
  const [query, setQuery] = useState('');
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingPhone, setAddingPhone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getContacts()
      .then(setContacts)
      .catch(err => console.error("Failed to load contacts", err))
      .finally(() => setLoading(false));
  }, []);

  const handleStartChat = async (contactId: number) => {
    try {
      const conv = await api.createConversation([contactId], false);
      onSuccess(conv.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFindByPhone = async () => {
    if (!query.trim()) return;
    setAddingPhone(true);
    setError('');
    try {
      const contact = await api.addContact(query.trim());
      const conv = await api.createConversation([contact.contact_id], false);
      onSuccess(conv.id);
    } catch (err: any) {
      setError(err.message || "User not found or failed to add contact");
    } finally {
      setAddingPhone(false);
    }
  };

  const filteredContacts = contacts.filter(c => 
    c.display_name.toLowerCase().includes(query.toLowerCase()) || 
    c.phone_number.includes(query)
  );

  const isPhoneNumber = /^\d+$/.test(query.trim());

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 flex items-center shrink-0 h-16 border-b border-divider">
        <button onClick={onBack} className="text-secondary hover:text-foreground mr-4">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h1 className="text-foreground font-semibold text-xl">New chat</h1>
      </div>
      
      <div className="p-4 shrink-0">
        <div className="bg-background rounded-xl px-4 py-2 flex items-center border border-gray-700">
          <svg className="w-4 h-4 text-secondary mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Name or number" 
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setError(''); // Clear error when typing
            }}
            className="bg-transparent border-none outline-none text-foreground w-full text-sm"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        {!query && (
          <div 
            className="flex items-center px-4 py-3 hover:bg-hover cursor-pointer rounded-lg transition-colors mb-2"
            onClick={onNewGroup}
          >
            <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
              <svg className="w-5 h-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            </div>
            <span className="text-foreground font-medium">New group</span>
          </div>
        )}

        {isPhoneNumber && (
          <div className="mb-4">
            <div className="px-4 py-2 text-xs font-semibold text-secondary uppercase tracking-wider">Find by phone number</div>
            <div 
              className="flex items-center px-4 py-3 hover:bg-hover cursor-pointer rounded-lg transition-colors"
              onClick={handleFindByPhone}
            >
              <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              </div>
              <span className="text-foreground font-medium">{addingPhone ? 'Searching...' : query}</span>
            </div>
            {error && (
              <div className="px-4 py-2 mx-4 mt-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </div>
            )}
          </div>
        )}

        {filteredContacts.length > 0 && (
          <>
            <div className="px-4 py-2 text-xs font-semibold text-secondary uppercase tracking-wider">Contacts</div>
            {filteredContacts.map(c => (
              <div 
                key={c.contact_id} 
                className="flex items-center px-4 py-3 hover:bg-hover cursor-pointer rounded-lg transition-colors"
                onClick={() => handleStartChat(c.contact_id)}
              >
                <Avatar name={c.display_name} />
                <span className="ml-3 text-foreground">{c.display_name}</span>
              </div>
            ))}
          </>
        )}
        
        {!loading && filteredContacts.length === 0 && !isPhoneNumber && (
          <div className="text-center text-secondary mt-8 text-sm">
            No contacts found
          </div>
        )}
      </div>
    </div>
  );
}
