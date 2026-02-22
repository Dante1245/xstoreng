import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useWalletBalance, useWithdrawals, useCreateWithdrawal } from "@/hooks/use-wallet";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Landmark, Wallet as WalletIcon } from "lucide-react";
import { format } from "date-fns";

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
    },
  });

  const payoutMethod = form.watch("payoutMethod");

  function onSubmit(values: z.infer<typeof withdrawalSchema>) {
    createWithdrawal.mutate({
      userId: "temp",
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
        <div>
          <h1 className="text-3xl font-bold font-display text-gray-900">Wallet</h1>
          <p className="text-gray-500">Your earnings from gift card and crypto sales.</p>
        </div>

        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-blue-200/40 card-3d">
          <div>
            <p className="text-blue-100 font-medium mb-1">Available Balance</p>
            <h2 className="text-5xl font-bold font-display text-white">
              ₦ {Number(wallet?.balance || 0).toLocaleString()}
            </h2>
          </div>
          
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="h-12 px-8 text-lg bg-white text-blue-600 hover:bg-blue-50 shadow-lg font-semibold rounded-xl">
                Withdraw Funds
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Withdraw Funds</DialogTitle>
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

                  <Button type="submit" className="w-full" disabled={createWithdrawal.isPending}>
                    {createWithdrawal.isPending ? <Loader2 className="animate-spin" /> : "Request Withdrawal"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="bg-white border-gray-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-gray-900">Withdrawal History</CardTitle>
          </CardHeader>
          <CardContent>
            {withdrawals?.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No withdrawals yet.</p>
            ) : (
              <div className="space-y-3">
                {withdrawals?.map((w) => (
                  <div key={w.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 card-lift">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-50 rounded-xl text-blue-500">
                        {w.payoutMethod === 'bank' ? <Landmark className="w-5 h-5" /> : <WalletIcon className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">₦{Number(w.amount).toLocaleString()}</p>
                        <p className="text-xs text-gray-400">
                          {format(new Date(w.createdAt), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={w.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
