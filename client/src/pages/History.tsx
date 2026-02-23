import { useTrades } from "@/hooks/use-trades";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { History as HistoryIcon, ArrowRight, Clock, CheckCircle, XCircle, Loader2, FileText } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Link } from "wouter";

export default function HistoryPage() {
  const { data: trades, isLoading } = useTrades();

  const sortedTrades = trades?.slice().sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ) || [];

  const totalCompleted = trades?.filter(t => t.status === 'completed').length || 0;
  const totalPending = trades?.filter(t => ['pending', 'reviewing', 'verified'].includes(t.status)).length || 0;
  const totalRejected = trades?.filter(t => t.status === 'rejected').length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold font-display text-gray-900 flex items-center gap-2">
            <HistoryIcon className="w-7 h-7 text-red-500" />
            Sale History
          </h1>
          <p className="text-gray-500 mt-1">Track all your gift card and crypto sales.</p>
        </motion.div>

        <motion.div 
          className="grid grid-cols-3 gap-2 sm:gap-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-green-100 bg-green-50/50">
            <CardContent className="p-3 sm:p-4 text-center">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mx-auto mb-1" />
              <p className="text-xl sm:text-2xl font-bold text-green-600" data-testid="text-completed-count">{totalCompleted}</p>
              <p className="text-[10px] sm:text-xs text-gray-500">Completed</p>
            </CardContent>
          </Card>
          <Card className="border-amber-100 bg-amber-50/50">
            <CardContent className="p-3 sm:p-4 text-center">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 mx-auto mb-1" />
              <p className="text-xl sm:text-2xl font-bold text-amber-600" data-testid="text-pending-count">{totalPending}</p>
              <p className="text-[10px] sm:text-xs text-gray-500">In Progress</p>
            </CardContent>
          </Card>
          <Card className="border-red-100 bg-red-50/50">
            <CardContent className="p-3 sm:p-4 text-center">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 mx-auto mb-1" />
              <p className="text-xl sm:text-2xl font-bold text-red-600" data-testid="text-rejected-count">{totalRejected}</p>
              <p className="text-[10px] sm:text-xs text-gray-500">Rejected</p>
            </CardContent>
          </Card>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-red-500" />
          </div>
        ) : sortedTrades.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-dashed border-2 border-gray-200">
              <CardContent className="p-12 flex flex-col items-center justify-center text-center">
                <FileText className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-500">No sales yet</h3>
                <p className="text-sm text-gray-400 mt-1 mb-4">Start selling your gift cards or crypto to see your history here.</p>
                <Link href="/trade">
                  <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white" data-testid="button-start-selling">
                    Start Selling <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {sortedTrades.map((trade, i) => (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.3 }}
              >
                <TiltCard tiltAmount={2} scale={1.003}>
                  <Card className="border-gray-100 hover:border-red-200 transition-colors shadow-sm hover:shadow-md" data-testid={`card-trade-${trade.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-gray-900 text-sm sm:text-base">{trade.assetName}</h3>
                            <Badge variant="outline" className="text-xs capitalize">{trade.assetType === 'gift_card' ? 'Gift Card' : trade.assetType}</Badge>
                            {(trade as any).cardFormat && (
                              <Badge variant="secondary" className="text-xs capitalize">{(trade as any).cardFormat === 'ecode' ? 'E-Code' : 'Physical'}</Badge>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-gray-500">
                            ${Number(trade.amount).toLocaleString()} → <span className="font-semibold text-red-600">₦{Number(trade.ngnAmount).toLocaleString()}</span>
                          </p>
                          <p className="text-xs text-gray-400">{format(new Date(trade.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                        </div>
                        <div className="shrink-0">
                          <StatusBadge status={trade.status} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
