import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { GadgetListing } from "@shared/schema";

export function useGadgetListings() {
  return useQuery<GadgetListing[]>({
    queryKey: ["/api/gadgets"],
  });
}

export function useMyGadgetListings() {
  return useQuery<GadgetListing[]>({
    queryKey: ["/api/gadgets/mine"],
  });
}

export function useGadgetListing(id: number) {
  return useQuery<GadgetListing>({
    queryKey: ["/api/gadgets", id],
    enabled: !!id,
  });
}

export function useCreateGadgetListing() {
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/gadgets", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gadgets"] });
    },
  });
}

export function useUploadImages() {
  return useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(f => formData.append("images", f));
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Upload failed");
      return res.json() as Promise<{ urls: string[] }>;
    },
  });
}
