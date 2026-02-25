import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useCart } from "@/hooks/use-cart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ShoppingBag, Wallet, CreditCard, Building2, Truck, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";

const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara",
  "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau",
  "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
];

type PaymentMethod = "wallet" | "paystack_card" | "paystack_transfer";

function CheckoutContent() {
  const { items, totalAmount, clearCart } = useCart();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("wallet");
  const [orderCreated, setOrderCreated] = useState(false);

  const [form, setForm] = useState({
    deliveryFullName: "",
    deliveryPhone: "",
    deliveryAddress: "",
    deliveryCity: "",
    deliveryState: "",
    deliveryNotes: "",
  });

  const { data: walletData } = useQuery<{ balance: number }>({
    queryKey: ["/api/wallet/balance"],
  });
  const walletBalance = walletData?.balance ?? 0;

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/orders", {
        ...form,
        items: items.map(i => ({ gadgetId: i.gadgetId, title: i.title, price: i.price, image: i.image, quantity: i.quantity })),
        totalAmount: totalAmount.toString(),
        paymentMethod,
      });
      return await res.json();
    },
    onSuccess: async (order: any) => {
      if (paymentMethod === "wallet") {
        try {
          const payRes = await apiRequest("POST", `/api/orders/${order.id}/pay/wallet`);
          const paidOrder = await payRes.json();
          clearCart();
          queryClient.invalidateQueries({ queryKey: ["/api/wallet/balance"] });
          queryClient.invalidateQueries({ queryKey: ["/api/wallet/transactions"] });
          queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
          setOrderCreated(true);
          toast({ title: "Order placed!", description: "Payment successful. Your order is being processed." });
          setTimeout(() => navigate("/orders"), 2000);
        } catch (e: any) {
          toast({ title: "Payment failed", description: e.message, variant: "destructive" });
        }
      } else {
        try {
          const callbackUrl = `${window.location.origin}/orders?verify=${order.id}`;
          const payRes = await apiRequest("POST", `/api/orders/${order.id}/pay/paystack`, { callbackUrl });
          const { authorization_url } = await payRes.json();
          clearCart();
          window.location.href = authorization_url;
        } catch (e: any) {
          toast({ title: "Payment failed", description: e.message, variant: "destructive" });
        }
      }
    },
    onError: (e: any) => {
      toast({ title: "Order failed", description: e.message, variant: "destructive" });
    },
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const isFormValid = form.deliveryFullName && form.deliveryPhone && form.deliveryAddress && form.deliveryCity && form.deliveryState;

  if (items.length === 0 && !orderCreated) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-red-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No items to checkout</h2>
          <p className="text-gray-500 mb-6">Add some gadgets to your cart first</p>
          <Link href="/gadgets">
            <Button className="bg-red-600 hover:bg-red-700 text-white" data-testid="browse-gadgets-btn">
              Browse Gadgets
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (orderCreated) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 rounded-full bg-green-50 flex items-center justify-center mb-6">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-500 mb-6">Your order is being processed. Redirecting to orders...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/cart">
          <Button variant="ghost" size="icon" className="mr-1" data-testid="back-to-cart-btn">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="p-2 bg-red-100 rounded-xl">
          <Truck className="h-6 w-6 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold font-display text-gray-900">Checkout</h1>
      </div>

      <div className="space-y-6">
        <Card className="border border-gray-200 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Truck className="h-5 w-5 text-red-600" />
              Delivery Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input id="fullName" placeholder="John Doe" value={form.deliveryFullName} onChange={e => handleChange("deliveryFullName", e.target.value)} data-testid="input-delivery-name" />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input id="phone" placeholder="080XXXXXXXX" value={form.deliveryPhone} onChange={e => handleChange("deliveryPhone", e.target.value)} data-testid="input-delivery-phone" />
              </div>
            </div>
            <div>
              <Label htmlFor="address">Delivery Address *</Label>
              <Textarea id="address" placeholder="Street address, house number..." value={form.deliveryAddress} onChange={e => handleChange("deliveryAddress", e.target.value)} data-testid="input-delivery-address" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input id="city" placeholder="Lagos" value={form.deliveryCity} onChange={e => handleChange("deliveryCity", e.target.value)} data-testid="input-delivery-city" />
              </div>
              <div>
                <Label htmlFor="state">State *</Label>
                <Select value={form.deliveryState} onValueChange={v => handleChange("deliveryState", v)}>
                  <SelectTrigger data-testid="select-delivery-state">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {NIGERIAN_STATES.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="notes">Delivery Notes (optional)</Label>
              <Textarea id="notes" placeholder="Any special instructions..." value={form.deliveryNotes} onChange={e => handleChange("deliveryNotes", e.target.value)} data-testid="input-delivery-notes" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-gray-200 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-red-600" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <button
              onClick={() => setPaymentMethod("wallet")}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                paymentMethod === "wallet" ? "border-red-500 bg-red-50/50" : "border-gray-200 hover:border-gray-300"
              }`}
              data-testid="payment-wallet"
            >
              <div className={`p-2 rounded-lg ${paymentMethod === "wallet" ? "bg-red-100" : "bg-gray-100"}`}>
                <Wallet className={`h-5 w-5 ${paymentMethod === "wallet" ? "text-red-600" : "text-gray-500"}`} />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-gray-900">Wallet Balance</p>
                <p className="text-sm text-gray-500">Pay from your XspaceNG wallet — ₦{walletBalance.toLocaleString()} available</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "wallet" ? "border-red-500" : "border-gray-300"}`}>
                {paymentMethod === "wallet" && <div className="w-2.5 h-2.5 rounded-full bg-red-500" />}
              </div>
            </button>

            <button
              onClick={() => setPaymentMethod("paystack_card")}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                paymentMethod === "paystack_card" ? "border-red-500 bg-red-50/50" : "border-gray-200 hover:border-gray-300"
              }`}
              data-testid="payment-paystack-card"
            >
              <div className={`p-2 rounded-lg ${paymentMethod === "paystack_card" ? "bg-red-100" : "bg-gray-100"}`}>
                <CreditCard className={`h-5 w-5 ${paymentMethod === "paystack_card" ? "text-red-600" : "text-gray-500"}`} />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-gray-900">Pay with Card</p>
                <p className="text-sm text-gray-500">Visa, Mastercard, or Verve via Paystack</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "paystack_card" ? "border-red-500" : "border-gray-300"}`}>
                {paymentMethod === "paystack_card" && <div className="w-2.5 h-2.5 rounded-full bg-red-500" />}
              </div>
            </button>

            <button
              onClick={() => setPaymentMethod("paystack_transfer")}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                paymentMethod === "paystack_transfer" ? "border-red-500 bg-red-50/50" : "border-gray-200 hover:border-gray-300"
              }`}
              data-testid="payment-paystack-transfer"
            >
              <div className={`p-2 rounded-lg ${paymentMethod === "paystack_transfer" ? "bg-red-100" : "bg-gray-100"}`}>
                <Building2 className={`h-5 w-5 ${paymentMethod === "paystack_transfer" ? "text-red-600" : "text-gray-500"}`} />
              </div>
              <div className="text-left flex-1">
                <p className="font-semibold text-gray-900">Bank Transfer</p>
                <p className="text-sm text-gray-500">Pay via bank transfer through Paystack</p>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === "paystack_transfer" ? "border-red-500" : "border-gray-300"}`}>
                {paymentMethod === "paystack_transfer" && <div className="w-2.5 h-2.5 rounded-full bg-red-500" />}
              </div>
            </button>
          </CardContent>
        </Card>

        <Card className="border-2 border-red-100 bg-red-50/30">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>
            <div className="space-y-2 mb-4">
              {items.map(item => (
                <div key={item.gadgetId} className="flex justify-between text-sm" data-testid={`summary-item-${item.gadgetId}`}>
                  <span className="text-gray-600">{item.title} × {item.quantity}</span>
                  <span className="font-medium text-gray-900">₦{(parseFloat(item.price) * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-red-200 pt-3 flex justify-between items-center">
              <span className="font-semibold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-red-600" data-testid="checkout-total">₦{totalAmount.toLocaleString()}</span>
            </div>

            {paymentMethod === "wallet" && walletBalance < totalAmount && (
              <p className="text-sm text-red-600 mt-3 bg-red-100 p-2 rounded-lg" data-testid="insufficient-balance-warning">
                Insufficient wallet balance. You need ₦{(totalAmount - walletBalance).toLocaleString()} more.
              </p>
            )}

            <Button
              className="w-full mt-6 bg-red-600 hover:bg-red-700 text-white h-12 text-base font-semibold"
              disabled={!isFormValid || createOrderMutation.isPending || (paymentMethod === "wallet" && walletBalance < totalAmount)}
              onClick={() => createOrderMutation.mutate()}
              data-testid="place-order-btn"
            >
              {createOrderMutation.isPending ? (
                <><Loader2 className="h-5 w-5 mr-2 animate-spin" /> Processing...</>
              ) : (
                <>Place Order — ₦{totalAmount.toLocaleString()}</>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Checkout() {
  return (
    <DashboardLayout>
      <CheckoutContent />
    </DashboardLayout>
  );
}
