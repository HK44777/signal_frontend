const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'An error occurred';
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorData.message || errorDetail;
    } catch (e) {
      // Ignore if not JSON
    }
    throw new Error(errorDetail);
  }

  // Handle empty responses
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

export const api = {
  login: (phone: string) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ phone_number: phone }) }),

  register: (phone: string, displayName: string) =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phone, display_name: displayName })
    }),

  verifyOtp: (phone: string, otp: string) =>
    apiFetch('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone_number: phone, otp })
    }),

  getMe: () => apiFetch('/auth/me'),

  getContacts: () => apiFetch('/contacts'),
  searchContacts: (query: string) => apiFetch(`/contacts/search?q=${encodeURIComponent(query)}`),
  addContact: (phoneNumber: string) =>
    apiFetch('/contacts', { method: 'POST', body: JSON.stringify({ contact_phone_number: phoneNumber }) }),

  getConversations: () => apiFetch('/conversations'),
  searchMessages: (query: string, conversationId?: number) => apiFetch(`/conversations/search/messages?q=${encodeURIComponent(query)}${conversationId ? `&conversation_id=${conversationId}` : ''}`),
  createConversation: (participantIds: number[], isGroup: boolean, name?: string) =>
    apiFetch('/conversations', {
      method: 'POST',
      body: JSON.stringify({ participant_ids: participantIds, is_group: isGroup, name })
    }),
  getConversationDetails: (conversationId: number) => apiFetch(`/conversations/${conversationId}`),

  getMessages: (conversationId: number, limit: number = 50, beforeId?: number) =>
    apiFetch(`/conversations/${conversationId}/messages?limit=${limit}${beforeId ? `&before_id=${beforeId}` : ''}`),

  sendMessage: (conversationId: number, content: string, reply_to_id?: number) =>
    apiFetch(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content, reply_to_id })
    }),

  addGroupParticipants: (conversationId: number, userIds: number[]) =>
    apiFetch(`/conversations/${conversationId}/participants`, {
      method: 'POST',
      body: JSON.stringify({ user_ids: userIds })
    }),

  makeAdmin: (conversationId: number, userId: number) =>
    apiFetch(`/conversations/${conversationId}/participants/${userId}/admin`, {
      method: 'POST'
    }),

  demoteAdmin: (conversationId: number, userId: number) =>
    apiFetch(`/conversations/${conversationId}/participants/${userId}/admin`, {
      method: 'DELETE'
    }),

  removeGroupParticipant: (conversationId: number, userId: number) =>
    apiFetch(`/conversations/${conversationId}/participants/${userId}`, {
      method: 'DELETE'
    })
};
