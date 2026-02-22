import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRates } from "@/hooks/use-rates";
import { useCreateTrade } from "@/hooks/use-trades";
import { useUploadImages } from "@/hooks/use-gadgets";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { RateTicker } from "@/components/dashboard/RateTicker";
import { TiltCard } from "@/components/ui/TiltCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Calculator, ArrowRight, Loader2, Copy, Coins, Sparkles, X, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { usePlatformWallets } from "@/hooks/use-admin";
import { motion } from "framer-motion";

const tradeFormSchema = z.object({
  assetName: z.string().min(1, "Select an asset"),
  assetType: z.string().min(1, "Select asset type"),
  amount: z.string().min(1, "Amount is required"),
});

export default function TradePage() {
  const { data: rates } = useRates();
  const { data: platformWallets } = usePlatformWallets();
  const createTrade = useCreateTrade();
  const uploadImages = useUploadImages();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [calculatedAmount, setCalculatedAmount] = useState(0);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<z.infer<typeof tradeFormSchema>>({
    resolver: zodResolver(tradeFormSchema),
    defaultValues: {
      assetName: "",
      assetType: "crypto",
      amount: "",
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 5MB.", variant: "destructive" });
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast({ title: "Invalid file type", description: "Only JPG, PNG, and WebP images are allowed.", variant: "destructive" });
      return;
    }

    setProofFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setProofPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const removeProof = () => {
    setProofFile(null);
    setProofPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  async function onSubmit(values: z.infer<typeof tradeFormSchema>) {
    if (!proofFile) {
      toast({ title: "Upload Required", description: "Please upload proof of payment.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { urls } = await uploadImages.mutateAsync([proofFile]);
      
      await createTrade.mutateAsync({
        ...values,
        ngnAmount: calculatedAmount.toString(),
        amount: values.amount.toString(),
        proofUrl: urls[0],
      });
      
      setLocation("/history");
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to submit sale.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h1 className="text-3xl font-bold font-display text-gray-900">Sell Your Assets</h1>
          <p className="text-gray-500">Sell your gift cards or cryptocurrency and get paid in Naira.</p>
        </motion.div>

        <RateTicker />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <TiltCard className="rounded-2xl" tiltAmount={3} scale={1.005}>
            <Card className="border-blue-100 shadow-xl bg-white depth-shadow rounded-2xl overflow-hidden">
              <CardHeader className="relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-[60px] pointer-events-none" />
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-500" />
                  What are you selling?
                </CardTitle>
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
                                <SelectTrigger data-testid="select-asset-type">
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
                                <SelectTrigger data-testid="select-asset-name">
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
                              <span className="absolute left-3 top-3 text-gray-400">$</span>
                              <Input {...field} type="number" className="pl-6" placeholder="0.00" data-testid="input-amount" />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <motion.div 
                      className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-100 flex items-center justify-between"
                      animate={{ scale: calculatedAmount > 0 ? [1, 1.02, 1] : 1 }}
                      transition={{ duration: 0.3 }}
                      key={calculatedAmount}
                    >
                      <div className="flex items-center gap-2 text-gray-500">
                        <Calculator className="w-4 h-4" />
                        <span className="text-sm">You Receive:</span>
                      </div>
                      <span className="text-2xl font-bold font-mono text-blue-600" data-testid="text-calculated-amount">
                        ₦ {calculatedAmount.toLocaleString()}
                      </span>
                    </motion.div>

                    {assetType === "crypto" && platformWallets && platformWallets.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.3 }}
                      >
                        <Card className="border-amber-200 bg-amber-50/50">
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-center gap-2">
                              <Coins className="w-4 h-4 text-amber-600" />
                              <span className="font-bold text-sm text-amber-700">Send Crypto to Our Wallet</span>
                            </div>
                            <p className="text-xs text-gray-500">Transfer your crypto to the appropriate wallet address below, then upload proof of payment.</p>
                            <div className="space-y-2">
                              {platformWallets.map(w => (
                                <div key={w.id} className="flex items-center justify-between gap-2 bg-white rounded-lg p-2.5 border border-gray-200 hover:border-amber-300 transition-colors" data-testid={`platform-wallet-${w.id}`}>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline" className="text-xs shrink-0">{w.network}</Badge>
                                      <span className="text-xs text-gray-500">{w.label}</span>
                                    </div>
                                    <p className="text-xs font-mono text-gray-600 truncate mt-0.5">{w.walletAddress}</p>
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
                      </motion.div>
                    )}

                    <div className="space-y-2">
                      <FormLabel>Upload Proof</FormLabel>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileSelect}
                        className="hidden"
                        data-testid="input-proof-file"
                      />

                      {proofPreview ? (
                        <div className="relative rounded-xl overflow-hidden border border-blue-200 bg-blue-50/30">
                          <img src={proofPreview} alt="Proof" className="w-full max-h-48 object-contain" data-testid="img-proof-preview" />
                          <div className="absolute top-2 right-2 flex gap-2">
                            <button
                              type="button"
                              onClick={removeProof}
                              className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-md"
                              data-testid="button-remove-proof"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-green-500 text-white text-xs font-medium px-2.5 py-1 rounded-lg shadow-md">
                            <CheckCircle className="w-3 h-3" />
                            Proof uploaded
                          </div>
                        </div>
                      ) : (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-gray-200 hover:border-blue-300 transition-all duration-300 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 hover:bg-blue-50/30 group"
                          data-testid="button-upload-proof"
                        >
                          <div className="w-14 h-14 rounded-2xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center mb-3 transition-colors duration-300">
                            <Upload className="w-6 h-6 text-gray-400 group-hover:text-blue-500 transition-colors duration-300" />
                          </div>
                          <p className="text-sm text-gray-500 font-medium">Click to upload screenshot</p>
                          <p className="text-xs text-gray-400 mt-1">Supports JPG, PNG, WebP (Max 5MB)</p>
                        </div>
                      )}
                    </div>

                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full h-12 text-lg font-bold bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-200/50 rounded-xl btn-3d shine-effect"
                      data-testid="button-sell-submit"
                    >
                      {isSubmitting ? (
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
          </TiltCard>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
