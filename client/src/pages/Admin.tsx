import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useTrades, useUpdateTradeStatus } from "@/hooks/use-trades";
import { useRates, useUpdateRate } from "@/hooks/use-rates";
import { useWithdrawals, useUpdateWithdrawalStatus } from "@/hooks/use-wallet";
import { useAdminStats, useAdminGadgets, useUpdateGadget, useAdminCreditWallet, useUsers, useUpdateUserRole, useAdminPlatformWallets, useCreatePlatformWallet, useUpdatePlatformWallet, useDeletePlatformWallet } from "@/hooks/use-admin";
import { useCreateGadgetListing, useUploadImages } from "@/hooks/use-gadgets";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Redirect } from "wouter";
import { format } from "date-fns";
import {
  BarChart3, ShoppingBag, DollarSign, Users as UsersIcon,
  Clock, TrendingUp, Edit, Plus, Wallet, X, Upload,
  CheckCircle, XCircle, Eye, CreditCard, Smartphone, Coins, Trash2, Copy, ToggleLeft, ToggleRight, BadgeCheck, Mail, Phone, Lock
} from "lucide-react";
import type { GadgetListing, Trade, PlatformWallet } from "@shared/schema";

export default function AdminPage({ section = "overview" }: { section?: string }) {
  const { user } = useAuth();
  const role = user?.role || 'customer';
  const isAdmin = role === 'admin';
  const isSalesRep = role === 'sales_rep';

  if (user && role !== 'admin' && role !== 'sales_rep') {
    return <Redirect to="/dashboard" />;
  }

  const activeSection = isSalesRep ? (section === 'overview' ? 'sales' : section) : section;

  const renderSection = () => {
    switch (activeSection) {
      case 'overview': return <OverviewTab />;
      case 'sales': return <SalesTab />;
      case 'rates': return isAdmin ? <RatesTab /> : <Redirect to="/admin" />;
      case 'gadgets': return isAdmin ? <GadgetsTab /> : <Redirect to="/admin" />;
      case 'withdrawals': return isAdmin ? <WithdrawalsTab /> : <Redirect to="/admin" />;
      case 'users': return isAdmin ? <UsersTab /> : <Redirect to="/admin" />;
      case 'wallets': return isAdmin ? <CryptoWalletsTab /> : <Redirect to="/admin" />;
      case 'settings': return isAdmin ? <SettingsTab /> : <Redirect to="/admin" />;
      default: return <OverviewTab />;
    }
  };

  const sectionTitles: Record<string, { title: string; desc: string }> = {
    overview: { title: isAdmin ? 'Admin Dashboard' : 'Sales Dashboard', desc: isAdmin ? 'Platform overview and quick stats.' : 'View and manage active sales.' },
    sales: { title: 'Manage Sales', desc: 'Review, approve, and process sale requests.' },
    rates: { title: 'Exchange Rates', desc: 'Update buying rates for gift cards and crypto.' },
    gadgets: { title: 'Gadget Listings', desc: 'Add, edit, and manage gadgets in the marketplace.' },
    withdrawals: { title: 'Withdrawals', desc: 'Process and manage user withdrawal requests.' },
    users: { title: 'User Management', desc: 'View users, change roles, and credit wallets.' },
    wallets: { title: 'Crypto Wallets', desc: 'Manage platform crypto receive addresses.' },
    settings: { title: 'Settings', desc: 'Change admin email and password.' },
  };

  const { title, desc } = sectionTitles[activeSection] || sectionTitles.overview;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display" data-testid="text-admin-title">{title}</h1>
          <p className="text-muted-foreground text-sm">{desc}</p>
        </div>
        {renderSection()}
      </div>
    </AdminLayout>
  );
}

function OverviewTab() {
  const { data: stats } = useAdminStats();
  const { data: trades } = useTrades();
  const { data: withdrawals } = useWithdrawals();

  const pendingSales = trades?.filter(t => t.status === 'pending' || t.status === 'reviewing').length || 0;
  const pendingWithdrawals = withdrawals?.filter(w => w.status === 'pending').length || 0;

  return (
    <div className="space-y-6 mt-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total Volume" value={`₦${Number(stats?.totalVolume || 0).toLocaleString()}`} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={ShoppingBag} label="Active Sales" value={String(stats?.activeTrades || 0)} color="text-red-600" bg="bg-red-50" />
        <StatCard icon={Clock} label="Pending Withdrawals" value={String(stats?.pendingWithdrawals || 0)} color="text-orange-600" bg="bg-orange-50" />
        <StatCard icon={UsersIcon} label="Total Users" value={String(stats?.activeUsers || 0)} color="text-purple-600" bg="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Pending Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {trades?.filter(t => t.status === 'pending').slice(0, 5).map(trade => (
                <div key={trade.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <p className="font-medium text-sm">{trade.assetName}</p>
                    <p className="text-xs text-muted-foreground">${trade.amount} → ₦{Number(trade.ngnAmount).toLocaleString()}</p>
                  </div>
                  <StatusBadge status={trade.status} />
                </div>
              )) || <p className="text-muted-foreground text-sm text-center py-4">No pending sales</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pending Withdrawals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {withdrawals?.filter(w => w.status === 'pending').slice(0, 5).map(w => (
                <div key={w.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <div>
                    <p className="font-medium text-sm">₦{Number(w.amount).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{w.payoutMethod} - User: {w.userId.substring(0, 8)}...</p>
                  </div>
                  <StatusBadge status={w.status} />
                </div>
              )) || <p className="text-muted-foreground text-sm text-center py-4">No pending withdrawals</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SalesTab() {
  const { data: trades } = useTrades();
  const updateStatus = useUpdateTradeStatus();
  const creditWallet = useAdminCreditWallet();
  const [statusFilter, setStatusFilter] = useState("all");
  const [payDialog, setPayDialog] = useState<Trade | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const filtered = trades?.filter(t => statusFilter === "all" || t.status === statusFilter) || [];

  const handleApproveAndPay = (trade: Trade) => {
    setPayDialog(trade);
    setPayAmount(trade.ngnAmount?.toString() || "");
  };

  const confirmPay = () => {
    if (!payDialog) return;
    updateStatus.mutate({ id: payDialog.id, status: 'approved' }, {
      onSuccess: () => {
        creditWallet.mutate({
          userId: payDialog.userId,
          amount: payAmount || payDialog.ngnAmount?.toString() || "0",
          description: `Payment for ${payDialog.assetName} sale #${payDialog.id}`
        });
        setPayDialog(null);
      }
    });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Sale Requests</h2>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-sales-filter">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="reviewing">Reviewing</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">No sales found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(trade => (
            <Card key={trade.id} data-testid={`card-sale-${trade.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col lg:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-lg">{trade.assetName}</span>
                      <Badge variant="outline" className="text-xs">{trade.assetType === 'gift_card' ? 'Gift Card' : trade.assetType}</Badge>
                      {(trade as any).cardFormat && (
                        <Badge variant="secondary" className="text-xs">{(trade as any).cardFormat === 'ecode' ? 'E-Code' : 'Physical'}</Badge>
                      )}
                      <StatusBadge status={trade.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                      <p><span className="text-muted-foreground">Amount:</span> ${trade.amount}</p>
                      <p><span className="text-muted-foreground">NGN Value:</span> ₦{Number(trade.ngnAmount).toLocaleString()}</p>
                      <p><span className="text-muted-foreground">User:</span> {trade.userId.substring(0, 12)}...</p>
                      <p><span className="text-muted-foreground">Date:</span> {format(new Date(trade.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                    </div>
                    {trade.proofUrl && (
                      <a href={trade.proofUrl} target="_blank" rel="noreferrer" className="text-xs text-primary inline-flex items-center gap-1 mt-1">
                        <Eye className="w-3 h-3" /> View Proof
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {trade.status === 'pending' && (
                      <>
                        <Button size="sm" onClick={() => updateStatus.mutate({ id: trade.id, status: 'reviewing' })} data-testid={`button-review-${trade.id}`}>
                          <Eye className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Review</span>
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateStatus.mutate({ id: trade.id, status: 'rejected' })} data-testid={`button-reject-${trade.id}`}>
                          <XCircle className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Reject</span>
                        </Button>
                      </>
                    )}
                    {trade.status === 'reviewing' && (
                      <>
                        <Button size="sm" className="bg-green-600" onClick={() => handleApproveAndPay(trade)} data-testid={`button-approve-${trade.id}`}>
                          <CheckCircle className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Approve & Pay</span>
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateStatus.mutate({ id: trade.id, status: 'rejected' })} data-testid={`button-reject-${trade.id}`}>
                          <XCircle className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Reject</span>
                        </Button>
                      </>
                    )}
                    {trade.status === 'approved' && (
                      <Button size="sm" onClick={() => updateStatus.mutate({ id: trade.id, status: 'completed' })} data-testid={`button-complete-${trade.id}`}>
                        <CheckCircle className="w-4 h-4 mr-1" /> <span className="hidden sm:inline">Mark Complete</span>
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!payDialog} onOpenChange={(open) => !open && setPayDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve & Pay User</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Confirm and approve this sale, then credit the amount to the user's wallet.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Approving this sale will credit <span className="font-bold text-foreground">₦{Number(payDialog?.ngnAmount || 0).toLocaleString()}</span> to the user's wallet.
            </p>
            <div>
              <p className="text-sm font-medium mb-1">Sale: {payDialog?.assetName} ({payDialog?.assetType})</p>
              <p className="text-sm text-muted-foreground">Amount: ${payDialog?.amount} → ₦{Number(payDialog?.ngnAmount || 0).toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={confirmPay} disabled={updateStatus.isPending} className="flex-1 bg-green-600">
                {updateStatus.isPending ? "Processing..." : "Confirm & Pay"}
              </Button>
              <Button variant="outline" onClick={() => setPayDialog(null)} className="flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function RatesTab() {
  const { data: rates } = useRates();
  const updateRate = useUpdateRate();
  const [editingRate, setEditingRate] = useState<string | null>(null);
  const [buyRate, setBuyRate] = useState("");
  const [sellRate, setSellRate] = useState("");

  const handleSave = (assetName: string) => {
    updateRate.mutate({ assetName, buyRate, sellRate }, {
      onSuccess: () => setEditingRate(null)
    });
  };

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Exchange Rates</h2>
        <p className="text-sm text-muted-foreground">Update buying rates for gift cards and crypto</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rates?.map(rate => (
          <Card key={rate.id} data-testid={`card-rate-${rate.id}`}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <span className="font-bold text-lg">{rate.assetName}</span>
                  <Badge variant="outline" className="ml-2 text-xs">{(rate as any).category || 'crypto'}</Badge>
                </div>
                {editingRate !== rate.assetName && (
                  <Button variant="outline" size="sm" onClick={() => { setEditingRate(rate.assetName); setBuyRate(rate.buyRate); setSellRate(rate.sellRate); }} data-testid={`button-edit-rate-${rate.id}`}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                  </Button>
                )}
              </div>

              {editingRate === rate.assetName ? (
                <div className="space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="text-xs w-16 text-muted-foreground">Buy Rate:</span>
                    <Input value={buyRate} onChange={e => setBuyRate(e.target.value)} className="h-8" data-testid={`input-buy-rate-${rate.id}`} />
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-xs w-16 text-muted-foreground">Sell Rate:</span>
                    <Input value={sellRate} onChange={e => setSellRate(e.target.value)} className="h-8" data-testid={`input-sell-rate-${rate.id}`} />
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button size="sm" onClick={() => handleSave(rate.assetName)} disabled={updateRate.isPending} data-testid={`button-save-rate-${rate.id}`}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditingRate(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm"><span className="text-muted-foreground">Buying Rate:</span> <span className="font-mono text-green-400">₦{Number(rate.buyRate).toLocaleString()}/$</span></p>
                  <p className="text-sm"><span className="text-muted-foreground">Sell Rate:</span> <span className="font-mono text-red-400">₦{Number(rate.sellRate).toLocaleString()}/$</span></p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function GadgetsTab() {
  const { data: gadgets } = useAdminGadgets();
  const updateGadget = useUpdateGadget();
  const createGadget = useCreateGadgetListing();
  const uploadImages = useUploadImages();
  const { toast } = useToast();
  const [editGadget, setEditGadget] = useState<GadgetListing | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Phone");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [condition, setCondition] = useState("brand_new");
  const [storage_, setStorage] = useState("");
  const [color, setColor] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const resetForm = () => {
    setTitle(""); setBrand(""); setModel(""); setStorage(""); setColor("");
    setPrice(""); setDescription(""); setFeatures(""); setImages([]);
    setCategory("Phone"); setCondition("brand_new");
  };

  const loadGadget = (g: GadgetListing) => {
    setEditGadget(g);
    setTitle(g.title); setCategory(g.category); setBrand(g.brand);
    setModel(g.model); setCondition(g.condition); setStorage(g.storage || "");
    setColor(g.color || ""); setPrice(g.price?.toString() || "");
    setDescription(g.description || ""); setFeatures(g.features?.join(", ") || "");
    setImages(g.images || []);
  };

  const handleUpload = async (files: FileList) => {
    setUploading(true);
    try {
      const result = await uploadImages.mutateAsync(Array.from(files));
      setImages(prev => [...prev, ...result.urls]);
    } catch (e) {
      toast({ title: "Upload failed", variant: "destructive" });
    }
    setUploading(false);
  };

  const handleSaveGadget = () => {
    const data = {
      title, category, brand, model, condition,
      storage: storage_ || undefined,
      color: color || undefined,
      price,
      description: description || undefined,
      features: features ? features.split(",").map(f => f.trim()).filter(Boolean) : [],
      images,
    };

    if (editGadget) {
      updateGadget.mutate({ id: editGadget.id, data }, {
        onSuccess: () => { setEditGadget(null); resetForm(); }
      });
    } else {
      createGadget.mutate({ ...data, userId: "admin" } as any, {
        onSuccess: () => { setShowCreate(false); resetForm(); }
      });
    }
  };

  const handleStatusChange = (id: number, status: string) => {
    updateGadget.mutate({ id, data: { status } });
  };

  const showForm = showCreate || editGadget;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Gadget Listings</h2>
        {!showForm && (
          <Button onClick={() => { resetForm(); setShowCreate(true); }} data-testid="button-add-gadget">
            <Plus className="w-4 h-4 mr-1" /> Add Gadget
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle>{editGadget ? "Edit Gadget" : "Add New Gadget"}</CardTitle>
            <CardDescription>{editGadget ? "Update gadget details, price, and features" : "Add a new gadget to the marketplace"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Title</label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., iPhone 15 Pro Max" data-testid="input-gadget-title" />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger data-testid="select-gadget-category"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Phone">Phone</SelectItem>
                    <SelectItem value="Laptop">Laptop</SelectItem>
                    <SelectItem value="Tablet">Tablet</SelectItem>
                    <SelectItem value="Earbuds">Earbuds</SelectItem>
                    <SelectItem value="Monitor">Monitor</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Brand</label>
                <Input value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g., Apple" data-testid="input-gadget-brand" />
              </div>
              <div>
                <label className="text-sm font-medium">Model</label>
                <Input value={model} onChange={e => setModel(e.target.value)} placeholder="e.g., Pro Max" data-testid="input-gadget-model" />
              </div>
              <div>
                <label className="text-sm font-medium">Condition</label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger data-testid="select-gadget-condition"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brand_new">Brand New</SelectItem>
                    <SelectItem value="like_new">Like New</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Price (₦)</label>
                <Input value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="e.g., 850000" data-testid="input-gadget-price" />
              </div>
              <div>
                <label className="text-sm font-medium">Storage</label>
                <Input value={storage_} onChange={e => setStorage(e.target.value)} placeholder="e.g., 256GB" />
              </div>
              <div>
                <label className="text-sm font-medium">Color</label>
                <Input value={color} onChange={e => setColor(e.target.value)} placeholder="e.g., Space Black" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the gadget..." rows={3} />
            </div>

            <div>
              <label className="text-sm font-medium">Features (comma-separated)</label>
              <Input value={features} onChange={e => setFeatures(e.target.value)} placeholder="e.g., A17 Pro Chip, 48MP Camera, USB-C" data-testid="input-gadget-features" />
            </div>

            <div>
              <label className="text-sm font-medium">Images</label>
              <div className="flex flex-wrap gap-2 mt-2">
                {images.map((img, i) => (
                  <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => setImages(prev => prev.filter((_, j) => j !== i))} className="absolute top-0.5 right-0.5 p-0.5 bg-black/60 rounded-full">
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
                <label className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                  <input type="file" multiple accept="image/*" className="hidden" onChange={e => e.target.files && handleUpload(e.target.files)} />
                  {uploading ? <span className="text-xs">...</span> : <Upload className="w-5 h-5 text-muted-foreground" />}
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSaveGadget} disabled={updateGadget.isPending || createGadget.isPending || !title || !brand || !model || !price || images.length === 0} data-testid="button-save-gadget">
                {editGadget ? "Update Gadget" : "Add Gadget"}
              </Button>
              <Button variant="outline" onClick={() => { setEditGadget(null); setShowCreate(false); resetForm(); }}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {gadgets?.map(g => (
          <Card key={g.id} data-testid={`card-gadget-admin-${g.id}`}>
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-gray-100">
                  {g.images && g.images[0] ? (
                    <img src={g.images[0]} alt={g.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Smartphone className="w-8 h-8 text-muted-foreground/30" /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold">{g.title}</h3>
                    <Badge variant={g.status === 'active' ? 'default' : 'secondary'} className="text-xs">{g.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{g.brand} {g.model} | {g.category} | {g.condition}</p>
                  <p className="text-lg font-bold font-mono text-primary mt-1">₦{Number(g.price).toLocaleString()}</p>
                  {g.features && g.features.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {g.features.slice(0, 4).map((f, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{f}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => loadGadget(g)} data-testid={`button-edit-gadget-${g.id}`}>
                    <Edit className="w-3 h-3 mr-1" /> Edit
                  </Button>
                  {g.status === 'active' ? (
                    <Button variant="destructive" size="sm" onClick={() => handleStatusChange(g.id, 'sold')}>Mark Sold</Button>
                  ) : (
                    <Button size="sm" onClick={() => handleStatusChange(g.id, 'active')}>Reactivate</Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {(!gadgets || gadgets.length === 0) && (
          <Card><CardContent className="py-10 text-center text-muted-foreground">No gadgets listed yet. Click "Add Gadget" to get started.</CardContent></Card>
        )}
      </div>
    </div>
  );
}

function WithdrawalsTab() {
  const { data: withdrawals } = useWithdrawals();
  const updateStatus = useUpdateWithdrawalStatus();
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = withdrawals?.filter(w => statusFilter === "all" || w.status === statusFilter) || [];

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Withdrawals</h2>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]" data-testid="select-withdrawal-filter">
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">No withdrawals found</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(w => (
            <Card key={w.id} data-testid={`card-withdrawal-${w.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg">₦{Number(w.amount).toLocaleString()}</span>
                      <StatusBadge status={w.status} />
                    </div>
                    <p className="text-sm text-muted-foreground">Method: {w.payoutMethod}</p>
                    <p className="text-sm text-muted-foreground">User: {w.userId.substring(0, 12)}...</p>
                    {w.payoutMethod === 'bank' && w.bankDetails != null && (
                      (() => {
                        const bd = w.bankDetails as { bankName?: string; accountNumber?: string };
                        return <p className="text-sm text-muted-foreground">Bank: {bd.bankName || 'N/A'} - {bd.accountNumber || 'N/A'}</p>;
                      })()
                    )}
                    {w.payoutMethod === 'crypto' && w.cryptoAddress && (
                      <p className="text-sm text-muted-foreground">Address: {w.cryptoAddress.substring(0, 20)}...</p>
                    )}
                    <p className="text-xs text-muted-foreground">{format(new Date(w.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {w.status === 'pending' && (
                      <>
                        <Button size="sm" onClick={() => updateStatus.mutate({ id: w.id, status: 'approved' })} data-testid={`button-approve-withdrawal-${w.id}`}>
                          <CheckCircle className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateStatus.mutate({ id: w.id, status: 'rejected', rejectionReason: 'Declined by admin' })} data-testid={`button-reject-withdrawal-${w.id}`}>
                          <XCircle className="w-4 h-4 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                    {w.status === 'approved' && (
                      <Button size="sm" className="bg-green-600" onClick={() => updateStatus.mutate({ id: w.id, status: 'paid' })} data-testid={`button-pay-withdrawal-${w.id}`}>
                        <Wallet className="w-4 h-4 mr-1" /> Mark Paid
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function UsersTab() {
  const { data: users } = useUsers();
  const updateRole = useUpdateUserRole();
  const creditWallet = useAdminCreditWallet();
  const [creditDialog, setCreditDialog] = useState<any>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditDesc, setCreditDesc] = useState("");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  const handleCredit = () => {
    if (!creditDialog || !creditAmount) return;
    creditWallet.mutate({
      userId: creditDialog.id,
      amount: creditAmount,
      description: creditDesc || `Admin credit for user ${creditDialog.id}`
    }, {
      onSuccess: () => {
        setCreditDialog(null);
        setCreditAmount("");
        setCreditDesc("");
      }
    });
  };

  return (
    <div className="space-y-4 mt-4">
      <h2 className="text-xl font-bold">Users</h2>

      {users?.length === 0 ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">No users yet</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {users?.map((u: any) => (
            <Card key={u.id} data-testid={`card-user-${u.id}`}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-red-500 to-red-400 flex items-center justify-center text-sm font-bold text-white overflow-hidden">
                        {u.profilePhoto ? (
                          <img src={u.profilePhoto} alt="" className="w-full h-full object-cover" />
                        ) : u.profileImageUrl ? (
                          <img src={u.profileImageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          u.firstName?.[0] || u.email?.[0] || 'U'
                        )}
                      </div>
                      {u.emailVerified && u.phoneVerified && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                          <BadgeCheck className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold">{u.firstName} {u.lastName}</p>
                        {u.emailVerified && u.phoneVerified && (
                          <BadgeCheck className="w-4 h-4 text-red-500" />
                        )}
                      </div>
                      {u.username && <p className="text-xs text-red-500 font-medium">@{u.username}</p>}
                      <p className="text-sm text-muted-foreground">{u.email || u.id.substring(0, 12)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex gap-1">
                      {u.emailVerified ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs gap-0.5"><Mail className="w-2.5 h-2.5" /> Email</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-400 text-xs gap-0.5"><Mail className="w-2.5 h-2.5" /> Email</Badge>
                      )}
                      {u.phoneVerified ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 text-xs gap-0.5"><Phone className="w-2.5 h-2.5" /> Phone</Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-400 text-xs gap-0.5"><Phone className="w-2.5 h-2.5" /> Phone</Badge>
                      )}
                    </div>
                    <Select defaultValue={u.role || 'customer'} onValueChange={(role) => updateRole.mutate({ id: u.id, role })}>
                      <SelectTrigger className="w-[130px] h-8 text-xs" data-testid={`select-role-${u.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer">Customer</SelectItem>
                        <SelectItem value="sales_rep">Sales Rep</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="outline" size="sm" onClick={() => setCreditDialog(u)} data-testid={`button-credit-${u.id}`}>
                      <CreditCard className="w-3 h-3 mr-1" /> Credit
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setExpandedUser(expandedUser === u.id ? null : u.id)} data-testid={`button-expand-${u.id}`}>
                      <Eye className="w-3 h-3 mr-1" /> Details
                    </Button>
                  </div>
                </div>

                {expandedUser === u.id && (
                  <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="font-medium">{u.phoneNumber || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Nationality</p>
                      <p className="font-medium">{u.nationality || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Username</p>
                      <p className="font-medium">{u.username ? `@${u.username}` : 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">User ID</p>
                      <p className="font-mono text-xs">{u.id.substring(0, 20)}...</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Joined</p>
                      <p className="font-medium">{u.createdAt ? (() => { try { return format(new Date(u.createdAt), 'MMM dd, yyyy'); } catch { return 'N/A'; } })() : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Verification</p>
                      <p className="font-medium">
                        {u.emailVerified && u.phoneVerified ? 'Fully Verified' : u.emailVerified ? 'Email Only' : u.phoneVerified ? 'Phone Only' : 'Not Verified'}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!creditDialog} onOpenChange={(open) => !open && setCreditDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Credit User Wallet</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Add funds to a user's wallet for administrative purposes.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Credit wallet for: <span className="font-bold text-foreground">{creditDialog?.firstName} {creditDialog?.lastName}</span>
            </p>
            <div>
              <label className="text-sm font-medium">Amount (₦)</label>
              <Input value={creditAmount} onChange={e => setCreditAmount(e.target.value)} type="number" placeholder="5000" data-testid="input-credit-amount" />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Input value={creditDesc} onChange={e => setCreditDesc(e.target.value)} placeholder="Reason for credit" data-testid="input-credit-description" />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleCredit} disabled={creditWallet.isPending || !creditAmount} className="flex-1" data-testid="button-confirm-credit">
                {creditWallet.isPending ? "Processing..." : "Credit Wallet"}
              </Button>
              <Button variant="outline" onClick={() => setCreditDialog(null)} className="flex-1">Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CryptoWalletsTab() {
  const { data: wallets, isLoading } = useAdminPlatformWallets();
  const createWallet = useCreatePlatformWallet();
  const updateWallet = useUpdatePlatformWallet();
  const deleteWallet = useDeletePlatformWallet();
  const { toast } = useToast();

  const [showCreate, setShowCreate] = useState(false);
  const [editWallet, setEditWallet] = useState<PlatformWallet | null>(null);
  const [network, setNetwork] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [label, setLabel] = useState("");

  const resetForm = () => {
    setNetwork(""); setWalletAddress(""); setLabel("");
    setEditWallet(null); setShowCreate(false);
  };

  const loadWallet = (w: PlatformWallet) => {
    setEditWallet(w);
    setNetwork(w.network);
    setWalletAddress(w.walletAddress);
    setLabel(w.label);
  };

  const handleSave = () => {
    if (!network || !walletAddress || !label) return;
    if (editWallet) {
      updateWallet.mutate({ id: editWallet.id, data: { network, walletAddress, label } }, {
        onSuccess: () => resetForm()
      });
    } else {
      createWallet.mutate({ network, walletAddress, label }, {
        onSuccess: () => resetForm()
      });
    }
  };

  const handleToggle = (w: PlatformWallet) => {
    updateWallet.mutate({ id: w.id, data: { isActive: !w.isActive } });
  };

  const handleCopy = (address: string) => {
    navigator.clipboard.writeText(address);
    toast({ title: "Copied", description: "Wallet address copied to clipboard." });
  };

  const showForm = showCreate || editWallet;

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Platform Crypto Wallets</h2>
          <p className="text-sm text-muted-foreground">Wallet addresses where traders send crypto for sales</p>
        </div>
        {!showForm && (
          <Button onClick={() => { resetForm(); setShowCreate(true); }} data-testid="button-add-wallet">
            <Plus className="w-4 h-4 mr-1" /> Add Wallet
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle>{editWallet ? "Edit Wallet" : "Add New Wallet"}</CardTitle>
            <CardDescription>{editWallet ? "Update wallet address details" : "Add a new crypto wallet for receiving funds"}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Network</label>
                <Select value={network} onValueChange={setNetwork}>
                  <SelectTrigger data-testid="select-wallet-network"><SelectValue placeholder="Select network" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bitcoin">Bitcoin (BTC)</SelectItem>
                    <SelectItem value="Ethereum">Ethereum (ETH)</SelectItem>
                    <SelectItem value="USDT (TRC20)">USDT (TRC20)</SelectItem>
                    <SelectItem value="USDT (ERC20)">USDT (ERC20)</SelectItem>
                    <SelectItem value="USDT (BEP20)">USDT (BEP20)</SelectItem>
                    <SelectItem value="BNB">BNB (BSC)</SelectItem>
                    <SelectItem value="Solana">Solana (SOL)</SelectItem>
                    <SelectItem value="Litecoin">Litecoin (LTC)</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Label</label>
                <Input value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g., Main BTC Wallet" data-testid="input-wallet-label" />
              </div>
              <div className="md:col-span-1">
                <label className="text-sm font-medium">Wallet Address</label>
                <Input value={walletAddress} onChange={e => setWalletAddress(e.target.value)} placeholder="Enter wallet address" className="font-mono text-xs" data-testid="input-wallet-address" />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={createWallet.isPending || updateWallet.isPending || !network || !walletAddress || !label} data-testid="button-save-wallet">
                {editWallet ? "Update Wallet" : "Add Wallet"}
              </Button>
              <Button variant="outline" onClick={resetForm} data-testid="button-cancel-wallet">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <Card><CardContent className="py-10 text-center text-muted-foreground">Loading wallets...</CardContent></Card>
      ) : wallets && wallets.length > 0 ? (
        <div className="space-y-3">
          {wallets.map(w => (
            <Card key={w.id} data-testid={`card-wallet-${w.id}`} className={!w.isActive ? "opacity-60" : ""}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Coins className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold">{w.label}</span>
                        <Badge variant="outline" className="text-xs">{w.network}</Badge>
                        <Badge variant={w.isActive ? "default" : "secondary"} className="text-xs">
                          {w.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-sm font-mono text-muted-foreground truncate max-w-[300px]">{w.walletAddress}</p>
                        <Button variant="ghost" size="icon" onClick={() => handleCopy(w.walletAddress)} data-testid={`button-copy-wallet-${w.id}`}>
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => handleToggle(w)} data-testid={`button-toggle-wallet-${w.id}`}>
                      {w.isActive ? <ToggleRight className="w-4 h-4 mr-1 text-green-600" /> : <ToggleLeft className="w-4 h-4 mr-1" />}
                      {w.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => loadWallet(w)} data-testid={`button-edit-wallet-${w.id}`}>
                      <Edit className="w-3 h-3 mr-1" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => deleteWallet.mutate(w.id)} data-testid={`button-delete-wallet-${w.id}`}>
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card><CardContent className="py-10 text-center text-muted-foreground">No crypto wallets added yet. Click "Add Wallet" to add your first receive address.</CardContent></Card>
      )}
    </div>
  );
}

function SettingsTab() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [emailForm, setEmailForm] = useState({ email: user?.email || '', currentPassword: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [emailLoading, setEmailLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleEmailUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailForm.email || !emailForm.currentPassword) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    setEmailLoading(true);
    try {
      const res = await fetch("/api/admin/settings/email", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(emailForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: "Success", description: "Email updated successfully" });
      setEmailForm(prev => ({ ...prev, currentPassword: '' }));
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update email", variant: "destructive" });
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast({ title: "Error", description: "Please fill all fields", variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: "Error", description: "New passwords don't match", variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: "Error", description: "New password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/admin/settings/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast({ title: "Success", description: "Password updated successfully" });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update password", variant: "destructive" });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="bg-white border-gray-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Mail className="w-5 h-5 text-red-600" />
            Change Email
          </CardTitle>
          <CardDescription>Update your admin login email address.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleEmailUpdate} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">New Email</label>
              <Input
                type="email"
                value={emailForm.email}
                onChange={(e) => setEmailForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="new@email.com"
                required
                data-testid="input-settings-email"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Current Password</label>
              <Input
                type="password"
                value={emailForm.currentPassword}
                onChange={(e) => setEmailForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                placeholder="Enter current password to confirm"
                required
                data-testid="input-settings-email-password"
              />
            </div>
            <Button type="submit" disabled={emailLoading} className="bg-red-600 hover:bg-red-700" data-testid="button-update-email">
              {emailLoading ? "Updating..." : "Update Email"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-white border-gray-100 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lock className="w-5 h-5 text-red-600" />
            Change Password
          </CardTitle>
          <CardDescription>Update your admin login password.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Current Password</label>
              <Input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                placeholder="Enter current password"
                required
                data-testid="input-settings-current-password"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">New Password</label>
              <Input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                placeholder="At least 6 characters"
                required
                minLength={6}
                data-testid="input-settings-new-password"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Confirm New Password</label>
              <Input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                placeholder="Repeat new password"
                required
                data-testid="input-settings-confirm-password"
              />
            </div>
            <Button type="submit" disabled={passwordLoading} className="bg-red-600 hover:bg-red-700" data-testid="button-update-password">
              {passwordLoading ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg }: { icon: any; label: string; value: string; color: string; bg: string }) {
  return (
    <Card className="bg-white border-gray-100 shadow-sm card-lift">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${bg}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <div>
          <p className="text-xs text-gray-400">{label}</p>
          <p className="text-xl font-bold font-display text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
