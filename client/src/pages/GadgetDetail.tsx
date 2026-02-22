import { useState } from "react";
import { useGadgetListing } from "@/hooks/use-gadgets";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MessageCircle, Check, Smartphone, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useParams } from "wouter";

const CONDITION_LABELS: Record<string, string> = {
  brand_new: "Brand New",
  like_new: "Like New",
  good: "Good",
  fair: "Fair",
};

const CONDITION_COLORS: Record<string, string> = {
  brand_new: "bg-green-500/10 text-green-400 border-green-500/20",
  like_new: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  good: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  fair: "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

export default function GadgetDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: listing, isLoading } = useGadgetListing(Number(params.id));
  const { user } = useAuth();
  const [currentImage, setCurrentImage] = useState(0);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="aspect-video bg-muted rounded-2xl animate-pulse" />
          <div className="h-8 bg-muted rounded w-1/2 animate-pulse" />
          <div className="h-4 bg-muted rounded w-1/3 animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  if (!listing) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Gadget not found</h2>
          <Link href="/gadgets">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Marketplace</Button>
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
          <Button variant="ghost" className="mb-2" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Marketplace
          </Button>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
              {images.length > 0 ? (
                <img src={images[currentImage]} alt={listing.title} className="w-full h-full object-cover" data-testid="img-main" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Smartphone className="w-24 h-24 text-muted-foreground/20" />
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentImage(i => (i === 0 ? images.length - 1 : i - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                    data-testid="button-prev-image"
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={() => setCurrentImage(i => (i === images.length - 1 ? 0 : i + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                    data-testid="button-next-image"
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${i === currentImage ? "border-primary" : "border-border"}`}
                    data-testid={`button-thumbnail-${i}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <Badge className={`${CONDITION_COLORS[listing.condition] || ""} border mb-3`}>
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </Badge>
              <h1 className="text-2xl font-bold font-display" data-testid="text-listing-title">{listing.title}</h1>
              <p className="text-muted-foreground mt-1">{listing.brand} {listing.model}</p>
            </div>

            <div className="text-3xl font-bold font-mono text-primary" data-testid="text-listing-price">
              ₦{Number(listing.price).toLocaleString()}
            </div>

            <Card className="bg-muted/30 border-border/50">
              <CardContent className="p-4 space-y-3">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Specifications</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">Category</span>
                    <p className="font-medium">{listing.category}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Brand</span>
                    <p className="font-medium">{listing.brand}</p>
                  </div>
                  {listing.storage && (
                    <div>
                      <span className="text-muted-foreground">Storage</span>
                      <p className="font-medium">{listing.storage}</p>
                    </div>
                  )}
                  {listing.color && (
                    <div>
                      <span className="text-muted-foreground">Color</span>
                      <p className="font-medium">{listing.color}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {listing.features && listing.features.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Key Features</h3>
                <ul className="space-y-1.5">
                  {listing.features.map((feat, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {listing.description && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Description</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{listing.description}</p>
              </div>
            )}

            <Button className="w-full h-12 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-contact-seller">
              <MessageCircle className="w-5 h-5 mr-2" /> Contact Seller
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
