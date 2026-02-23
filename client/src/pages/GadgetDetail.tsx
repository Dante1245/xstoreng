import { useState } from "react";
import { useGadgetListing } from "@/hooks/use-gadgets";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TiltCard } from "@/components/ui/TiltCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ShoppingCart, Check, Smartphone, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";

const CONDITION_LABELS: Record<string, string> = {
  brand_new: "Brand New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
};

const CONDITION_COLORS: Record<string, string> = {
  brand_new: "bg-green-100 text-green-700 border-green-200",
  like_new: "bg-red-100 text-red-700 border-red-200",
  good: "bg-yellow-100 text-yellow-700 border-yellow-200",
  fair: "bg-orange-100 text-orange-700 border-orange-200",
};

export default function GadgetDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: listing, isLoading } = useGadgetListing(Number(params.id));
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const [currentImage, setCurrentImage] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="aspect-video shimmer-loading rounded-2xl" />
          <div className="h-8 shimmer-loading rounded w-1/2" />
          <div className="h-4 shimmer-loading rounded w-1/3" />
        </div>
      </DashboardLayout>
    );
  }

  if (!listing) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4 text-gray-800">Gadget not found</h2>
          <Link href="/gadgets">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Shop</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const images = listing.images || [];

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/gadgets">
          <Button variant="ghost" className="mb-2 text-gray-600" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Shop
          </Button>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-3"
          >
            <TiltCard className="rounded-2xl" tiltAmount={5}>
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 border border-gray-100 shadow-sm depth-shadow">
                {images.length > 0 ? (
                  <motion.img 
                    key={currentImage}
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    src={images[currentImage]} 
                    alt={listing.title} 
                    className="w-full h-full object-cover" 
                    data-testid="img-main" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Smartphone className="w-24 h-24 text-gray-200" />
                  </div>
                )}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImage(i => (i === 0 ? images.length - 1 : i - 1))}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white shadow-md transition-all duration-200 hover:scale-110"
                      data-testid="button-prev-image"
                    >
                      <ChevronLeft className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      onClick={() => setCurrentImage(i => (i === images.length - 1 ? 0 : i + 1))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white shadow-md transition-all duration-200 hover:scale-110"
                      data-testid="button-next-image"
                    >
                      <ChevronRight className="w-5 h-5 text-gray-700" />
                    </button>
                  </>
                )}
              </div>
            </TiltCard>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all duration-200 ${i === currentImage ? "border-red-500 shadow-md scale-105" : "border-gray-200 hover:border-gray-300"}`}
                    data-testid={`button-thumbnail-${i}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            <div>
              <Badge className={`${CONDITION_COLORS[listing.condition] || ""} border mb-3`}>
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </Badge>
              <h1 className="text-2xl font-bold font-display text-gray-900" data-testid="text-listing-title">{listing.title}</h1>
              <p className="text-gray-500 mt-1">{listing.brand} {listing.model}</p>
            </div>

            <motion.div 
              className="text-3xl font-bold font-mono text-red-600"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              data-testid="text-listing-price"
            >
              ₦{Number(listing.price).toLocaleString()}
            </motion.div>

            <Card className="bg-gray-50 border-gray-100 depth-shadow">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Specifications</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-400">Category</span>
                    <p className="font-medium text-gray-800">{listing.category}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Brand</span>
                    <p className="font-medium text-gray-800">{listing.brand}</p>
                  </div>
                  {listing.storage && (
                    <div>
                      <span className="text-gray-400">Storage</span>
                      <p className="font-medium text-gray-800">{listing.storage}</p>
                    </div>
                  )}
                  {listing.color && (
                    <div>
                      <span className="text-gray-400">Color</span>
                      <p className="font-medium text-gray-800">{listing.color}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {listing.features && listing.features.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Key Features</h3>
                <ul className="space-y-1.5">
                  {listing.features.map((feat, i) => (
                    <motion.li 
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      className="flex items-center gap-2 text-sm text-gray-700"
                    >
                      <Check className="w-4 h-4 text-green-500 shrink-0" />
                      <span>{feat}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}

            {listing.description && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Description</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{listing.description}</p>
              </div>
            )}

            <Button
              className={`w-full h-12 text-lg font-bold rounded-xl btn-3d shine-effect ${
                justAdded
                  ? "bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-200/50"
                  : "bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200/50"
              }`}
              data-testid="button-add-to-cart"
              onClick={() => {
                const images = listing.images as string[] | null;
                addItem({
                  gadgetId: listing.id,
                  title: listing.title,
                  price: listing.price,
                  image: images?.[0],
                });
                setJustAdded(true);
                toast({ title: "Added to cart", description: `${listing.title} added to your cart` });
                setTimeout(() => setJustAdded(false), 2000);
              }}
            >
              {justAdded ? (
                <><CheckCircle2 className="w-5 h-5 mr-2" /> Added!</>
              ) : (
                <><ShoppingCart className="w-5 h-5 mr-2" /> Add to Cart</>
              )}
            </Button>
            {items.some(i => i.gadgetId === listing.id) && !justAdded && (
              <Link href="/cart">
                <Button variant="outline" className="w-full mt-2 border-red-200 text-red-600 hover:bg-red-50" data-testid="go-to-cart-btn">
                  <ShoppingCart className="w-4 h-4 mr-2" /> View Cart ({items.find(i => i.gadgetId === listing.id)?.quantity})
                </Button>
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
