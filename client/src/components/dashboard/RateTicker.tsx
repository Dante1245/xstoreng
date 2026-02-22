import { useRates } from "@/hooks/use-rates";
import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function RateTicker() {
  const { data: rates, isLoading } = useRates();

  if (isLoading) return <div className="h-12 bg-card/50 rounded-xl animate-pulse w-full" />;

  return (
    <div className="w-full bg-card/40 backdrop-blur-sm border border-border/50 rounded-xl p-3 overflow-hidden">
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
        <TrendingUp className="w-3 h-3 text-primary" /> Current Rates
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {rates?.map((rate) => (
          <motion.div 
            key={rate.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col min-w-[140px] p-3 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
          >
            <span className="text-sm font-bold text-foreground">{rate.assetName}</span>
            <div className="flex justify-between items-center mt-1">
              <span className="text-xs text-green-400">Buy: {rate.buyRate}</span>
              <span className="text-xs text-blue-400">Sell: {rate.sellRate}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
