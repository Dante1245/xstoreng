import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWalletBalance, useWithdrawals, useCreateWithdrawal } from "@/hooks/use-wallet";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TiltCard } from "@/components/ui/TiltCard";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Landmark, Wallet as WalletIcon, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

const withdrawalSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
  payoutMethod: z.string().min(1, "Select payout method"),
  accountNumber: z.string().optional(),
  bankName: z.string().optional(),
  cryptoAddress: z.string().optional(),
}).refine(data => {
  if (data.payoutMethod === "bank") {
    return !!data.accountNumber && !!data.bankName;
  }
  if (data.payoutMethod === "crypto") {
    return !!data.cryptoAddress;
  }
  return true;
}, {
  message: "Fill in the required payout details",
  path: ["payoutMethod"]
});

export default function WalletPage() {
  const { data: wallet } = useWalletBalance();
  const { data: withdrawals } = useWithdrawals();
  const createWithdrawal = useCreateWithdrawal();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof withdrawalSchema>>({
    resolver: zodResolver(withdrawalSchema),
    defaultValues: {
      amount: "",
      payoutMethod: "bank",
      bankName: "",
      accountNumber: "",
      cryptoAddress: "",
    },
  });

  const payoutMethod = form.watch("payoutMethod");

  function onSubmit(values: z.infer<typeof withdrawalSchema>) {
    createWithdrawal.mutate({
      amount: values.amount,
      payoutMethod: values.payoutMethod,
      bankDetails: values.payoutMethod === "bank" ? {
        accountNumber: values.accountNumber,
        bankName: values.bankName
      } : undefined,
      cryptoAddress: values.payoutMethod === "crypto" ? values.cryptoAddress : undefined,
    }, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold font-display text-gray-900">Wallet</h1>
          <p className="text-gray-500">Your earnings from gift card and crypto sales.</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <TiltCard className="rounded-3xl" tiltAmount={4} scale={1.01}>
            <div className="bg-gradient-to-r from-red-600 via-red-500 to-red-500 rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 shadow-2xl shadow-red-200/40 shine-effect relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 blur-[80px] rounded-full pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-36 h-36 bg-red-300/15 blur-[60px] rounded-full pointer-events-none" />
              <div className="relative z-10">
                <p className="text-red-100 font-medium mb-1 flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Available Balance
                </p>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display text-white" data-testid="text-wallet-balance">
                  <AnimatedCounter
                    value={Number(wallet?.balance || 0)}
                    prefix="₦ "
                    duration={1500}
                  />
                </h2>
              </div>
              
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="h-12 px-8 text-lg bg-white text-red-600 hover:bg-red-50 shadow-lg font-semibold rounded-xl btn-3d relative z-10" data-testid="button-withdraw-funds">
                    Withdraw Funds
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Withdraw Funds</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                      Request a withdrawal to your bank account or crypto wallet.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount (₦)</FormLabel>
                            <FormControl>
                              <Input {...field} type="number" placeholder="5000" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="payoutMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Payout Method</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select method" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="bank">Bank Transfer</SelectItem>
                                <SelectItem value="crypto">Crypto Wallet</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {payoutMethod === "bank" && (
                        <>
                          <FormField
                            control={form.control}
                            name="bankName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Bank Name</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="GTBank, Zenith, etc." />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="accountNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Account Number</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="0123456789" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </>
                      )}

                      {payoutMethod === "crypto" && (
                        <FormField
                          control={form.control}
                          name="cryptoAddress"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Wallet Address (USDT TRC20)</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder="T..." />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      <Button type="submit" className="w-full btn-3d shine-effect bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700" disabled={createWithdrawal.isPending} data-testid="button-submit-withdrawal">
                        {createWithdrawal.isPending ? <Loader2 className="animate-spin" /> : "Request Withdrawal"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </TiltCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white border-gray-100 shadow-sm depth-shadow rounded-2xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-gray-900">Withdrawal History</CardTitle>
            </CardHeader>
            <CardContent>
              {withdrawals?.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-3">
                    <WalletIcon className="w-8 h-8 text-gray-200" />
                  </div>
                  <p className="text-gray-400">No withdrawals yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {withdrawals?.map((w, i) => (
                    <motion.div
                      key={w.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      className="flex items-center justify-between gap-2 p-3 sm:p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200 cursor-default"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="p-2 sm:p-3 bg-red-50 rounded-xl text-red-500 shrink-0">
                          {w.payoutMethod === 'bank' ? <Landmark className="w-4 h-4 sm:w-5 sm:h-5" /> : <WalletIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-800 text-sm sm:text-base">₦{Number(w.amount).toLocaleString()}</p>
                          <p className="text-xs text-gray-400">
                            {format(new Date(w.createdAt), 'MMM dd, yyyy HH:mm')}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <StatusBadge status={w.status} />
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
