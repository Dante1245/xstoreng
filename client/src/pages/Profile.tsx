import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { TiltCard } from "@/components/ui/TiltCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  User as UserIcon, Mail, Phone, Globe, Camera, CheckCircle, Shield,
  Loader2, Send, Lock, Upload, X, BadgeCheck
} from "lucide-react";
import { useProfile, useUpdateProfile, useSendEmailVerification, useVerifyEmail, useSendPhoneVerification, useVerifyPhone } from "@/hooks/use-profile";
import { useUploadImages } from "@/hooks/use-gadgets";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  username: z.string().min(3, "Username must be at least 3 characters").max(50),
  phoneNumber: z.string().min(7, "Phone number is required"),
  email: z.string().email("Valid email is required"),
  nationality: z.string().min(1, "Nationality is required"),
});

const NATIONALITIES = [
  "Nigerian", "Ghanaian", "Kenyan", "South African", "Cameroonian",
  "Tanzanian", "Ugandan", "Ethiopian", "Rwandan", "Senegalese",
  "Egyptian", "Moroccan", "Algerian", "Tunisian", "Ivorian",
  "American", "British", "Canadian", "Australian", "Indian",
  "Chinese", "Brazilian", "German", "French", "Japanese", "Other"
];

export default function ProfilePage() {
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadImages = useUploadImages();
  const sendEmailCode = useSendEmailVerification();
  const verifyEmail = useVerifyEmail();
  const sendPhoneCode = useSendPhoneVerification();
  const verifyPhone = useVerifyPhone();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [emailCode, setEmailCode] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [showEmailVerify, setShowEmailVerify] = useState(false);
  const [showPhoneVerify, setShowPhoneVerify] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      phoneNumber: "",
      email: "",
      nationality: "",
    },
  });

  const profileLoaded = useRef(false);
  if (profile && !profileLoaded.current) {
    profileLoaded.current = true;
    form.reset({
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      username: profile.username || "",
      phoneNumber: profile.phoneNumber || "",
      email: profile.email || "",
      nationality: profile.nationality || "",
    });
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setUploadingPhoto(true);
    try {
      const { urls } = await uploadImages.mutateAsync([file]);
      await updateProfile.mutateAsync({ profilePhoto: urls[0] });
    } catch {
      toast({ title: "Upload Failed", description: "Could not upload photo.", variant: "destructive" });
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  function onSubmit(values: z.infer<typeof profileSchema>) {
    updateProfile.mutate(values);
  }

  const profilePhoto = profile?.profilePhoto || profile?.profileImageUrl;
  const isEmailVerified = profile?.emailVerified || false;
  const isPhoneVerified = profile?.phoneVerified || false;
  const isFullyVerified = isEmailVerified && isPhoneVerified;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-blue-500" />
            My Profile
          </h1>
          <p className="text-gray-500 mt-1">Manage your personal information and verify your identity.</p>
        </motion.div>

        {/* Profile Photo + Verification Status */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <TiltCard tiltAmount={3} scale={1.005}>
            <Card className="border-blue-100 shadow-lg bg-white overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <div className="relative group">
                    <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-blue-100 shadow-lg bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center">
                      {profilePhoto ? (
                        <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" data-testid="img-profile-photo" />
                      ) : (
                        <span className="text-3xl font-bold text-white font-display">
                          {profile?.firstName?.[0] || "U"}{profile?.lastName?.[0] || ""}
                        </span>
                      )}
                    </div>
                    {isFullyVerified && (
                      <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center border-2 border-white shadow-md" data-testid="badge-verified">
                        <BadgeCheck className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                      data-testid="button-change-photo"
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      ) : (
                        <Camera className="w-6 h-6 text-white" />
                      )}
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" data-testid="input-profile-photo" />
                  </div>

                  <div className="flex-1 text-center sm:text-left">
                    <h2 className="text-xl font-bold text-gray-900" data-testid="text-profile-name">
                      {profile?.firstName || "Your"} {profile?.lastName || "Name"}
                    </h2>
                    {(profile as any)?.username && (
                      <p className="text-sm text-blue-500 font-medium" data-testid="text-profile-username">@{(profile as any).username}</p>
                    )}
                    <p className="text-sm text-gray-500 capitalize mt-0.5">{(profile as any)?.role || "Customer"}</p>

                    <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                      {isEmailVerified ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 gap-1" data-testid="badge-email-verified">
                          <CheckCircle className="w-3 h-3" /> Email Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 border-amber-200 gap-1" data-testid="badge-email-unverified">
                          <Mail className="w-3 h-3" /> Email Not Verified
                        </Badge>
                      )}
                      {isPhoneVerified ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200 gap-1" data-testid="badge-phone-verified">
                          <CheckCircle className="w-3 h-3" /> Phone Verified
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 border-amber-200 gap-1" data-testid="badge-phone-unverified">
                          <Phone className="w-3 h-3" /> Phone Not Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Profile Form */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <TiltCard tiltAmount={2} scale={1.003}>
            <Card className="border-gray-100 shadow-md">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-blue-500" />
                  Personal Information
                </CardTitle>
                <CardDescription>Update your profile details. All fields marked are required.</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField control={form.control} name="firstName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name *</FormLabel>
                          <FormControl><Input {...field} placeholder="First name" data-testid="input-first-name" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="lastName" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name *</FormLabel>
                          <FormControl><Input {...field} placeholder="Last name" data-testid="input-last-name" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={form.control} name="username" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Username *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-3 text-gray-400 text-sm">@</span>
                            <Input {...field} placeholder="username" className="pl-7" data-testid="input-username" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <Input {...field} placeholder="+234 800 000 0000" className="pl-9" data-testid="input-phone" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                            <Input {...field} type="email" placeholder="you@example.com" className="pl-9" data-testid="input-email" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="nationality" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nationality *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-nationality">
                              <SelectValue placeholder="Select nationality" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {NATIONALITIES.map(n => (
                              <SelectItem key={n} value={n}>{n}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <Button
                      type="submit"
                      disabled={updateProfile.isPending}
                      className="w-full h-11 bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-lg shadow-blue-200/50 rounded-xl btn-3d"
                      data-testid="button-save-profile"
                    >
                      {updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Profile"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TiltCard>
        </motion.div>

        {/* Verification Section */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <TiltCard tiltAmount={2} scale={1.003}>
            <Card className="border-gray-100 shadow-md">
              <CardHeader>
                <CardTitle className="text-gray-900 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-blue-500" />
                  Identity Verification
                </CardTitle>
                <CardDescription>Verify your email and phone number to get the verified badge on your profile.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Email Verification */}
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3" data-testid="section-email-verify">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-blue-500" />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Email Verification</p>
                        <p className="text-xs text-gray-500">{profile?.email || "No email set"}</p>
                      </div>
                    </div>
                    {isEmailVerified ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 gap-1">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const email = form.getValues("email");
                          if (!email || !z.string().email().safeParse(email).success) {
                            toast({ title: "Email Required", description: "Please enter a valid email in the form above first.", variant: "destructive" });
                            return;
                          }
                          sendEmailCode.mutate(email, {
                            onSuccess: () => setShowEmailVerify(true)
                          });
                        }}
                        disabled={sendEmailCode.isPending}
                        data-testid="button-send-email-code"
                      >
                        {sendEmailCode.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Send className="w-3 h-3 mr-1" />}
                        Send Code
                      </Button>
                    )}
                  </div>

                  {showEmailVerify && !isEmailVerified && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex gap-2">
                      <Input
                        placeholder="Enter 6-digit code"
                        value={emailCode}
                        onChange={e => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        maxLength={6}
                        className="font-mono text-center tracking-widest"
                        data-testid="input-email-code"
                      />
                      <Button
                        onClick={() => verifyEmail.mutate(emailCode, { onSuccess: (d) => { if (d.success) setShowEmailVerify(false); } })}
                        disabled={emailCode.length !== 6 || verifyEmail.isPending}
                        className="bg-green-500 hover:bg-green-600 text-white shrink-0"
                        data-testid="button-verify-email"
                      >
                        {verifyEmail.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
                      </Button>
                    </motion.div>
                  )}
                </div>

                {/* Phone Verification */}
                <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-3" data-testid="section-phone-verify">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Phone className="w-5 h-5 text-green-500" />
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">Phone Verification</p>
                        <p className="text-xs text-gray-500">{(profile as any)?.phoneNumber || "No phone set"}</p>
                      </div>
                    </div>
                    {isPhoneVerified ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 gap-1">
                        <CheckCircle className="w-3 h-3" /> Verified
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const phone = form.getValues("phoneNumber");
                          if (!phone || phone.length < 7) {
                            toast({ title: "Phone Required", description: "Please enter a valid phone number in the form above first.", variant: "destructive" });
                            return;
                          }
                          sendPhoneCode.mutate(phone, {
                            onSuccess: () => setShowPhoneVerify(true)
                          });
                        }}
                        disabled={sendPhoneCode.isPending}
                        data-testid="button-send-phone-code"
                      >
                        {sendPhoneCode.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Send className="w-3 h-3 mr-1" />}
                        Send Code
                      </Button>
                    )}
                  </div>

                  {showPhoneVerify && !isPhoneVerified && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="flex gap-2">
                      <Input
                        placeholder="Enter 6-digit code"
                        value={phoneCode}
                        onChange={e => setPhoneCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        maxLength={6}
                        className="font-mono text-center tracking-widest"
                        data-testid="input-phone-code"
                      />
                      <Button
                        onClick={() => verifyPhone.mutate(phoneCode, { onSuccess: (d) => { if (d.success) setShowPhoneVerify(false); } })}
                        disabled={phoneCode.length !== 6 || verifyPhone.isPending}
                        className="bg-green-500 hover:bg-green-600 text-white shrink-0"
                        data-testid="button-verify-phone"
                      >
                        {verifyPhone.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify"}
                      </Button>
                    </motion.div>
                  )}
                </div>

                {isFullyVerified && (
                  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-center">
                    <BadgeCheck className="w-10 h-10 text-green-500 mx-auto mb-2" />
                    <h3 className="font-bold text-green-700">Fully Verified</h3>
                    <p className="text-sm text-green-600 mt-1">Your identity has been verified. The verified badge is now visible on your profile.</p>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </TiltCard>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
