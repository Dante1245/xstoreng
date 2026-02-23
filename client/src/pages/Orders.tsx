import { useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Package, Clock, Truck, CheckCircle2, XCircle, ShoppingBag, Loader2 } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import type { Order } from "@shared/schema";

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700 border-yellow-200", icon: Clock },
  processing: { label: "Processing", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Package },
  shipped: { label: "Shipped", color: "bg-purple-100 text-purple-700 border-purple-200", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle2 },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
};

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: { label: "Unpaid", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  paid: { label: "Paid", color: "bg-green-100 text-green-700 border-green-200" },
  failed: { label: "Failed", color: "bg-red-100 text-red-700 border-red-200" },
  refunded: { label: "Refunded", color: "bg-gray-100 text-gray-700 border-gray-200" },
};

function OrdersContent() {
  const { toast } = useToast();
  const searchParams = useSearch();
  const verifyOrderId = new URLSearchParams(searchParams).get("verify");

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const verifyMutation = useMutation({
    mutationFn: async (orderId: number) => {
      const res = await apiRequest("GET", `/api/orders/${orderId}/pay/paystack/verify`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      toast({ title: "Payment verified!", description: "Your order is being processed." });
    },
    onError: (e: any) => {
      toast({ title: "Payment verification", description: e.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (verifyOrderId) {
      const id = parseInt(verifyOrderId);
      if (!isNaN(id)) verifyMutation.mutate(id);
    }
  }, [verifyOrderId]);

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-red-100 rounded-xl">
          <Package className="h-6 w-6 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold font-display text-gray-900">My Orders</h1>
        {orders.length > 0 && (
          <span className="bg-red-100 text-red-700 text-sm font-medium px-2.5 py-0.5 rounded-full" data-testid="orders-count">
            {orders.length}
          </span>
        )}
      </div>

      {orders.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-red-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Your gadget orders will appear here</p>
          <Link href="/gadgets">
            <Button className="bg-red-600 hover:bg-red-700 text-white" data-testid="browse-gadgets-btn">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Browse Gadgets
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => {
            const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const payStatusCfg = PAYMENT_STATUS_CONFIG[order.paymentStatus] || PAYMENT_STATUS_CONFIG.pending;
            const StatusIcon = statusCfg.icon;
            const items = (order.items as any[]) || [];

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow" data-testid={`order-${order.id}`}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${statusCfg.color.split(" ")[0]}`}>
                          <StatusIcon className={`h-4 w-4 ${statusCfg.color.split(" ")[1]}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900" data-testid={`order-id-${order.id}`}>Order #{order.id}</p>
                          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline" className={payStatusCfg.color} data-testid={`order-payment-${order.id}`}>{payStatusCfg.label}</Badge>
                        <Badge variant="outline" className={statusCfg.color} data-testid={`order-status-${order.id}`}>{statusCfg.label}</Badge>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      {items.map((item: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 py-1">
                          {item.image ? (
                            <img
                              src={item.image.startsWith("/") ? item.image : `/${item.image}`}
                              alt={item.title}
                              className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                              <ShoppingBag className="h-4 w-4 text-gray-400" />
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{item.title}</p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">₦{(parseFloat(item.price) * item.quantity).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-100 pt-3 flex items-center justify-between">
                      <div className="text-sm text-gray-500">
                        <Truck className="h-4 w-4 inline mr-1" />
                        {order.deliveryCity}, {order.deliveryState}
                      </div>
                      <p className="text-lg font-bold text-red-600" data-testid={`order-total-${order.id}`}>
                        ₦{parseFloat(order.totalAmount).toLocaleString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <DashboardLayout>
      <OrdersContent />
    </DashboardLayout>
  );
}
