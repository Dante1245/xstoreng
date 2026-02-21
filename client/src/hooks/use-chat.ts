import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useChatMessages(tradeId: number) {
  return useQuery({
    queryKey: [api.chat.list.path, tradeId],
    queryFn: async () => {
      const url = buildUrl(api.chat.list.path, { id: tradeId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return api.chat.list.responses[200].parse(await res.json());
    },
    enabled: !!tradeId,
    refetchInterval: 3000, // Poll every 3s
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ tradeId, content }: { tradeId: number; content: string }) => {
      const url = buildUrl(api.chat.send.path, { id: tradeId });
      const res = await fetch(url, {
        method: api.chat.send.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to send message");
      return api.chat.send.responses[201].parse(await res.json());
    },
    onSuccess: (_, { tradeId }) => {
      queryClient.invalidateQueries({ queryKey: [api.chat.list.path, tradeId] });
    },
  });
}
