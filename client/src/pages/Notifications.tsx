import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, CheckCircle, DollarSign, ShoppingBag, AlertCircle } from "lucide-react";
import { useTrades } from "@/hooks/use-trades";
import { useWithdrawals } from "@/hooks/use-wallet";
import { format } from "date-fns";

export default function NotificationsPage() {
  const { data: trades } = useTrades();
  const { data: withdrawals } = useWithdrawals();

  const notifications = [
    ...(trades?.map(t => ({
      id: `trade-${t.id}`,
      type: 'sale' as const,
      title: t.status === 'completed' ? `Sale Completed` : t.status === 'approved' ? `Sale Approved` : t.status === 'rejected' ? `Sale Rejected` : `Sale ${t.status}`,
      message: `${t.assetName} - $${t.amount} (₦${Number(t.ngnAmount).toLocaleString()})`,
      date: new Date(t.updatedAt || t.createdAt),
      status: t.status,
    })) || []),
    ...(withdrawals?.map(w => ({
      id: `withdrawal-${w.id}`,
      type: 'withdrawal' as const,
      title: w.status === 'paid' ? `Withdrawal Paid` : w.status === 'approved' ? `Withdrawal Approved` : w.status === 'rejected' ? `Withdrawal Rejected` : `Withdrawal ${w.status}`,
      message: `₦${Number(w.amount).toLocaleString()} via ${w.payoutMethod}`,
      date: new Date(w.updatedAt || w.createdAt),
      status: w.status,
    })) || []),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const getIcon = (type: string, status: string) => {
    if (status === 'completed' || status === 'paid' || status === 'approved') return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (status === 'rejected') return <AlertCircle className="w-5 h-5 text-red-500" />;
    if (type === 'sale') return <DollarSign className="w-5 h-5 text-blue-500" />;
    return <ShoppingBag className="w-5 h-5 text-orange-500" />;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Bell className="w-6 h-6 text-primary" />
          <h1 className="text-3xl font-bold font-display text-gray-900" data-testid="text-notifications-title">Notifications</h1>
        </div>

        {notifications.length === 0 ? (
          <Card className="bg-white border-gray-100 shadow-sm">
            <CardContent className="py-16 text-center">
              <Bell className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500">No notifications yet</p>
              <p className="text-sm text-gray-400 mt-1">Your activity updates will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <Card key={n.id} className="bg-white border-gray-100 shadow-sm hover:shadow-md transition-shadow" data-testid={`card-notification-${n.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 p-2 rounded-lg bg-gray-50">{getIcon(n.type, n.status)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-800">{n.title}</p>
                      <p className="text-sm text-gray-500">{n.message}</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{format(n.date, 'MMM dd, HH:mm')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
