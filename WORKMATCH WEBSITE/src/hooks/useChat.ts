import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchConversations, fetchChatMessages, sendMessage } from '../api/index';

export const useChatConversations = () => {
  return useQuery({
    queryKey: ['chatConversations'],
    queryFn: async () => {
      const res = await fetchConversations();
      return res.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useChatMessages = (otherUserId: number) => {
  return useQuery({
    queryKey: ['chatMessages', otherUserId],
    queryFn: async () => {
      const res = await fetchChatMessages(otherUserId);
      return res.data;
    },
    enabled: !!otherUserId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await sendMessage(data);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.receiver] });
    },
  });
};
