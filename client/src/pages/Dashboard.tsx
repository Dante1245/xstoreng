import { useAuth } from "@/hooks/use-auth";
import { useWalletBalance, useWalletTransactions } from "@/hooks/use-wallet";
import { useTrades } from "@/hooks/use-trades";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RateTicker } from "@/components/dashboard/RateTicker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, ArrowUpRight, ArrowDownLeft, Clock, TrendingUp, Wallet, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: wallet } = useWalletBalance();
  const { data: trades } = useTrades();
  const { data: transactions } = useWalletTransactions();

  const recentTrades = trades?.slice(0, 5) || [];
  const pendingTradesCount = trades?.filter(t => t.status === 'pending').length || 0;
  const completedTradesCount = trades?.filter(t => t.status === 'completed').length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-gray-900">Welcome, {user?.firstName}</h1>
            <p className="text-gray-500">Sell gift cards & crypto, or shop for gadgets.</p>
          </div>
          <Link href="/trade">
            <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg shadow-red-200/50 rounded-xl btn-3d shine-effect" data-testid="button-sell-now">
              <Plus className="w-4 h-4 mr-2" /> Sell Now
            </Button>
          </Link>
        </motion.div>

        <RateTicker />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="md:col-span-2"
          >
            <TiltCard className="rounded-3xl" tiltAmount={5} scale={1.01}>
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-600 via-red-500 to-red-400 shadow-2xl shadow-red-200/50 shine-effect">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-red-300/20 blur-[80px] rounded-full pointer-events-none" />
                <div className="absolute top-6 right-6 w-20 h-20 border border-white/10 rounded-full pointer-events-none" />
                <div className="absolute bottom-10 right-20 w-12 h-12 border border-white/10 rounded-full pointer-events-none" />
                <div className="p-4 sm:p-6 md:p-8 relative z-10">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <p className="text-red-100 text-sm font-medium mb-1 flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        Total Balance
                      </p>
                      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white font-display" data-testid="text-total-balance">
                        <AnimatedCounter 
                          value={Number(wallet?.balance || 0)} 
                          prefix="₦ " 
                          duration={1500}
                        />
                      </h2>
                    </div>
                    <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl shadow-inner">
                      <Wallet className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <Link href="/wallet">
                      <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-md shadow-sm btn-3d" data-testid="button-withdraw">
                        Withdraw Funds
                      </Button>
                    </Link>
                    <Link href="/history">
                      <Button variant="ghost" className="text-red-100 hover:text-white hover:bg-white/10" data-testid="button-view-history">
                        View History
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <TiltCard className="h-full rounded-3xl" tiltAmount={8}>
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg flex flex-col justify-between h-full depth-shadow">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-4 bg-orange-50 rounded-2xl">
                      <Clock className="w-8 h-8 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Pending Sales</p>
                      <h3 className="text-3xl font-bold text-gray-900" data-testid="text-pending-count">
                        <AnimatedCounter value={pendingTradesCount} duration={800} />
                      </h3>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: pendingTradesCount > 0 ? '33%' : '0%' }}
                      transition={{ duration: 1, delay: 0.5 }}
                      className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full" 
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-4">
                  Your recent sales are being processed by our team.
                </p>
              </div>
            </TiltCard>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Sales", value: trades?.length || 0, icon: TrendingUp, color: "red" },
            { label: "Completed", value: completedTradesCount, icon: ArrowUpRight, color: "green" },
            { label: "Pending", value: pendingTradesCount, icon: Clock, color: "orange" },
            { label: "Balance", value: Number(wallet?.balance || 0), icon: Wallet, color: "purple", prefix: "₦" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
            >
              <TiltCard className="rounded-2xl" tiltAmount={10} glareEnabled={false}>
                <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm depth-shadow">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-1.5 rounded-lg ${stat.color === 'red' ? 'bg-red-50 text-red-500' : stat.color === 'green' ? 'bg-green-50 text-green-500' : stat.color === 'orange' ? 'bg-orange-50 text-orange-500' : 'bg-purple-50 text-purple-500'}`}>
                      <stat.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs text-gray-400 font-medium">{stat.label}</span>
                  </div>
                  <p className="text-xl font-bold font-mono text-gray-900">
                    <AnimatedCounter value={stat.value} prefix={stat.prefix || ""} duration={1000} />
                  </p>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <Card className="bg-white border-gray-100 shadow-sm depth-shadow rounded-2xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-gray-900">Recent Sales</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentTrades.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                        <TrendingUp className="w-8 h-8 text-gray-200" />
                      </div>
                      <p className="text-gray-400">No sales yet. Sell your gift cards or crypto now!</p>
                    </div>
                  ) : (
                    recentTrades.map((trade, i) => (
                      <motion.div 
                        key={trade.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.05 }}
                        className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-gray-100/80 transition-all duration-200 border border-gray-100/50 hover:border-gray-200 hover:shadow-sm cursor-default"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 font-bold text-xs shrink-0">
                            {trade.assetName.substring(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-800 text-sm truncate">{trade.assetName} ({trade.assetType})</p>
                            <p className="text-xs text-gray-400">
                              {format(new Date(trade.createdAt), 'MMM dd, HH:mm')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono font-bold text-gray-900 text-sm">₦{Number(trade.ngnAmount).toLocaleString()}</p>
                          <StatusBadge status={trade.status} />
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <Card className="bg-white border-gray-100 shadow-sm depth-shadow rounded-2xl overflow-hidden">
              <CardHeader>
                <CardTitle className="text-gray-900">Wallet History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(!transactions || transactions.length === 0) ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                        <Wallet className="w-8 h-8 text-gray-200" />
                      </div>
                      <p className="text-gray-400">No transactions yet.</p>
                    </div>
                  ) : (
                    transactions?.slice(0, 5).map((tx, i) => (
                      <motion.div 
                        key={tx.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 + i * 0.05 }}
                        className="flex items-center justify-between p-3 border-b border-gray-100 last:border-0"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className={`p-2 rounded-lg shrink-0 ${tx.type === 'credit' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                            {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">{tx.description}</p>
                            <p className="text-xs text-gray-400">{format(new Date(tx.createdAt), 'MMM dd, HH:mm')}</p>
                          </div>
                        </div>
                        <span className={`font-mono font-medium shrink-0 text-sm ${tx.type === 'credit' ? 'text-green-600' : 'text-gray-700'}`}>
                          {tx.type === 'credit' ? '+' : '-'}₦{Number(tx.amount).toLocaleString()}
                        </span>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
