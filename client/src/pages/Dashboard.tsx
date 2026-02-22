import { useAuth } from "@/hooks/use-auth";
import { useWalletBalance, useWalletTransactions } from "@/hooks/use-wallet";
import { useTrades } from "@/hooks/use-trades";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RateTicker } from "@/components/dashboard/RateTicker";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, ArrowUpRight, ArrowDownLeft, Clock } from "lucide-react";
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-gray-900">Welcome, {user?.firstName}</h1>
            <p className="text-gray-500">Sell gift cards & crypto, or shop for gadgets.</p>
          </div>
          <Link href="/trade">
            <Button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-200/50 rounded-xl">
              <Plus className="w-4 h-4 mr-2" /> Sell Now
            </Button>
          </Link>
        </div>

        <RateTicker />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 shadow-2xl shadow-blue-200/50 card-3d"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-300/20 blur-[80px] rounded-full pointer-events-none" />
            <div className="p-8 relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-blue-100 text-sm font-medium mb-1">Total Balance</p>
                  <h2 className="text-4xl font-bold text-white font-display">
                    ₦ {Number(wallet?.balance || 0).toLocaleString()}
                  </h2>
                </div>
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl shadow-inner">
                  <ArrowUpRight className="w-6 h-6 text-white" />
                </div>
              </div>
              
              <div className="flex gap-4">
                <Link href="/wallet">
                  <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-md shadow-sm">
                    Withdraw Funds
                  </Button>
                </Link>
                <Link href="/history">
                  <Button variant="ghost" className="text-blue-100 hover:text-white hover:bg-white/10">
                    View History
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg flex flex-col justify-center card-3d"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-orange-50 rounded-2xl">
                <Clock className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Pending Sales</p>
                <h3 className="text-3xl font-bold text-gray-900">{pendingTradesCount}</h3>
              </div>
            </div>
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-orange-400 to-orange-500 w-1/3 rounded-full" />
            </div>
            <p className="text-xs text-gray-400 mt-4">
              Your recent sales are being processed by our team.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-white border-gray-100 shadow-sm card-lift">
            <CardHeader>
              <CardTitle className="text-gray-900">Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTrades.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">No sales yet. Sell your gift cards or crypto now!</p>
                ) : (
                  recentTrades.map((trade) => (
                    <div key={trade.id} className="flex items-center justify-between p-4 bg-gray-50/80 rounded-xl hover:bg-gray-100/80 transition-colors border border-gray-100/50">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                          {trade.assetName.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 text-sm">{trade.assetName} ({trade.assetType})</p>
                          <p className="text-xs text-gray-400">
                            {format(new Date(trade.createdAt), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-gray-900 text-sm">₦{Number(trade.ngnAmount).toLocaleString()}</p>
                        <StatusBadge status={trade.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-gray-100 shadow-sm card-lift">
            <CardHeader>
              <CardTitle className="text-gray-900">Wallet History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions?.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${tx.type === 'credit' ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                        {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{tx.description}</p>
                        <p className="text-xs text-gray-400">{format(new Date(tx.createdAt), 'MMM dd, HH:mm')}</p>
                      </div>
                    </div>
                    <span className={`font-mono font-medium ${tx.type === 'credit' ? 'text-green-600' : 'text-gray-700'}`}>
                      {tx.type === 'credit' ? '+' : '-'}₦{Number(tx.amount).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
