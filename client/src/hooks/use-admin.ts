import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { GadgetListing, PlatformWallet } from "@shared/schema";

export function useAdminStats() {
  return useQuery({
    queryKey: [api.admin.stats.path],
    queryFn: async () => {
      const res = await fetch(api.admin.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.admin.stats.responses[200].parse(await res.json());
    },
  });
}

export function useAdminGadgets() {
  return useQuery<GadgetListing[]>({
    queryKey: ["/api/admin/gadgets"],
    queryFn: async () => {
      const res = await fetch("/api/admin/gadgets", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch gadgets");
      return res.json();
    },
  });
}

export function useUpdateGadget() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await apiRequest("PUT", `/api/gadgets/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gadgets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/gadgets"] });
      toast({ title: "Gadget Updated", description: "Gadget listing has been updated." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useAdminCreditWallet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { userId: string; amount: string; description: string }) => {
      const res = await apiRequest("POST", "/api/admin/credit-wallet", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.wallet.balance.path] });
      toast({ title: "Payment Sent", description: "Wallet has been credited successfully." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUsers() {
  return useQuery({
    queryKey: [api.users.list.path],
    queryFn: async () => {
      const res = await fetch(api.users.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch users");
      return res.json();
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: string }) => {
      const url = buildUrl(api.users.updateRole.path, { id });
      const res = await apiRequest("PATCH", url, { role });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.users.list.path] });
      toast({ title: "Role Updated", description: "User role has been updated." });
    },
  });
}

export function usePlatformWallets() {
  return useQuery<PlatformWallet[]>({
    queryKey: ["/api/platform-wallets"],
    queryFn: async () => {
      const res = await fetch("/api/platform-wallets", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch platform wallets");
      return res.json();
    },
  });
}

export function useAdminPlatformWallets() {
  return useQuery<PlatformWallet[]>({
    queryKey: [api.platformWallets.adminList.path],
    queryFn: async () => {
      const res = await fetch(api.platformWallets.adminList.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch platform wallets");
      return res.json();
    },
  });
}

export function useCreatePlatformWallet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { network: string; walletAddress: string; label: string; isActive?: boolean }) => {
      const res = await apiRequest("POST", api.platformWallets.create.path, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.adminList.path] });
      toast({ title: "Wallet Added", description: "Platform wallet address has been added." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdatePlatformWallet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const url = buildUrl(api.platformWallets.update.path, { id });
      const res = await apiRequest("PUT", url, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.adminList.path] });
      toast({ title: "Wallet Updated", description: "Platform wallet has been updated." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeletePlatformWallet() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.platformWallets.delete.path, { id });
      const res = await apiRequest("DELETE", url);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.platformWallets.adminList.path] });
      toast({ title: "Wallet Deleted", description: "Platform wallet has been removed." });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
