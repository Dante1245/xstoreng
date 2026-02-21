import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useRates() {
  return useQuery({
    queryKey: [api.rates.list.path],
    queryFn: async () => {
      const res = await fetch(api.rates.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch rates");
      return api.rates.list.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateRate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ assetName, buyRate, sellRate }: { assetName: string; buyRate: string; sellRate: string }) => {
      const url = buildUrl(api.rates.update.path, { assetName });
      const res = await fetch(url, {
        method: api.rates.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ buyRate, sellRate }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update rate");
      return api.rates.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rates.list.path] });
      toast({ title: "Rates Updated", description: "Exchange rates updated successfully." });
    },
  });
}
