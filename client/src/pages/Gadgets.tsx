import { useState, useMemo, memo } from "react";
import { useGadgetListings } from "@/hooks/use-gadgets";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TiltCard } from "@/components/ui/TiltCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeftRight, Search, Smartphone, Laptop, Tablet, Headphones, Monitor } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import type { GadgetListing } from "@shared/schema";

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

const CATEGORY_ICONS: Record<string, typeof Smartphone> = {
  Phone: Smartphone,
  Laptop: Laptop,
  Tablet: Tablet,
  Earbuds: Headphones,
  Monitor: Monitor,
};

const GadgetCard = memo(function GadgetCard({ listing, index }: { listing: GadgetListing; index: number }) {
  const [currentImage, setCurrentImage] = useState(0);
  const Icon = CATEGORY_ICONS[listing.category] || Smartphone;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.3), duration: 0.4 }}
    >
      <Link href={`/gadgets/${listing.id}`}>
        <TiltCard className="rounded-2xl" tiltAmount={8} scale={1.03}>
          <Card className="overflow-hidden transition-shadow duration-300 cursor-pointer group bg-white border-gray-100 shadow-sm depth-shadow rounded-2xl" data-testid={`card-gadget-${listing.id}`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
              {listing.images && listing.images.length > 0 ? (
                <img
                  src={listing.images[currentImage]}
                  alt={listing.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Icon className="w-16 h-16 text-gray-200" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <Badge className={`absolute top-3 left-3 ${CONDITION_COLORS[listing.condition] || ""} border shadow-sm`}>
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </Badge>
              {listing.images && listing.images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {listing.images.map((_, i) => (
                    <button
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentImage ? "bg-white w-4 shadow-md" : "bg-white/60"}`}
                      onClick={(e) => { e.preventDefault(); setCurrentImage(i); }}
                    />
                  ))}
                </div>
              )}
            </div>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold text-sm truncate text-gray-800" data-testid={`text-gadget-title-${listing.id}`}>{listing.title}</h3>
                  <p className="text-xs text-gray-400">{listing.brand} {listing.model}</p>
                </div>
                <Icon className="w-4 h-4 text-gray-300 shrink-0 mt-0.5" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold font-mono text-red-600" data-testid={`text-gadget-price-${listing.id}`}>
                  ₦{Number(listing.price).toLocaleString()}
                </span>
                {listing.storage && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">{listing.storage}</span>
                )}
              </div>
              {listing.features && listing.features.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {listing.features.slice(0, 3).map((feat, i) => (
                    <span key={i} className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">{feat}</span>
                  ))}
                  {listing.features.length > 3 && (
                    <span className="text-[10px] text-gray-400">+{listing.features.length - 3} more</span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TiltCard>
      </Link>
    </motion.div>
  );
});

export default function GadgetsPage() {
  const { data: listings, isLoading } = useGadgetListings();
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");

  const filteredListings = useMemo(() => {
    if (!listings) return [];
    return listings.filter(l => {
      if (searchQuery && !l.title.toLowerCase().includes(searchQuery.toLowerCase()) && !l.brand.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (categoryFilter !== "all" && l.category !== categoryFilter) return false;
      if (conditionFilter !== "all" && l.condition !== conditionFilter) return false;
      return true;
    });
  }, [listings, searchQuery, categoryFilter, conditionFilter]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold font-display text-gray-900" data-testid="text-page-title">Buy Gadgets</h1>
            <p className="text-gray-500">Shop quality gadgets at the best prices in Nigeria.</p>
          </div>
          <Link href="/trade">
            <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200/50 rounded-xl btn-3d shine-effect" data-testid="button-sell-now">
              <ArrowLeftRight className="w-4 h-4 mr-2" /> Sell Cards/Crypto
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search gadgets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-gadgets"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-[160px]" data-testid="select-filter-category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Phone">Phones</SelectItem>
              <SelectItem value="Laptop">Laptops</SelectItem>
              <SelectItem value="Tablet">Tablets</SelectItem>
              <SelectItem value="Earbuds">Earbuds</SelectItem>
              <SelectItem value="Monitor">Monitors</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          <Select value={conditionFilter} onValueChange={setConditionFilter}>
            <SelectTrigger className="w-full sm:w-[160px]" data-testid="select-filter-condition">
              <SelectValue placeholder="Condition" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Conditions</SelectItem>
              <SelectItem value="brand_new">Brand New</SelectItem>
              <SelectItem value="like_new">Like New</SelectItem>
              <SelectItem value="good">Good</SelectItem>
              <SelectItem value="fair">Fair</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                <div className="aspect-[4/3] shimmer-loading" />
                <div className="p-4 space-y-3">
                  <div className="h-4 shimmer-loading rounded w-3/4" />
                  <div className="h-3 shimmer-loading rounded w-1/2" />
                  <div className="h-5 shimmer-loading rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <Smartphone className="w-10 h-10 text-gray-200" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No gadgets available yet</h3>
            <p className="text-gray-400 mb-6">Check back soon — new gadgets are added regularly!</p>
            <Link href="/trade">
              <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200/50 btn-3d">
                <ArrowLeftRight className="w-4 h-4 mr-2" /> Sell Cards/Crypto Instead
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredListings.map((listing, i) => (
              <GadgetCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
