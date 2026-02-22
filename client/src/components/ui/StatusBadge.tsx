import { cn } from "@/lib/utils";

const statusConfig: Record<string, { color: string; label: string }> = {
  pending: { color: "bg-yellow-50 text-yellow-700 border-yellow-200", label: "Pending" },
  reviewing: { color: "bg-blue-50 text-blue-700 border-blue-200", label: "Reviewing" },
  verified: { color: "bg-indigo-50 text-indigo-700 border-indigo-200", label: "Verified" },
  approved: { color: "bg-emerald-50 text-emerald-700 border-emerald-200", label: "Approved" },
  rejected: { color: "bg-red-50 text-red-700 border-red-200", label: "Rejected" },
  completed: { color: "bg-green-50 text-green-700 border-green-200", label: "Completed" },
  paid: { color: "bg-green-50 text-green-700 border-green-200", label: "Paid" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] || { color: "bg-gray-50 text-gray-600 border-gray-200", label: status };
  
  return (
    <span className={cn("px-3 py-1 rounded-full text-xs font-medium border", config.color)}>
      {config.label}
    </span>
  );
}
