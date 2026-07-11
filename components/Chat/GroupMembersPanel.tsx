'use client';
import React, { useState, useEffect } from 'react';
import Avatar from '../ui/Avatar';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Modal from '../ui/Modal';

export default function GroupMembersPanel({ conversationId, participants, createdBy, onClose, onRefresh }: { 
  conversationId: number, 
  participants: any[], 
  createdBy?: number,
  onClose: () => void,
  onRefresh: () => void
}) {
  const { user } = useAuth();
  const router = useRouter();
  const isAdmin = participants.find(p => p.id === user?.id)?.is_admin;
  const [showAdd, setShowAdd] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [contacts, setContacts] = useState<any[]>([]);

  useEffect(() => {
    if (showAdd) {
      api.getContacts().then(setContacts).catch(console.error);
    }
  }, [showAdd]);

  const handleRemove = async (userId: number) => {
    try {
      await api.removeGroupParticipant(conversationId, userId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLeaveGroup = async () => {
    if (!user) return;
    try {
      await api.removeGroupParticipant(conversationId, user.id);
      setShowLeaveModal(false);
      onRefresh(); // This will fetch details again, user won't be in participants
    } catch (err) {
      console.error(err);
    }
  };

  const handleMakeAdmin = async (userId: number) => {
    try {
      await api.makeAdmin(conversationId, userId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDemoteAdmin = async (userId: number) => {
    try {
      await api.demoteAdmin(conversationId, userId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (userId: number) => {
    try {
      await api.addGroupParticipants(conversationId, [userId]);
      setShowAdd(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const availableContacts = contacts.filter(c => !participants.some(p => p.id === c.contact_id));

  return (
    <div className="w-[300px] border-l border-divider bg-sidebar flex flex-col shrink-0">
      <div className="h-16 border-b border-divider flex items-center justify-between px-4 shrink-0">
        <h2 className="text-foreground font-semibold">Group Members</h2>
        <button onClick={onClose} className="text-secondary hover:text-foreground">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isAdmin && !showAdd && (
          <button 
            onClick={() => setShowAdd(true)}
            className="w-full py-2 bg-hover text-accent rounded-lg text-sm font-medium hover:bg-hover transition-colors"
          >
            + Add Member
          </button>
        )}
        
        {showAdd && (
          <div className="bg-background rounded-lg p-2 border border-divider">
            <div className="text-xs text-secondary mb-2 px-2 flex justify-between">
              <span>Select contact</span>
              <button onClick={() => setShowAdd(false)} className="hover:text-foreground">Cancel</button>
            </div>
            {availableContacts.map(c => (
              <div key={c.contact_id} onClick={() => handleAdd(c.contact_id)} className="flex items-center p-2 hover:bg-hover rounded cursor-pointer">
                <Avatar name={c.display_name} size="sm" />
                <span className="text-foreground text-sm ml-2">{c.display_name}</span>
              </div>
            ))}
            {availableContacts.length === 0 && <div className="text-secondary text-xs p-2 text-center">No available contacts</div>}
          </div>
        )}

        <div>
          {participants.map(p => (
            <div key={p.id} className="flex items-center justify-between p-2 hover:bg-hover/50 rounded-lg group">
              <div className="flex items-center flex-1 min-w-0">
                <Avatar name={p.display_name} size="sm" />
                <div className="ml-3 truncate">
                  <span className="text-foreground text-sm">{p.display_name} {p.id === user?.id && "(You)"}</span>
                  {p.id === createdBy ? (
                    <div className="text-[10px] text-green-500 uppercase tracking-wider font-bold">Creator</div>
                  ) : p.is_admin ? (
                    <div className="text-[10px] text-accent uppercase tracking-wider font-bold">Admin</div>
                  ) : null}
                </div>
              </div>
              
              {isAdmin && p.id !== user?.id && p.id !== createdBy && (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2 shrink-0">
                  {user?.id === createdBy && (
                    <>
                      {p.is_admin ? (
                        <button 
                          onClick={() => handleDemoteAdmin(p.id)}
                          title="Remove Admin"
                          className="text-orange-500 bg-orange-500/10 p-1.5 rounded hover:bg-orange-500/20 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleMakeAdmin(p.id)}
                          title="Make Admin"
                          className="text-accent bg-accent/10 p-1.5 rounded hover:bg-accent/20 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                          </svg>
                        </button>
                      )}
                    </>
                  )}
                  
                  {(user?.id === createdBy || !p.is_admin) && (
                    <button 
                      onClick={() => handleRemove(p.id)}
                      title="Remove from Group"
                      className="text-red-500 bg-red-500/10 p-1.5 rounded hover:bg-red-500/20 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Leave Group Button */}
      <div className="p-4 border-t border-divider shrink-0">
        <button 
          onClick={() => setShowLeaveModal(true)}
          className="w-full py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center space-x-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Leave Group</span>
        </button>
      </div>

      <Modal isOpen={showLeaveModal} onClose={() => setShowLeaveModal(false)} title="Leave Group">
        <div className="text-secondary mb-6">
          Are you sure you want to leave this group? You will no longer be able to send or receive messages here.
        </div>
        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => setShowLeaveModal(false)}
            className="px-4 py-2 rounded-lg text-foreground bg-hover hover:bg-active transition-colors font-medium"
          >
            Cancel
          </button>
          <button 
            onClick={handleLeaveGroup}
            className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors font-medium"
          >
            Leave
          </button>
        </div>
      </Modal>
    </div>
  );
}
