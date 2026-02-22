import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/models/auth";

export function useProfile() {
  return useQuery<User>({
    queryKey: [api.profile.get.path],
    queryFn: async () => {
      const res = await fetch(api.profile.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: {
      firstName?: string; lastName?: string; username?: string;
      phoneNumber?: string; email?: string; nationality?: string; profilePhoto?: string;
    }) => {
      const res = await apiRequest("PATCH", api.profile.update.path, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile Updated", description: "Your profile has been saved." });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update profile", variant: "destructive" });
    },
  });
}

export function useSendEmailVerification() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (email: string) => {
      const res = await apiRequest("POST", api.verification.sendEmail.path, { email });
      return res.json() as Promise<{ success: boolean; message: string }>;
    },
    onSuccess: (data) => {
      toast({ title: data.success ? "Code Sent" : "Note", description: data.message });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to send code", variant: "destructive" });
    },
  });
}

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", api.verification.verifyEmail.path, { code });
      return res.json() as Promise<{ success: boolean; message: string }>;
    },
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      }
      toast({ title: data.success ? "Verified" : "Error", description: data.message, variant: data.success ? "default" : "destructive" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Verification failed", variant: "destructive" });
    },
  });
}

export function useSendPhoneVerification() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (phoneNumber: string) => {
      const res = await apiRequest("POST", api.verification.sendPhone.path, { phoneNumber });
      return res.json() as Promise<{ success: boolean; message: string }>;
    },
    onSuccess: (data) => {
      toast({ title: data.success ? "Code Sent" : "Note", description: data.message });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to send code", variant: "destructive" });
    },
  });
}

export function useVerifyPhone() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", api.verification.verifyPhone.path, { code });
      return res.json() as Promise<{ success: boolean; message: string }>;
    },
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: [api.profile.get.path] });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      }
      toast({ title: data.success ? "Verified" : "Error", description: data.message, variant: data.success ? "default" : "destructive" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Verification failed", variant: "destructive" });
    },
  });
}
