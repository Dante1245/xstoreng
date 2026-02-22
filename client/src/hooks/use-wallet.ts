import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { InsertWithdrawal } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useWalletBalance() {
  return useQuery({
    queryKey: [api.wallet.balance.path],
    queryFn: async () => {
      const res = await fetch(api.wallet.balance.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch balance");
      return api.wallet.balance.responses[200].parse(await res.json());
    },
  });
}

export function useWalletTransactions() {
  return useQuery({
    queryKey: [api.wallet.transactions.path],
    queryFn: async () => {
      const res = await fetch(api.wallet.transactions.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return api.wallet.transactions.responses[200].parse(await res.json());
    },
  });
}

export function useWithdrawals() {
  return useQuery({
    queryKey: [api.withdrawals.list.path],
    queryFn: async () => {
      const res = await fetch(api.withdrawals.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch withdrawals");
      return api.withdrawals.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateWithdrawal() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: Omit<InsertWithdrawal, 'userId'>) => {
      const res = await fetch(api.withdrawals.create.path, {
        method: api.withdrawals.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to request withdrawal");
      }
      return api.withdrawals.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.wallet.balance.path] });
      queryClient.invalidateQueries({ queryKey: [api.withdrawals.list.path] });
      toast({ title: "Withdrawal Requested", description: "Your request is pending approval." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useUpdateWithdrawalStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status, rejectionReason }: { id: number; status: string; rejectionReason?: string }) => {
      const url = buildUrl(api.withdrawals.updateStatus.path, { id });
      const res = await fetch(url, {
        method: api.withdrawals.updateStatus.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason }),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update withdrawal");
      return api.withdrawals.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.withdrawals.list.path] });
      toast({ title: "Success", description: "Withdrawal status updated." });
    },
  });
}
