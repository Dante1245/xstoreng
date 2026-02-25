import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useCart } from "@/hooks/use-cart";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

function CartContent() {
  const { items, removeItem, updateQuantity, totalAmount, totalItems, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="p-4 md:p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-red-100 rounded-xl">
            <ShoppingCart className="h-6 w-6 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold font-display text-gray-900">Your Cart</h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <ShoppingBag className="h-10 w-10 text-red-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Browse our gadgets and add items to your cart</p>
          <Link href="/gadgets">
            <Button className="bg-red-600 hover:bg-red-700 text-white" data-testid="browse-gadgets-btn">
              <ShoppingBag className="h-4 w-4 mr-2" />
              Browse Gadgets
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-xl">
            <ShoppingCart className="h-6 w-6 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold font-display text-gray-900">Your Cart</h1>
          <span className="bg-red-100 text-red-700 text-sm font-medium px-2.5 py-0.5 rounded-full" data-testid="cart-count-badge">
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </span>
        </div>
        <Button variant="outline" size="sm" onClick={clearCart} className="text-red-600 border-red-200 hover:bg-red-50" data-testid="clear-cart-btn">
          <Trash2 className="h-4 w-4 mr-1" />
          Clear
        </Button>
      </div>

      <div className="space-y-4 mb-8">
        {items.map((item, index) => (
          <motion.div
            key={item.gadgetId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-shadow" data-testid={`cart-item-${item.gadgetId}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {item.image ? (
                    <img
                      src={item.image.startsWith("http") ? item.image : item.image.startsWith("/") ? item.image : `/${item.image}`}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="w-20 h-20 rounded-lg object-cover border border-gray-100"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center">
                      <ShoppingBag className="h-8 w-8 text-gray-400" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate" data-testid={`cart-item-title-${item.gadgetId}`}>{item.title}</h3>
                    <p className="text-red-600 font-bold text-lg" data-testid={`cart-item-price-${item.gadgetId}`}>
                      ₦{parseFloat(item.price).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.gadgetId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      data-testid={`cart-decrease-${item.gadgetId}`}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium" data-testid={`cart-qty-${item.gadgetId}`}>{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(item.gadgetId, item.quantity + 1)}
                      data-testid={`cart-increase-${item.gadgetId}`}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-right min-w-[100px]">
                    <p className="font-bold text-gray-900" data-testid={`cart-subtotal-${item.gadgetId}`}>
                      ₦{(parseFloat(item.price) * item.quantity).toLocaleString()}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => removeItem(item.gadgetId)}
                    data-testid={`cart-remove-${item.gadgetId}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="border-2 border-red-100 bg-red-50/30">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-600 font-medium">Subtotal ({totalItems} items)</span>
            <span className="text-2xl font-bold text-gray-900" data-testid="cart-total">₦{totalAmount.toLocaleString()}</span>
          </div>
          <Link href="/checkout">
            <Button className="w-full bg-red-600 hover:bg-red-700 text-white h-12 text-base font-semibold" data-testid="proceed-checkout-btn">
              Proceed to Checkout
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Cart() {
  return (
    <DashboardLayout>
      <CartContent />
    </DashboardLayout>
  );
}
