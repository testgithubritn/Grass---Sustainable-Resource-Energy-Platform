import { create } from 'zustand';

export interface User {
  id: string;
  email: string;
  name: string;
  company?: string | null;
  role: string;
  country: string;
  currency: string;
  avatar?: string | null;
}

export interface Listing {
  id: string;
  title: string;
  type: string;
  category: string;
  price: number;
  unit: string;
  qty: number;
  location: string;
  image?: string | null;
  sellerId: string;
  seller?: { name: string; email: string; company: string };
  createdAt: string;
}

export interface Industry {
  id: string;
  company: string;
  type: string;
  gst: string;
  status: string;
  image?: string | null;
  ownerId: string;
  owner?: { name: string; email: string };
  createdAt: string;
}

export interface Land {
  id: string;
  area: string;
  size: number;
  usage: string;
  rent: number;
  status: string;
  image?: string | null;
  ownerId: string;
  owner?: { name: string; email: string };
  createdAt: string;
}

export interface Loan {
  id: string;
  amount: number;
  tenure: string;
  status: string;
  date: string;
  applicantId: string;
  applicant?: { name: string; email: string };
  createdAt: string;
}

export interface Message {
  id: string;
  fromName: string;
  fromEmail: string;
  toEmail: string;
  listingTitle?: string | null;
  text: string;
  read: boolean;
  deliveryStatus?: string;
  createdAt: string;
}

export interface ChatMessage {
  from: 'user' | 'bot';
  text: string;
}

interface GrassState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  authView: 'login' | 'signup';

  // Data
  listings: Listing[];
  industries: Industry[];
  lands: Land[];
  loans: Loan[];
  messages: Message[];

  // UI State
  activeTab: string;
  chatOpen: boolean;
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  unreadCount: number;
  authModalOpen: boolean;

  // Loading
  loading: boolean;

  // Actions - Auth
  setAuthView: (view: 'login' | 'signup') => void;
  login: (user: User) => void;
  logout: () => void;
  setAuthModalOpen: (open: boolean) => void;

  // Actions - Data
  setListings: (listings: Listing[]) => void;
  addListing: (listing: Listing) => void;
  setIndustries: (industries: Industry[]) => void;
  addIndustry: (industry: Industry) => void;
  setLands: (lands: Land[]) => void;
  addLand: (land: Land) => void;
  setLoans: (loans: Loan[]) => void;
  addLoan: (loan: Loan) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  markMessageRead: (id: string) => void;

  // Actions - UI
  setActiveTab: (tab: string) => void;
  setChatOpen: (open: boolean) => void;
  addChatMessage: (msg: ChatMessage) => void;
  setChatLoading: (loading: boolean) => void;
  setUnreadCount: (count: number) => void;
  incrementUnread: () => void;
  setLoading: (loading: boolean) => void;
}

export const useGrassStore = create<GrassState>((set) => ({
  currentUser: null,
  isAuthenticated: false,
  authView: 'login',

  listings: [],
  industries: [],
  lands: [],
  loans: [],
  messages: [],
  activeTab: 'listings',
  chatOpen: false,
  chatMessages: [{ from: 'bot', text: '🌍 Welcome to GRASS AI! I can help you with scrap prices, international trading, loans, lands, and marketplace listings. Ask me anything!' }],
  chatLoading: false,
  unreadCount: 0,
  authModalOpen: false,
  loading: false,

  setAuthView: (view) => set({ authView: view }),
  login: (user) => set({ currentUser: user, isAuthenticated: true, authModalOpen: false }),
  logout: () => set({
    currentUser: null,
    isAuthenticated: false,
    authView: 'login',
    messages: [],
    unreadCount: 0,
  }),
  setAuthModalOpen: (open) => set({ authModalOpen: open }),

  setListings: (listings) => set({ listings }),
  addListing: (listing) => set((s) => ({ listings: [listing, ...s.listings] })),
  setIndustries: (industries) => set({ industries }),
  addIndustry: (industry) => set((s) => ({ industries: [industry, ...s.industries] })),
  setLands: (lands) => set({ lands }),
  addLand: (land) => set((s) => ({ lands: [land, ...s.lands] })),
  setLoans: (loans) => set({ loans }),
  addLoan: (loan) => set((s) => ({ loans: [loan, ...s.loans] })),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((s) => {
    const newMessages = [message, ...s.messages];
    const unread = newMessages.filter(m => !m.read).length;
    return { messages: newMessages, unreadCount: unread };
  }),
  markMessageRead: (id) => set((s) => {
    const newMessages = s.messages.map(m => m.id === id ? { ...m, read: true } : m);
    const unread = newMessages.filter(m => !m.read).length;
    return { messages: newMessages, unreadCount: unread };
  }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setChatOpen: (open) => set({ chatOpen: open }),
  addChatMessage: (msg) => set((s) => ({ chatMessages: [...s.chatMessages, msg] })),
  setChatLoading: (loading) => set({ chatLoading: loading }),
  setUnreadCount: (count) => set({ unreadCount: count }),
  incrementUnread: () => set((s) => ({ unreadCount: s.unreadCount + 1 })),
  setLoading: (loading) => set({ loading }),
}));
