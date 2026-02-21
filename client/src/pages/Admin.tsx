import { useAuth } from "@/hooks/use-auth";
import { useTrades, useUpdateTradeStatus } from "@/hooks/use-trades";
import { useRates, useUpdateRate } from "@/hooks/use-rates";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import { Redirect } from "wouter";
import { useState } from "react";

export default function AdminPage() {
  const { user } = useAuth();
  const { data: trades } = useTrades();
  const { data: rates } = useRates();
  const updateStatus = useUpdateTradeStatus();
  const updateRate = useUpdateRate();
  const { toast } = useToast();

  const [editingRate, setEditingRate] = useState<string | null>(null);
  const [buyRate, setBuyRate] = useState("");
  const [sellRate, setSellRate] = useState("");

  if (user && user.role !== 'admin' && user.role !== 'sales_rep') {
    return <Redirect to="/dashboard" />;
  }

  const handleUpdateRate = (assetName: string) => {
    updateRate.mutate({ assetName, buyRate, sellRate }, {
      onSuccess: () => setEditingRate(null)
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage platform operations.</p>
        </div>

        {/* Rate Management */}
        <Card>
          <CardHeader>
            <CardTitle>Exchange Rates Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rates?.map((rate) => (
                <div key={rate.id} className="p-4 border rounded-xl bg-card">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-bold text-lg">{rate.assetName}</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setEditingRate(rate.assetName);
                        setBuyRate(rate.buyRate);
                        setSellRate(rate.sellRate);
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                  
                  {editingRate === rate.assetName ? (
                    <div className="space-y-2">
                      <div className="flex gap-2 items-center">
                        <span className="text-xs w-8">Buy:</span>
                        <Input value={buyRate} onChange={e => setBuyRate(e.target.value)} className="h-8" />
                      </div>
                      <div className="flex gap-2 items-center">
                        <span className="text-xs w-8">Sell:</span>
                        <Input value={sellRate} onChange={e => setSellRate(e.target.value)} className="h-8" />
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" onClick={() => handleUpdateRate(rate.assetName)} disabled={updateRate.isPending}>
                          Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingRate(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-500">Buy: {rate.buyRate}</span>
                      <span className="text-blue-500">Sell: {rate.sellRate}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trade Management */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Trades</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {trades?.map((trade) => (
                <div key={trade.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border rounded-xl gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{trade.assetName}</p>
                      <StatusBadge status={trade.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">Amount: ${trade.amount} → ₦{trade.ngnAmount}</p>
                    <p className="text-xs text-muted-foreground">User: {trade.userId}</p>
                  </div>
                  
                  {trade.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => updateStatus.mutate({ id: trade.id, status: 'reviewing' })}
                      >
                        Review
                      </Button>
                    </div>
                  )}

                  {trade.status === 'reviewing' && (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => updateStatus.mutate({ id: trade.id, status: 'completed' })}
                      >
                        Approve & Pay
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => updateStatus.mutate({ id: trade.id, status: 'rejected' })}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
