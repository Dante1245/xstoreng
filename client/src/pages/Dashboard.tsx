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
            <h1 className="text-3xl font-bold font-display">Welcome, {user?.firstName}</h1>
            <p className="text-muted-foreground">Sell gift cards & crypto, or shop for gadgets.</p>
          </div>
          <Link href="/trade">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Sell Now
            </Button>
          </Link>
        </div>

        <RateTicker />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Wallet Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 to-slate-900 border border-blue-500/20 shadow-2xl"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
            <div className="p-8 relative z-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <p className="text-blue-200 text-sm font-medium mb-1">Total Balance</p>
                  <h2 className="text-4xl font-bold text-white font-display">
                    ₦ {Number(wallet?.balance || 0).toLocaleString()}
                  </h2>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl">
                  <ArrowUpRight className="w-6 h-6 text-green-400" />
                </div>
              </div>
              
              <div className="flex gap-4">
                <Link href="/wallet">
                  <Button variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-0 backdrop-blur-md">
                    Withdraw Funds
                  </Button>
                </Link>
                <Link href="/history">
                  <Button variant="ghost" className="text-blue-200 hover:text-white hover:bg-white/5">
                    View History
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Stats Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-3xl p-6 border border-border shadow-lg flex flex-col justify-center"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-orange-500/10 rounded-2xl">
                <Clock className="w-8 h-8 text-orange-500" />
              </div>
              <div>
                <p className="text-muted-foreground text-sm">Pending Sales</p>
                <h3 className="text-3xl font-bold">{pendingTradesCount}</h3>
              </div>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 w-1/3 rounded-full" />
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              Your recent sales are being processed by our team.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Trades */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTrades.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No sales yet. Sell your gift cards or crypto now!</p>
                ) : (
                  recentTrades.map((trade) => (
                    <div key={trade.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {trade.assetName.substring(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold">{trade.assetName} ({trade.assetType})</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(trade.createdAt), 'MMM dd, HH:mm')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold">₦{Number(trade.ngnAmount).toLocaleString()}</p>
                        <StatusBadge status={trade.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Wallet History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions?.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 border-b border-border/50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${tx.type === 'credit' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {tx.type === 'credit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(tx.createdAt), 'MMM dd, HH:mm')}</p>
                      </div>
                    </div>
                    <span className={`font-mono font-medium ${tx.type === 'credit' ? 'text-green-500' : 'text-foreground'}`}>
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
