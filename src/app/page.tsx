'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Store, Factory, MapPin, Landmark, MessageSquare, Bell, Plus,
  Send, X, Bot, ChevronRight, ArrowRight, Loader2,
  LogOut, LogIn, UserPlus, Globe, CheckCircle, AlertCircle,
  Clock, Eye, TrendingUp, Shield, Zap, Users, BarChart3, Recycle,
  Menu, Phone, Mail, MapPinned, BadgeIndianRupee
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useGrassStore, type Listing, type Industry, type Land, type Loan, type Message } from '@/components/grass/store';
import HeroScene from '@/components/grass/hero-scene';

const CURRENCY_MAP: Record<string, { symbol: string; locale: string; rate: number }> = {
  INR: { symbol: '₹', locale: 'en-IN', rate: 1 },
  USD: { symbol: '$', locale: 'en-US', rate: 0.012 },
  AED: { symbol: 'د.إ', locale: 'ar-AE', rate: 0.044 },
  SGD: { symbol: 'S$', locale: 'en-SG', rate: 0.016 },
  GBP: { symbol: '£', locale: 'en-GB', rate: 0.0095 },
  ZAR: { symbol: 'R', locale: 'en-ZA', rate: 0.22 },
  EUR: { symbol: '€', locale: 'de-DE', rate: 0.011 },
  JPY: { symbol: '¥', locale: 'ja-JP', rate: 1.81 },
};

const COUNTRY_FLAGS: Record<string, string> = {
  IN: '🇮🇳', AE: '🇦🇪', SG: '🇸🇬', GB: '🇬🇧', ZA: '🇿🇦',
  US: '🇺🇸', DE: '🇩🇪', JP: '🇯🇵', SA: '🇸🇦',
};

function formatPrice(n: number, currency: string = 'INR') {
  const c = CURRENCY_MAP[currency] || CURRENCY_MAP.INR;
  const converted = n * c.rate;
  return c.symbol + converted.toLocaleString(c.locale, { maximumFractionDigits: 0 });
}

function StatusBadge({ status }: { status: string }) {
  const cls = status === 'Approved' || status === 'Active' || status === 'Disbursed'
    ? 'status-approved' : status === 'Rejected'
    ? 'status-rejected' : status === 'Under Review'
    ? 'status-under-review' : status === 'Leased'
    ? 'status-leased' : 'status-pending';
  return <span className={`px-3 py-1 rounded-full text-xs font-bold ${cls}`}>{status}</span>;
}

function TypeBadge({ type }: { type: string }) {
  return (
    <span className={`px-2 py-1 rounded text-xs font-bold ${
      type === 'SELL' ? 'bg-red-500/15 text-red-400' : 'bg-green-500/15 text-green-400'
    }`}>{type}</span>
  );
}

export default function GrassPlatform() {
  const { toast } = useToast();
  const store = useGrassStore();
  const chatInputRef = useRef<HTMLTextAreaElement>(null);

  const [modalType, setModalType] = useState<string | null>(null);
  const [contactListing, setContactListing] = useState<Listing | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loginEmail, setLoginEmail] = useState('rajesh@metals.com');
  const [loginPassword, setLoginPassword] = useState('demo123');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupCompany, setSignupCompany] = useState('');
  const [signupCountry, setSignupCountry] = useState('IN');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [displayCurrency, setDisplayCurrency] = useState('INR');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch public data (works without auth)
  const fetchPublicData = useCallback(async () => {
    try {
      const [listingsRes, industriesRes, landsRes, loansRes] = await Promise.all([
        fetch('/api/listings'),
        fetch('/api/industries'),
        fetch('/api/lands'),
        fetch('/api/loans'),
      ]);
      const [listings, industries, lands, loans] = await Promise.all([
        listingsRes.json(), industriesRes.json(), landsRes.json(), loansRes.json(),
      ]);
      store.setListings(Array.isArray(listings) ? listings : []);
      store.setIndustries(Array.isArray(industries) ? industries : []);
      store.setLands(Array.isArray(lands) ? lands : []);
      store.setLoans(Array.isArray(loans) ? loans : []);
    } catch (error) {
      console.error('Failed to fetch public data:', error);
    }
  }, []);

  // Fetch user-specific data after login
  const fetchUserData = useCallback(async (email: string) => {
    try {
      const messagesRes = await fetch(`/api/messages?email=${encodeURIComponent(email)}`);
      const messages = await messagesRes.json();
      store.setMessages(Array.isArray(messages) ? messages : []);
      const unread = messages.filter((m: Message) => !m.read).length;
      store.setUnreadCount(unread);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    }
  }, []);

  // Load public data on mount
  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  const handleLogin = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || 'Login failed'); setAuthLoading(false); return; }
      store.login(data);
      setDisplayCurrency(data.currency || 'INR');
      await fetchUserData(data.email);
      toast({ title: 'Welcome back!', description: `Logged in as ${data.name}` });
    } catch { setAuthError('Connection failed'); } finally { setAuthLoading(false); }
  };

  const handleSignup = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signup', email: signupEmail, password: signupPassword,
          name: signupName, company: signupCompany, country: signupCountry,
          currency: signupCountry === 'IN' ? 'INR' : signupCountry === 'AE' ? 'AED' :
            signupCountry === 'SG' ? 'SGD' : signupCountry === 'GB' ? 'GBP' :
            signupCountry === 'ZA' ? 'ZAR' : 'USD',
        }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error || 'Signup failed'); setAuthLoading(false); return; }
      store.login(data);
      setDisplayCurrency(data.currency || 'INR');
      await fetchUserData(data.email);
      toast({ title: 'Account Created!', description: `Welcome to GRASS, ${data.name}!` });
    } catch { setAuthError('Connection failed'); } finally { setAuthLoading(false); }
  };

  const handleLogout = () => {
    store.logout();
    setDisplayCurrency('INR');
    toast({ title: 'Logged out', description: 'See you next time!' });
  };

  const handleContactSeller = async () => {
    if (!contactListing || !formData.name || !formData.email || !formData.message) {
      toast({ title: 'Error', description: 'Please fill all fields', variant: 'destructive' });
      return;
    }
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromName: formData.name, fromEmail: formData.email,
          toEmail: contactListing.seller?.email || '',
          listingTitle: contactListing.title, text: formData.message,
        }),
      });
      await res.json();
      if (store.isAuthenticated) { await fetchUserData(store.currentUser!.email); }
      toast({ title: 'Message Sent!', description: 'The seller will be notified.' });
      setModalType(null); setContactListing(null); setFormData({});
    } catch {
      toast({ title: 'Error', description: 'Failed to send message', variant: 'destructive' });
    }
  };

  const handleCreateListing = async () => {
    if (!formData.title || !formData.price) {
      toast({ title: 'Error', description: 'Please fill required fields', variant: 'destructive' }); return;
    }
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title, type: formData.type || 'SELL', category: formData.category || 'Metal',
          price: parseFloat(formData.price), unit: formData.unit || 'MT',
          qty: parseFloat(formData.qty || '0'), location: formData.location || '',
          sellerId: store.currentUser?.id || '',
        }),
      });
      const newListing = await res.json();
      store.addListing(newListing);
      setModalType(null); setFormData({});
      toast({ title: 'Listing Published!', description: 'Your listing is now live.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to create listing', variant: 'destructive' });
    }
  };

  const handleCreateIndustry = async () => {
    if (!formData.company || !formData.gst) {
      toast({ title: 'Error', description: 'Please fill required fields', variant: 'destructive' }); return;
    }
    try {
      const res = await fetch('/api/industries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: formData.company, type: formData.industryType || 'Recycling', gst: formData.gst, ownerId: store.currentUser?.id || '' }),
      });
      const newIndustry = await res.json();
      store.addIndustry(newIndustry);
      setModalType(null); setFormData({});
      toast({ title: 'Industry Registered!', description: 'Pending review.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to register', variant: 'destructive' });
    }
  };

  const handleCreateLand = async () => {
    if (!formData.area || !formData.rent) {
      toast({ title: 'Error', description: 'Please fill required fields', variant: 'destructive' }); return;
    }
    try {
      const res = await fetch('/api/lands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area: formData.area, size: parseFloat(formData.size || '0'), usage: formData.usage || 'Scrap Yard', rent: parseFloat(formData.rent), ownerId: store.currentUser?.id || '' }),
      });
      const newLand = await res.json();
      store.addLand(newLand);
      setModalType(null); setFormData({});
      toast({ title: 'Land Registered!', description: 'Pending review.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to register', variant: 'destructive' });
    }
  };

  const handleCreateLoan = async () => {
    if (!formData.amount) {
      toast({ title: 'Error', description: 'Please enter loan amount', variant: 'destructive' }); return;
    }
    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: parseFloat(formData.amount), tenure: formData.tenure || '24 months', applicantId: store.currentUser?.id || '' }),
      });
      const newLoan = await res.json();
      store.addLoan(newLoan);
      setModalType(null); setFormData({});
      toast({ title: 'Loan Application Submitted!', description: 'Under review.' });
    } catch {
      toast({ title: 'Error', description: 'Failed to apply', variant: 'destructive' });
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await fetch('/api/messages', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
      store.markMessageRead(id);
    } catch (error) { console.error('Failed:', error); }
  };

  const handleSendChat = async () => {
    const input = chatInputRef.current;
    if (!input || !input.value.trim()) return;
    const userMsg = input.value.trim();
    store.addChatMessage({ from: 'user', text: userMsg });
    store.setChatLoading(true);
    input.value = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, sessionId: `grass-${store.currentUser?.id || 'anon'}` }),
      });
      const data = await res.json();
      store.addChatMessage({ from: 'bot', text: data.response || 'I apologize, I could not process that.' });
    } catch {
      store.addChatMessage({ from: 'bot', text: 'Sorry, connection issue. Please try again.' });
    } finally { store.setChatLoading(false); }
  };

  const tabs = [
    { id: 'listings', label: 'Marketplace', icon: Store },
    { id: 'industries', label: 'Industries', icon: Factory },
    { id: 'lands', label: 'Lands', icon: MapPin },
    { id: 'loans', label: 'Loans', icon: Landmark },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  // ==================== LANDING PAGE (PUBLIC) ====================
  if (!store.isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0B0D14] relative">
        <div className="grass-bg" />
        <div className="grass-bg-overlay" />

        {/* Navbar */}
        <nav className="fixed top-0 w-full z-50 glass-card border-b border-[#2A2D35]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-amber flex items-center justify-center font-bold text-lg text-[#0B0D14]">G</div>
              <span className="font-bold text-lg tracking-tight">GRASS</span>
              <span className="hidden lg:inline text-xs text-muted-foreground ml-1">Global Recycling & Scrap Syndicate</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
                <Globe className="h-3.5 w-3.5 text-amber-500" />
                <span>International Trading</span>
              </div>
              <Button
                onClick={() => { store.setAuthView('login'); store.setAuthModalOpen(true); }}
                variant="outline"
                className="border-amber-500/30 text-amber-500 hover:bg-amber-500/10 text-sm"
              >
                <LogIn className="h-4 w-4 mr-1.5" /> Sign In
              </Button>
              <Button
                onClick={() => { store.setAuthView('signup'); store.setAuthModalOpen(true); }}
                className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm"
              >
                <UserPlus className="h-4 w-4 mr-1.5" /> Sign Up
              </Button>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="relative min-h-screen flex items-center overflow-hidden">
          <HeroScene />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D14]/30 via-[#0B0D14]/60 to-[#0B0D14]" />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 w-full">
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="max-w-3xl">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-sm font-medium mb-6">
                  <Globe className="h-4 w-4" /> International Real-Time Scrap Trading
                </span>
              </motion.div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6">
                Transform Your<br />
                <span className="text-gradient-amber">Scrap Business</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed">
                GRASS connects recyclers, traders, and industries across the globe. Buy & sell scrap, register industries, find land, and get loans — all in one powerful platform.
              </p>
              <div className="flex flex-wrap gap-4 mb-12">
                <Button
                  onClick={() => { store.setAuthView('signup'); store.setAuthModalOpen(true); }}
                  className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 font-semibold h-12 px-8 text-base"
                >
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  onClick={() => document.getElementById('marketplace')?.scrollIntoView({ behavior: 'smooth' })}
                  variant="outline"
                  className="border-[#2A2D35] text-foreground hover:bg-white/5 h-12 px-8 text-base"
                >
                  Browse Marketplace
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Active Listings', value: store.listings.length + '+', icon: Store },
                  { label: 'Industries', value: store.industries.length + '+', icon: Factory },
                  { label: 'Land Parcels', value: store.lands.length + '+', icon: MapPin },
                  { label: 'Countries', value: '6+', icon: Globe },
                ].map((stat) => (
                  <div key={stat.label} className="glass-card rounded-xl p-4">
                    <stat.icon className="h-5 w-5 text-amber-500 mb-2" />
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">One platform for all your scrap industry needs — from trading to financing.</p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Store, title: 'Scrap Marketplace', desc: 'Buy & sell metal, plastic, paper, and e-waste with verified traders across 6+ countries.' },
                { icon: Factory, title: 'Industry Registration', desc: 'Register your recycling, manufacturing, or trading business with GST verification.' },
                { icon: MapPin, title: 'Land & Warehouse', desc: 'Find or list scrap yards, warehouses, and open plots for your operations.' },
                { icon: Landmark, title: 'Business Loans', desc: 'Apply for loans with flexible tenure — from 6 to 48 months for your scrap business.' },
                { icon: MessageSquare, title: 'Real-Time Messaging', desc: 'Contact sellers directly with delivery confirmation — sent, delivered, read.' },
                { icon: Bot, title: 'AI Assistant', desc: 'Get instant help with scrap prices, trading insights, and market trends from GRASS AI.' },
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-2xl p-6 hover:border-amber-500/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4 group-hover:bg-amber-500/20 transition-colors">
                    <feature.icon className="h-6 w-6 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Marketplace Preview */}
        <section id="marketplace" className="py-20 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Live Marketplace</h2>
              <p className="text-muted-foreground">Current scrap listings from verified international traders</p>
            </motion.div>

            {/* Currency selector */}
            <div className="flex justify-center mb-8">
              <div className="glass-card rounded-xl p-1 flex gap-1 flex-wrap justify-center">
                {Object.entries(CURRENCY_MAP).map(([code, info]) => (
                  <button
                    key={code}
                    onClick={() => setDisplayCurrency(code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      displayCurrency === code ? 'bg-gradient-amber text-[#0B0D14]' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {info.symbol} {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {store.listings.slice(0, 8).map((listing, i) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-xl overflow-hidden border border-[#2A2D35] hover:border-amber-500/40 transition-all group flex flex-col"
                  style={{ background: '#15171C' }}
                >
                  <div className="relative h-40 bg-[#1B1E24] overflow-hidden">
                    {listing.image ? (
                      <img src={listing.image} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-[#1B1E24] flex items-center justify-center">
                        <Store className="h-12 w-12 text-amber-500/30" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3"><TypeBadge type={listing.type} /></div>
                    <div className="absolute bottom-3 right-3">
                      <Badge variant="outline" className="bg-[#0B0D14]/70 text-muted-foreground text-[10px] border-[#2A2D35]">{listing.category}</Badge>
                    </div>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h4 className="font-semibold text-sm truncate mb-2">{listing.title}</h4>
                    <p className="text-xl font-bold text-amber-500 mb-1">
                      {formatPrice(listing.price, displayCurrency)}
                      <span className="text-xs text-muted-foreground font-normal">/{listing.unit}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mb-4 mt-auto flex items-center gap-1">
                      📍 {listing.location} | {listing.qty} {listing.unit}
                    </p>
                    <Button
                      onClick={() => {
                        if (!store.isAuthenticated) { store.setAuthModalOpen(true); store.setAuthView('login'); return; }
                        setContactListing(listing); setModalType('contact');
                      }}
                      className="w-full bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm h-9"
                    >
                      Contact Seller
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 relative z-10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card-glow rounded-3xl p-8 sm:p-12 text-center"
            >
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Trade?</h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join thousands of scrap traders and recyclers on the most powerful international trading platform.</p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button onClick={() => { store.setAuthView('signup'); store.setAuthModalOpen(true); }} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 font-semibold h-12 px-8 text-base">
                  Create Free Account <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button onClick={() => { store.setAuthView('login'); store.setAuthModalOpen(true); }} variant="outline" className="border-amber-500/30 text-amber-500 hover:bg-amber-500/10 h-12 px-8 text-base">
                  Sign In
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#2A2D35] py-8 mt-auto relative z-10" style={{ background: '#0B0D14' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-amber flex items-center justify-center font-bold text-[#0B0D14]">G</div>
                  <span className="font-bold">GRASS</span>
                </div>
                <p className="text-sm text-muted-foreground">Global Recycling & Scrap Syndicate — the international platform for scrap trading.</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-3">Platform</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><Store className="h-3.5 w-3.5" /> Marketplace</li>
                  <li className="flex items-center gap-2"><Factory className="h-3.5 w-3.5" /> Industries</li>
                  <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Lands</li>
                  <li className="flex items-center gap-2"><Landmark className="h-3.5 w-3.5" /> Loans</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-3">Countries</h4>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(COUNTRY_FLAGS).map(([code, flag]) => (
                    <span key={code} className="text-lg" title={code}>{flag}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="border-t border-[#2A2D35] pt-6 flex flex-col sm:flex-row justify-between items-center gap-2">
              <p className="text-xs text-muted-foreground">© 2024 GRASS Platform. All rights reserved.</p>
              <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Shield className="h-3 w-3 text-amber-500" /> Secure</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="h-3 w-3 text-amber-500" /> Real-Time</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3 text-amber-500" /> International</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Auth Modal */}
        <Dialog open={store.authModalOpen} onOpenChange={store.setAuthModalOpen}>
          <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-amber flex items-center justify-center font-bold text-lg text-[#0B0D14]">G</div>
                <div>
                  <span className="text-gradient-amber">{store.authView === 'login' ? 'Welcome Back' : 'Join GRASS'}</span>
                  <p className="text-xs text-muted-foreground font-normal">Global Recycling & Scrap Syndicate</p>
                </div>
              </DialogTitle>
            </DialogHeader>

            {/* Auth Tabs */}
            <div className="flex mb-4 bg-[#0B0D14] rounded-xl p-1">
              <button
                onClick={() => { store.setAuthView('login'); setAuthError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                  store.authView === 'login' ? 'bg-gradient-amber text-[#0B0D14]' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LogIn className="h-4 w-4" /> Sign In
              </button>
              <button
                onClick={() => { store.setAuthView('signup'); setAuthError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                  store.authView === 'signup' ? 'bg-gradient-amber text-[#0B0D14]' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <UserPlus className="h-4 w-4" /> Sign Up
              </button>
            </div>

            {authError && (
              <div className="mb-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" /> {authError}
              </div>
            )}

            <AnimatePresence mode="wait">
              {store.authView === 'login' ? (
                <motion.div key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-3">
                  <div>
                    <Label className="text-muted-foreground text-xs">Email</Label>
                    <Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="your@email.com" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Password</Label>
                    <Input type="password" className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Enter password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleLogin()} />
                  </div>
                  <Button onClick={handleLogin} disabled={authLoading} className="w-full bg-gradient-amber text-[#0B0D14] hover:opacity-90 font-semibold h-11">
                    {authLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <LogIn className="h-4 w-4 mr-2" />} Sign In
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">Demo: <span className="text-amber-500">rajesh@metals.com</span> / <span className="text-amber-500">demo123</span></p>
                </motion.div>
              ) : (
                <motion.div key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
                  <div>
                    <Label className="text-muted-foreground text-xs">Full Name *</Label>
                    <Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Your full name" value={signupName} onChange={(e) => setSignupName(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Company</Label>
                    <Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Company name" value={signupCompany} onChange={(e) => setSignupCompany(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Email *</Label>
                    <Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="your@email.com" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Password *</Label>
                    <Input type="password" className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Create a password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Country</Label>
                    <select className="mt-1 w-full bg-[#0B0D14] border border-[#2A2D35] rounded-md px-3 py-2 text-sm text-foreground focus:border-amber-500 outline-none" value={signupCountry} onChange={(e) => setSignupCountry(e.target.value)}>
                      <option value="IN">🇮🇳 India</option><option value="AE">🇦🇪 UAE</option><option value="SG">🇸🇬 Singapore</option>
                      <option value="GB">🇬🇧 United Kingdom</option><option value="ZA">🇿🇦 South Africa</option><option value="US">🇺🇸 United States</option>
                    </select>
                  </div>
                  <Button onClick={handleSignup} disabled={authLoading} className="w-full bg-gradient-amber text-[#0B0D14] hover:opacity-90 font-semibold h-11">
                    {authLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />} Create Account
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </DialogContent>
        </Dialog>

        {/* Contact Seller Modal (for non-authenticated users) */}
        <Dialog open={modalType === 'contact' && !store.isAuthenticated} onOpenChange={(open) => { if (!open) { setModalType(null); setContactListing(null); setFormData({}); } }}>
          <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-gradient-amber">Contact Seller</DialogTitle>
              <DialogDescription className="text-muted-foreground">Regarding: <strong className="text-foreground">{contactListing?.title}</strong></DialogDescription>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <div><Label className="text-muted-foreground text-xs">Your Name *</Label><Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Enter your name" value={formData.name || ''} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
              <div><Label className="text-muted-foreground text-xs">Your Email *</Label><Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="your@email.com" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
              <div><Label className="text-muted-foreground text-xs">Message *</Label><textarea className="w-full bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none resize-none" rows={3} placeholder="Your message..." value={formData.message || ''} onChange={(e) => setFormData({ ...formData, message: e.target.value })} /></div>
            </div>
            <DialogFooter><Button onClick={handleContactSeller} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Send className="mr-2 h-4 w-4" /> Send Message</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // ==================== DASHBOARD (AUTHENTICATED) ====================
  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D14]">
      <div className="grass-bg" />
      <div className="grass-bg-overlay" />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-card border-b border-[#2A2D35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-amber flex items-center justify-center font-bold text-lg text-[#0B0D14]">G</div>
            <span className="font-bold text-lg tracking-tight">GRASS</span>
            <span className="hidden lg:inline text-xs text-muted-foreground ml-1">Global Recycling & Scrap Syndicate</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <select className="hidden sm:block bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-2 py-1.5 text-xs text-foreground focus:border-amber-500 outline-none" value={displayCurrency} onChange={(e) => setDisplayCurrency(e.target.value)}>
              {Object.entries(CURRENCY_MAP).map(([code, info]) => (<option key={code} value={code}>{info.symbol} {code}</option>))}
            </select>
            <button onClick={() => store.setActiveTab('messages')} className="relative p-2 rounded-lg hover:bg-[#1B1E24] transition-colors">
              <Bell className="h-5 w-5 text-muted-foreground" />
              {store.unreadCount > 0 && <span className="notif-badge">{store.unreadCount}</span>}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-amber flex items-center justify-center text-sm font-bold text-[#0B0D14]">{store.currentUser?.name[0]}</div>
              <div className="hidden md:block">
                <p className="text-sm font-medium leading-tight">{store.currentUser?.name}</p>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                  {COUNTRY_FLAGS[store.currentUser?.country || 'IN']} {store.currentUser?.email}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-red-400 hover:bg-red-500/10 gap-1.5">
              <LogOut className="h-4 w-4" /><span className="hidden sm:inline text-xs">Logout</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-[40vh] sm:min-h-[45vh] flex items-center overflow-hidden">
        <HeroScene />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D14]/40 via-[#0B0D14]/70 to-[#0B0D14]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-10 w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-medium mb-4">
              <Globe className="h-3 w-3" /> International Real-Time Trading
            </span>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight mb-4">
              Your Scrap <span className="text-gradient-amber">Control Center</span>
            </h1>
            <p className="text-base text-muted-foreground mb-6 max-w-lg leading-relaxed">
              Manage listings, industries, lands, loans, and messages — all with real-time international support.
            </p>
            <div className="flex flex-wrap gap-3 mb-5">
              {[
                { label: 'Listings', value: store.listings.length, icon: Store },
                { label: 'Industries', value: store.industries.length, icon: Factory },
                { label: 'Lands', value: store.lands.length, icon: MapPin },
                { label: 'Loans', value: store.loans.length, icon: Landmark },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0B0D14]/60 border border-[#2A2D35]">
                  <stat.icon className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-semibold">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => store.setActiveTab('listings')} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 font-semibold">
                Explore Marketplace <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={() => setModalType('post')} className="border-amber-500/30 text-amber-500 hover:bg-amber-500/10">
                <Plus className="mr-2 h-4 w-4" /> Post Listing
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Dashboard */}
      <section className="py-8 -mt-8 relative z-10 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="glass-card-glow rounded-2xl p-4 sm:p-6 md:p-8">
            <Tabs value={store.activeTab} onValueChange={store.setActiveTab}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 border-b border-[#2A2D35] pb-4">
                <TabsList className="bg-[#1B1E24] flex-wrap h-auto p-1 gap-1">
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id} className="data-[state=active]:bg-amber-500/10 data-[state=active]:text-amber-500 data-[state=active]:border-amber-500/20 border border-transparent text-muted-foreground text-xs sm:text-sm px-3 py-2">
                      <tab.icon className="h-4 w-4 mr-1.5" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      <span className="sm:hidden">{tab.label.slice(0, 5)}</span>
                      {tab.id === 'messages' && store.unreadCount > 0 && (
                        <Badge className="ml-1.5 bg-red-500 text-white text-[10px] px-1.5 py-0">{store.unreadCount}</Badge>
                      )}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div className="flex gap-2">
                  {store.activeTab === 'listings' && <Button onClick={() => setModalType('post')} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm"><Plus className="mr-1.5 h-4 w-4" /> Post Listing</Button>}
                  {store.activeTab === 'industries' && <Button onClick={() => setModalType('industry')} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm"><Plus className="mr-1.5 h-4 w-4" /> Register</Button>}
                  {store.activeTab === 'lands' && <Button onClick={() => setModalType('land')} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm"><Plus className="mr-1.5 h-4 w-4" /> Register</Button>}
                  {store.activeTab === 'loans' && <Button onClick={() => setModalType('loan')} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm"><Plus className="mr-1.5 h-4 w-4" /> Apply</Button>}
                </div>
              </div>

              {/* Listings Tab */}
              <TabsContent value="listings">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  {store.listings.map((listing, i) => (
                    <motion.div key={listing.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl overflow-hidden border border-[#2A2D35] hover:border-amber-500/40 transition-all group flex flex-col" style={{ background: '#15171C' }}>
                      <div className="relative h-40 bg-[#1B1E24] overflow-hidden">
                        {listing.image ? (
                          <img src={listing.image} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-[#1B1E24] flex items-center justify-center"><Store className="h-12 w-12 text-amber-500/30" /></div>
                        )}
                        <div className="absolute top-3 left-3"><TypeBadge type={listing.type} /></div>
                        {listing.seller?.email === store.currentUser?.email && <div className="absolute top-3 right-3"><Badge className="bg-amber-500 text-[#0B0D14] text-[10px] font-bold">Your Listing</Badge></div>}
                        <div className="absolute bottom-3 right-3"><Badge variant="outline" className="bg-[#0B0D14]/70 text-muted-foreground text-[10px] border-[#2A2D35]">{listing.category}</Badge></div>
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <h4 className="font-semibold text-sm truncate mb-2">{listing.title}</h4>
                        <p className="text-xl font-bold text-amber-500 mb-3">
                          {formatPrice(listing.price, displayCurrency)}<span className="text-xs text-muted-foreground font-normal">/{listing.unit}</span>
                        </p>
                        <p className="text-xs text-muted-foreground mb-4 mt-auto flex items-center gap-1">📍 {listing.location} | {listing.qty} {listing.unit}</p>
                        <Button onClick={() => { setContactListing(listing); setModalType('contact'); }} className="w-full bg-gradient-amber text-[#0B0D14] hover:opacity-90 text-sm h-9">Contact Seller</Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              {/* Industries Tab */}
              <TabsContent value="industries">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {store.industries.map((ind, i) => (
                    <motion.div key={ind.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl overflow-hidden border border-[#2A2D35] hover:border-amber-500/40 transition-all group" style={{ background: '#15171C' }}>
                      <div className="relative h-32 bg-[#1B1E24] overflow-hidden">
                        {ind.image ? (
                          <img src={ind.image} alt={ind.company} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-[#1B1E24] flex items-center justify-center"><Factory className="h-10 w-10 text-amber-500/30" /></div>
                        )}
                        <div className="absolute top-3 right-3"><StatusBadge status={ind.status} /></div>
                        <div className="absolute bottom-3 left-3"><Badge variant="outline" className="bg-[#0B0D14]/70 text-amber-500 text-[10px] border-amber-500/30">{ind.type}</Badge></div>
                      </div>
                      <div className="p-4">
                        <h4 className="font-semibold mb-1">{ind.company}</h4>
                        <p className="text-xs text-muted-foreground font-mono mb-2">GST: {ind.gst}</p>
                        {ind.owner?.name && <p className="text-xs text-muted-foreground">👤 {ind.owner.name}</p>}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              {/* Lands Tab */}
              <TabsContent value="lands">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                  {store.lands.map((land, i) => (
                    <motion.div key={land.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl overflow-hidden border border-[#2A2D35] hover:border-amber-500/40 transition-all group flex flex-col" style={{ background: '#15171C' }}>
                      <div className="relative h-36 bg-[#1B1E24] overflow-hidden">
                        {land.image ? (
                          <img src={land.image} alt={land.area} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/20 to-[#1B1E24] flex items-center justify-center"><MapPin className="h-10 w-10 text-amber-500/30" /></div>
                        )}
                        <div className="absolute top-3 right-3"><StatusBadge status={land.status} /></div>
                        <div className="absolute bottom-3 left-3"><Badge variant="outline" className="bg-[#0B0D14]/70 text-amber-500 text-[10px] border-amber-500/30">{land.usage}</Badge></div>
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <h4 className="font-semibold text-lg mb-1">{land.area}</h4>
                        <p className="text-sm text-muted-foreground mb-3">📐 {land.size.toLocaleString()} sq ft</p>
                        <div className="flex justify-between items-center border-t border-[#2A2D35] pt-3 mt-auto">
                          <div>
                            <p className="font-bold text-xl text-amber-500">{formatPrice(land.rent, displayCurrency)}</p>
                            <p className="text-xs text-muted-foreground">/month</p>
                          </div>
                          {land.owner?.name && <p className="text-xs text-muted-foreground">👤 {land.owner.name}</p>}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              {/* Loans Tab */}
              <TabsContent value="loans">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                  {store.loans.map((loan, i) => {
                    const progress = loan.status === 'Disbursed' ? 100 : loan.status === 'Approved' ? 75 : loan.status === 'Rejected' ? 100 : 30;
                    return (
                      <motion.div key={loan.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl p-6 border border-[#2A2D35] hover:border-amber-500/40 transition-all" style={{ background: '#15171C' }}>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="text-xs uppercase text-muted-foreground">Loan Amount</p>
                            <p className="font-bold text-3xl mt-1">{formatPrice(loan.amount, displayCurrency)}</p>
                          </div>
                          <StatusBadge status={loan.status} />
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground mb-4">
                          <span>⏱ {loan.tenure}</span><span>📅 {loan.date}</span>
                        </div>
                        {loan.applicant?.name && <p className="text-xs text-muted-foreground mb-3">👤 {loan.applicant.name}</p>}
                        <Progress value={progress} className={`h-2 ${loan.status === 'Rejected' ? '[&>div]:bg-red-500' : '[&>div]:bg-gradient-amber'}`} />
                      </motion.div>
                    );
                  })}
                </div>
              </TabsContent>

              {/* Messages Tab */}
              <TabsContent value="messages">
                <div className="space-y-3">
                  {store.messages.length === 0 ? (
                    <div className="text-center py-16 text-muted-foreground">
                      <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-30" />
                      <p>No messages yet. Contact a seller from the Marketplace to start a conversation.</p>
                    </div>
                  ) : (
                    store.messages.map((msg, i) => (
                      <motion.div key={msg.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} onClick={() => !msg.read && handleMarkRead(msg.id)} className={`rounded-xl p-5 flex gap-4 items-start cursor-pointer transition-all hover:border-amber-500/40 ${msg.read ? 'border border-[#2A2D35]' : 'border-2 border-amber-500 shadow-[0_0_20px_rgba(255,193,7,0.12)]'}`} style={{ background: '#15171C' }}>
                        <div className="w-10 h-10 rounded-full bg-gradient-amber flex items-center justify-center flex-shrink-0 text-sm font-bold text-[#0B0D14]">{msg.fromName[0]}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <h4 className="font-semibold text-sm truncate">{msg.fromName}<span className="text-muted-foreground font-normal"> regarding {msg.listingTitle}</span></h4>
                            <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">{new Date(msg.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{msg.text}</p>
                          {/* Delivery Status */}
                          <div className="flex items-center gap-3 mt-2">
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <CheckCircle className="h-3 w-3 text-green-500" /> Sent
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <CheckCircle className="h-3 w-3 text-green-500" /> Delivered
                            </span>
                            <span className={`flex items-center gap-1 text-[10px] ${msg.read ? 'text-amber-500' : 'text-muted-foreground'}`}>
                              <Eye className="h-3 w-3" /> {msg.read ? 'Read' : 'Unread'}
                            </span>
                          </div>
                        </div>
                        {!msg.read && <div className="w-3 h-3 rounded-full bg-amber-500 mt-2 flex-shrink-0 pulse-amber" />}
                      </motion.div>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2A2D35] py-6 mt-auto relative z-10" style={{ background: '#0B0D14' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-gradient-amber flex items-center justify-center text-xs font-bold text-[#0B0D14]">G</div>
            <span className="text-sm text-muted-foreground">GRASS — Global Recycling & Scrap Syndicate</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3 text-amber-500" /> Real-Time International</span>
            <p className="text-xs text-muted-foreground">© 2024 GRASS Platform</p>
          </div>
        </div>
      </footer>

      {/* AI Chatbot */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
        <AnimatePresence>
          {store.chatOpen ? (
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="glass-card-glow rounded-2xl overflow-hidden w-[340px] sm:w-[380px] max-h-[520px] flex flex-col">
              <div className="p-4 flex justify-between items-center border-b border-[#2A2D35]" style={{ background: 'rgba(255,193,7,0.05)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-amber flex items-center justify-center"><Bot className="h-4 w-4 text-[#0B0D14]" /></div>
                  <div><span className="font-semibold text-sm">GRASS AI</span><p className="text-[10px] text-amber-500">International Trading Assistant</p></div>
                </div>
                <button onClick={() => store.setChatOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
              </div>
              <ScrollArea className="flex-1 p-4 h-[340px]">
                <div className="space-y-3">
                  {store.chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-xl px-4 py-2 text-sm ${msg.from === 'user' ? 'bg-gradient-amber text-[#0B0D14]' : 'bg-[#1B1E24] text-foreground border border-[#2A2D35]'}`}>{msg.text}</div>
                    </div>
                  ))}
                  {store.chatLoading && (
                    <div className="flex justify-start">
                      <div className="rounded-xl px-4 py-2 bg-[#1B1E24] border border-[#2A2D35] flex gap-1">
                        <span className="typing-dot w-2 h-2 bg-amber-500 rounded-full inline-block" />
                        <span className="typing-dot w-2 h-2 bg-amber-500 rounded-full inline-block" />
                        <span className="typing-dot w-2 h-2 bg-amber-500 rounded-full inline-block" />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
              <div className="p-3 flex gap-2 border-t border-[#2A2D35]">
                <textarea ref={chatInputRef} className="flex-1 bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 outline-none resize-none" placeholder="Ask about prices, loans, trading..." rows={1} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }} />
                <Button onClick={handleSendChat} disabled={store.chatLoading} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90 h-9 w-9 p-0"><Send className="h-4 w-4" /></Button>
              </div>
            </motion.div>
          ) : (
            <motion.button initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} onClick={() => store.setChatOpen(true)} className="w-14 h-14 rounded-full bg-gradient-amber flex items-center justify-center shadow-lg hover:shadow-amber-500/30 transition-shadow">
              <Bot className="h-6 w-6 text-[#0B0D14]" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Dashboard Modals */}
      <Dialog open={modalType === 'contact'} onOpenChange={(open) => { if (!open) { setModalType(null); setContactListing(null); setFormData({}); } }}>
        <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-gradient-amber">Contact Seller</DialogTitle>
            <DialogDescription className="text-muted-foreground">Regarding: <strong className="text-foreground">{contactListing?.title}</strong></DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label className="text-muted-foreground text-xs">Your Name *</Label><Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Enter your name" value={formData.name || (store.currentUser?.name || '')} onChange={(e) => setFormData({ ...formData, name: e.target.value })} /></div>
            <div><Label className="text-muted-foreground text-xs">Your Email *</Label><Input className="mt-1 bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="your@email.com" value={formData.email || (store.currentUser?.email || '')} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></div>
            <div><Label className="text-muted-foreground text-xs">Message *</Label><textarea className="w-full bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none resize-none" rows={3} placeholder="Your message..." value={formData.message || ''} onChange={(e) => setFormData({ ...formData, message: e.target.value })} /></div>
          </div>
          <DialogFooter><Button onClick={handleContactSeller} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Send className="mr-2 h-4 w-4" /> Send Message</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalType === 'post'} onOpenChange={(open) => { if (!open) { setModalType(null); setFormData({}); } }}>
        <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-gradient-amber">Post Listing</DialogTitle><DialogDescription className="text-muted-foreground">Create a new marketplace listing</DialogDescription></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Listing Title *" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <select className="bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.type || 'SELL'} onChange={(e) => setFormData({ ...formData, type: e.target.value })}><option value="SELL">SELL</option><option value="BUY">BUY</option></select>
              <select className="bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.category || 'Metal'} onChange={(e) => setFormData({ ...formData, category: e.target.value })}><option value="Metal">Metal</option><option value="Plastic">Plastic</option><option value="Paper">Paper</option><option value="E-Waste">E-Waste</option></select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" type="number" placeholder="Price *" value={formData.price || ''} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
              <select className="bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.unit || 'MT'} onChange={(e) => setFormData({ ...formData, unit: e.target.value })}><option value="MT">MT</option><option value="Kg">Kg</option><option value="Ton">Ton</option></select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" type="number" placeholder="Quantity" value={formData.qty || ''} onChange={(e) => setFormData({ ...formData, qty: e.target.value })} />
              <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Location" value={formData.location || ''} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
            </div>
          </div>
          <DialogFooter><Button onClick={handleCreateListing} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Plus className="mr-2 h-4 w-4" /> Publish</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalType === 'industry'} onOpenChange={(open) => { if (!open) { setModalType(null); setFormData({}); } }}>
        <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-gradient-amber">Register Industry</DialogTitle><DialogDescription className="text-muted-foreground">Register your industry on GRASS</DialogDescription></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Company Name *" value={formData.company || ''} onChange={(e) => setFormData({ ...formData, company: e.target.value })} />
            <select className="w-full bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.industryType || 'Recycling'} onChange={(e) => setFormData({ ...formData, industryType: e.target.value })}><option value="Recycling">Recycling</option><option value="Manufacturing">Manufacturing</option><option value="Trading">Trading</option><option value="E-Waste">E-Waste</option></select>
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="GST Number *" value={formData.gst || ''} onChange={(e) => setFormData({ ...formData, gst: e.target.value })} />
          </div>
          <DialogFooter><Button onClick={handleCreateIndustry} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Plus className="mr-2 h-4 w-4" /> Register</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalType === 'land'} onOpenChange={(open) => { if (!open) { setModalType(null); setFormData({}); } }}>
        <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-gradient-amber">Register Land</DialogTitle><DialogDescription className="text-muted-foreground">List your land on GRASS</DialogDescription></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" placeholder="Area / Location *" value={formData.area || ''} onChange={(e) => setFormData({ ...formData, area: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" type="number" placeholder="Size (sq ft)" value={formData.size || ''} onChange={(e) => setFormData({ ...formData, size: e.target.value })} />
              <select className="bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.usage || 'Scrap Yard'} onChange={(e) => setFormData({ ...formData, usage: e.target.value })}><option value="Scrap Yard">Scrap Yard</option><option value="Warehouse">Warehouse</option><option value="Open Plot">Open Plot</option><option value="Processing">Processing</option></select>
            </div>
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" type="number" placeholder="Monthly Rent *" value={formData.rent || ''} onChange={(e) => setFormData({ ...formData, rent: e.target.value })} />
          </div>
          <DialogFooter><Button onClick={handleCreateLand} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Plus className="mr-2 h-4 w-4" /> Register</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={modalType === 'loan'} onOpenChange={(open) => { if (!open) { setModalType(null); setFormData({}); } }}>
        <DialogContent className="bg-[#15171C] border-[#2A2D35] text-foreground sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-gradient-amber">Apply for Loan</DialogTitle><DialogDescription className="text-muted-foreground">Submit a loan application</DialogDescription></DialogHeader>
          <div className="space-y-3 mt-2">
            <Input className="bg-[#0B0D14] border-[#2A2D35] focus:border-amber-500" type="number" placeholder="Loan Amount *" value={formData.amount || ''} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
            <select className="w-full bg-[#0B0D14] border border-[#2A2D35] rounded-lg px-3 py-2.5 text-sm text-foreground focus:border-amber-500 outline-none" value={formData.tenure || '24 months'} onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}><option value="6 months">6 months</option><option value="12 months">12 months</option><option value="24 months">24 months</option><option value="36 months">36 months</option><option value="48 months">48 months</option></select>
          </div>
          <DialogFooter><Button onClick={handleCreateLoan} className="bg-gradient-amber text-[#0B0D14] hover:opacity-90"><Plus className="mr-2 h-4 w-4" /> Apply</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
