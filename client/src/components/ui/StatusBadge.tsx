import { cn } from "@/lib/utils";

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20", label: "Pending" },
  reviewing: { color: "bg-blue-500/10 text-blue-500 border-blue-500/20", label: "Reviewing" },
  verified: { color: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20", label: "Verified" },
  approved: { color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20", label: "Approved" },
  rejected: { color: "bg-red-500/10 text-red-500 border-red-500/20", label: "Rejected" },
  completed: { color: "bg-green-500/10 text-green-500 border-green-500/20", label: "Completed" },
  paid: { color: "bg-green-500/10 text-green-500 border-green-500/20", label: "Paid" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || { color: "bg-gray-500/10 text-gray-500", label: status };
  
  return (
    <span className={cn("px-3 py-1 rounded-full text-xs font-medium border", config.color)}>
      {config.label}
    </span>
  );
}
