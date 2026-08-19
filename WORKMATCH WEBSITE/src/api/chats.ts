import api from './api';

export const fetchConversations = () =>
  api.get('/chats/conversations/');

export const fetchChatMessages = (userId: number) =>
  api.get('/chats/', { params: { user_id: userId } });

export const sendMessage = (data: { receiver: number; message: string }) =>
  api.post('/chats/', data);

export const markMessagesSeen = (senderId: number) =>
  api.post('/chats/mark_seen/', { sender_id: senderId });
