import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRates } from "@/hooks/use-rates";
import { useCreateTrade } from "@/hooks/use-trades";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RateTicker } from "@/components/dashboard/RateTicker";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Calculator, ArrowRight, Loader2, Copy, Coins } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { usePlatformWallets } from "@/hooks/use-admin";

// Extended schema for form validation
const tradeFormSchema = z.object({
  assetName: z.string().min(1, "Select an asset"),
  assetType: z.string().min(1, "Select asset type"),
  amount: z.string().min(1, "Amount is required"), // Keep as string for input
  proofUrl: z.string().url("Valid proof URL required"), // In real app, this would be file upload
});

export default function TradePage() {
  const { data: rates } = useRates();
  const { data: platformWallets } = usePlatformWallets();
  const createTrade = useCreateTrade();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [calculatedAmount, setCalculatedAmount] = useState(0);
  
  const form = useForm<z.infer<typeof tradeFormSchema>>({
    resolver: zodResolver(tradeFormSchema),
    defaultValues: {
      assetName: "",
      assetType: "crypto",
      amount: "",
      proofUrl: "https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=800&auto=format&fit=crop", // Placeholder for demo
    },
  });

  const selectedAsset = form.watch("assetName");
  const assetType = form.watch("assetType");
  const amount = form.watch("amount");

  const filteredRates = rates?.filter(r => (r as any).category === assetType) || [];

  useEffect(() => {
    form.setValue("assetName", "");
    setCalculatedAmount(0);
  }, [assetType]);

  useEffect(() => {
    if (selectedAsset && amount && rates) {
      const rate = rates.find(r => r.assetName === selectedAsset);
      if (rate) {
        setCalculatedAmount(Number(amount) * Number(rate.buyRate));
      }
    } else {
      setCalculatedAmount(0);
    }
  }, [selectedAsset, amount, rates]);

  function onSubmit(values: z.infer<typeof tradeFormSchema>) {
    createTrade.mutate({
      ...values,
      ngnAmount: calculatedAmount.toString(),
      amount: values.amount.toString(),
    }, {
      onSuccess: () => {
        setLocation("/history");
      }
    });
  }

  // Demo file upload handler
  const handleFileUpload = () => {
    toast({ title: "Demo Mode", description: "File upload simulated. Using placeholder image." });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold font-display">Sell Your Assets</h1>
          <p className="text-muted-foreground">Sell your gift cards or cryptocurrency and get paid in Naira.</p>
        </div>

        <RateTicker />

        <Card className="border-primary/20 shadow-2xl bg-card/60 backdrop-blur-xl">
          <CardHeader>
            <CardTitle>What are you selling?</CardTitle>
            <CardDescription>Select your gift card or crypto, enter the amount, and upload proof.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="assetType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="crypto">Cryptocurrency</SelectItem>
                            <SelectItem value="gift_card">Gift Card</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="assetName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asset</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select asset" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {filteredRates.map((rate) => (
                              <SelectItem key={rate.id} value={rate.assetName}>
                                {rate.assetName} (Rate: {rate.buyRate}/$)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount (in USD value)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-3 text-muted-foreground">$</span>
                          <Input {...field} type="number" className="pl-6" placeholder="0.00" />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="bg-muted/30 p-4 rounded-xl border border-border flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calculator className="w-4 h-4" />
                    <span className="text-sm">You Receive:</span>
                  </div>
                  <span className="text-2xl font-bold font-mono text-primary">
                    ₦ {calculatedAmount.toLocaleString()}
                  </span>
                </div>

                {assetType === "crypto" && platformWallets && platformWallets.length > 0 && (
                  <Card className="border-amber-500/30 bg-amber-500/5">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Coins className="w-4 h-4 text-amber-400" />
                        <span className="font-bold text-sm text-amber-400">Send Crypto to Our Wallet</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Transfer your crypto to the appropriate wallet address below, then upload proof of payment.</p>
                      <div className="space-y-2">
                        {platformWallets.map(w => (
                          <div key={w.id} className="flex items-center justify-between gap-2 bg-background/50 rounded-lg p-2.5 border border-border/50" data-testid={`platform-wallet-${w.id}`}>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs shrink-0">{w.network}</Badge>
                                <span className="text-xs text-muted-foreground">{w.label}</span>
                              </div>
                              <p className="text-xs font-mono text-foreground/80 truncate mt-0.5">{w.walletAddress}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(w.walletAddress);
                                toast({ title: "Copied", description: `${w.network} wallet address copied.` });
                              }}
                              data-testid={`button-copy-platform-wallet-${w.id}`}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-2">
                  <FormLabel>Upload Proof</FormLabel>
                  <div 
                    onClick={handleFileUpload}
                    className="border-2 border-dashed border-border hover:border-primary/50 transition-colors rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-background/50"
                  >
                    <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground font-medium">Click to upload screenshot</p>
                    <p className="text-xs text-muted-foreground/50 mt-1">Supports JPG, PNG (Max 5MB)</p>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={createTrade.isPending}
                  className="w-full h-12 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {createTrade.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Sell Now <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
