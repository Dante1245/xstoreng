import { memo } from "react";
import { useRates } from "@/hooks/use-rates";
import { TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export const RateTicker = memo(function RateTicker() {
  const { data: rates, isLoading } = useRates();

  if (isLoading) return (
    <div className="w-full bg-white rounded-2xl p-3 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
        <div className="w-3 h-3 rounded-full shimmer-loading" />
        <span>Loading rates...</span>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="min-w-[140px] h-[72px] rounded-xl shimmer-loading" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full bg-white rounded-2xl p-3 border border-gray-100 shadow-sm overflow-hidden depth-shadow">
      <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
        <div className="w-5 h-5 rounded-md bg-red-50 flex items-center justify-center">
          <TrendingUp className="w-3 h-3 text-primary" />
        </div>
        <span>Live Rates</span>
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot ml-1" />
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {rates?.map((rate, i) => (
          <motion.div 
            key={rate.id}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ y: -3, transition: { duration: 0.2 } }}
            className="flex flex-col min-w-[140px] p-3 rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all duration-300 cursor-default"
          >
            <span className="text-sm font-bold text-gray-800">{rate.assetName}</span>
            <div className="flex items-center mt-1">
              <span className="text-xs font-mono text-green-600 font-semibold">₦{Number(rate.buyRate).toLocaleString()}/$ </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
});
