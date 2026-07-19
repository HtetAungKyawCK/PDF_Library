import { createClient } from '@supabase/supabase-js';
import { Book, UserProfile, Transaction, Review } from './types';

// Read Supabase configurations
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

// Check if actual Supabase configurations are provided (and not placeholders)
export const isSupabaseConfigured = (() => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (
    supabaseUrl === "https://your-supabase-project.supabase.co" || 
    supabaseAnonKey === "your-supabase-anon-key"
  ) return false;
  try {
    const url = new URL(supabaseUrl);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (e) {
    return false;
  }
})();

// Initialize Supabase if configured
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ==========================================
// SEED DATA FOR LOCAL / FALLBACK DATABASE
// ==========================================
const DEFAULT_BOOKS: Book[] = [
  {
    id: 'book-1',
    title: 'မိုးကုတ်မိုးဦးနှင့် အခြားဝတ္ထုတိုများ',
    author: 'မင်းသိင်္ခ',
    description: 'ဆရာကြီးမင်းသိင်္ခ၏ လူကြိုက်များလှသော ဘဝသရုပ်ဖော်နှင့် ဟာသဝတ္ထုတိုများ စုစည်းမှု။ လူ့သဘာဝကို ဟာသနှောကာ သရုပ်ဖော်ထားပြီး ဖတ်ရှုသူများအား အတွေးအမြင်သစ်များ ပေးစွမ်းနိုင်သော စာအုပ်ကောင်းတအုပ်ဖြစ်ပါသည်။',
    cover_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'classic_min_theinkha.pdf',
    category: 'စာပေအနုပညာ',
    price: 0,
    rent_price: 0,
    is_for_sale: false,
    is_for_rent: false,
    pages: 145,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.8,
    total_reviews: 12,
    created_at: '2026-01-01T00:00:00Z'
  },
  {
    id: 'book-2',
    title: 'စနစ်တကျ HTML, CSS နှင့် JavaScript ရေးသားနည်း',
    author: 'ကျော်သူရ',
    description: 'ခေတ်မီဝဘ်ဆိုက်များ ကိုယ်တိုင်ဖန်တီးနိုင်ရန်အတွက် အခြေခံမှစတင်ကာ စနစ်တကျ သင်ကြားပေးမည့် နည်းပညာစာအုပ် ဖြစ်သည်။ လက်တွေ့ပရောဂျက်များစွာ ပါဝင်ပြီး Frontend Developer တဦးဖြစ်ချင်သူများ မဖတ်မဖြစ် ဖတ်ရှုရမည့် စာအုပ်ဖြစ်သည်။',
    cover_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'web_development_guide.pdf',
    category: 'နည်းပညာ',
    price: 8500,
    rent_price: 1500,
    is_for_sale: true,
    is_for_rent: true,
    pages: 320,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.5,
    total_reviews: 8,
    created_at: '2026-02-15T00:00:00Z'
  },
  {
    id: 'book-3',
    title: 'မြန်မာ့သမိုင်းနှင့် ခေတ်သစ်နိုင်ငံရေးခရီး',
    author: 'ဒေါက်တာအောင်ခင်',
    description: 'မြန်မာနိုင်ငံ၏ သမိုင်းကြောင်းအလှည့်အပြောင်းများ၊ နိုင်ငံရေးသမိုင်း နောက်ခံကားချပ်များနှင့် ခေတ်သစ်ဖွံ့ဖြိုးတိုးတက်မှုဆိုင်ရာ စိန်ခေါ်မှုများကို ဓမ္မဓိဋ္ဌာန်ကျကျ တင်ပြဆန်းစစ်ထားသော သမိုင်းသုတေသနစာအုပ်ကောင်း ဖြစ်ပါသည်။',
    cover_url: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'myanmar_history.pdf',
    category: 'သမိုင်းနှင့်နိုင်ငံရေး',
    price: 12000,
    rent_price: 2500,
    is_for_sale: true,
    is_for_rent: true,
    pages: 410,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.9,
    total_reviews: 15,
    created_at: '2026-03-10T00:00:00Z'
  },
  {
    id: 'book-4',
    title: 'လူငယ်များအတွက် စီးပွားရေးလုပ်ငန်းစတင်ခြင်းနှင့် စီမံခန့်ခွဲမှု',
    author: 'ဦးစိုးမင်းဦး (MBA)',
    description: 'ကိုယ်ပိုင်လုပ်ငန်း စတင်ချင်သော လူငယ်များအတွက် လုပ်ငန်းအကြံဉာဏ်ရှာဖွေခြင်း၊ ငွေကြေးစီမံခန့်ခွဲခြင်း၊ Marketing ဗျူဟာများ ချမှတ်ခြင်းနှင့် အန္တရာယ်များကို စနစ်တကျ ကာကွယ်ခြင်းဆိုင်ရာ လက်တွေ့ကျ လမ်းညွှန်ချက်များ ပါဝင်ပါသည်။',
    cover_url: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'business_starter.pdf',
    category: 'စီးပွားရေး',
    price: 6500,
    rent_price: 1000,
    is_for_sale: true,
    is_for_rent: true,
    pages: 204,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.2,
    total_reviews: 5,
    created_at: '2026-04-05T00:00:00Z'
  },
  {
    id: 'book-5',
    title: 'နေ့စဥ်သုံး အင်္ဂလိပ်စကားပြောနှင့် ဝါကျတည်ဆောက်ပုံ',
    author: 'ဆရာမနန်းဦးမေ',
    description: 'နေ့စဥ်လူမှုဘဝ၊ လုပ်ငန်းခွင်နှင့် ခရီးသွားလာရာတွင် တိုက်ရိုက်အသုံးချနိုင်မည့် အင်္ဂလိပ်စကားပြော Patterns များနှင့် အလွယ်တကူ စကားပြောတတ်စေရန် သင်ကြားပေးသည့် လက်တွေ့အသုံးချ စာအုပ်ဖြစ်သည်။',
    cover_url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'english_speaking.pdf',
    category: 'ဘာသာစကား',
    price: 4500,
    rent_price: 800,
    is_for_sale: true,
    is_for_rent: true,
    pages: 185,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.6,
    total_reviews: 10,
    created_at: '2026-05-20T00:00:00Z'
  },
  {
    id: 'book-6',
    title: 'ကမ္ဘာကျော်ကလေးပုံပြင်များနှင့် အတွေးအခေါ်ဖွံ့ဖြိုးမှု',
    author: 'စုစုလှိုင်',
    description: 'ကလေးငယ်များ၏ အကျင့်စာရိတ္တ ကောင်းမွန်စေရန်နှင့် တီထွင်ဖန်တီးနိုင်မှု အတွေးအခေါ်များကို လှုံ့ဆော်ပေးမည့် သရုပ်ဖော်ပုံပြင်ကောင်းများ။ ရောင်စုံရုပ်ပုံများစွာဖြင့် စိတ်ဝင်စားဖွယ် ဖန်တီးထားပါသည်။',
    cover_url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=600&auto=format&fit=crop',
    pdf_url: 'kids_stories.pdf',
    category: 'ကလေးစာပေ',
    price: 0,
    rent_price: 0,
    is_for_sale: false,
    is_for_rent: false,
    pages: 88,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 4.7,
    total_reviews: 6,
    created_at: '2026-06-12T00:00:00Z'
  },
  {
    id: 'book-vibe-coding',
    title: 'Vibe Coding',
    author: 'AI Studio Builder',
    description: 'AI Coding Agent နှင့်အတူ စိတ်အပန်းဖြေရင်း ကိုယ်တိုင် ဝဘ်ဆိုက်နှင့် ဆော့ဖ်ဝဲလ်များကို ပျော်ရွှင်စွာ ဖန်တီးတည်ဆောက်နည်း လမ်းညွှန်ချက်။',
    cover_url: 'https://hcyzorkvqdsurkalyjvs.supabase.co/storage/v1/object/public/Images/vibe%20coding.png',
    pdf_url: 'https://hcyzorkvqdsurkalyjvs.supabase.co/storage/v1/object/public/pdf%20books/vibe-coding-book.pdf',
    category: 'နည်းပညာ',
    price: 0,
    rent_price: 0,
    is_for_sale: false,
    is_for_rent: false,
    pages: 120,
    owner_id: 'system',
    owner_name: 'Library Admin',
    rating: 5.0,
    total_reviews: 1,
    created_at: '2026-07-19T00:00:00Z'
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-vibe-coding',
    book_id: 'book-vibe-coding',
    user_id: 'user-demo',
    user_name: 'မျိုးမင်းခန့်',
    rating: 5,
    comment: 'ဒီစာအုပ်က တကယ်ကို အံ့ဩဖို့ကောင်းပါတယ်။ AI နဲ့ vibe coding လုပ်ပြီး ကိုယ်ပိုင် website တွေကို လွယ်လွယ်ကူကူ ဖန်တီးနိုင်သွားပါပြီ!',
    created_at: '2026-07-19T02:00:00Z'
  },
  {
    id: 'rev-1',
    book_id: 'book-1',
    user_id: 'user-demo',
    user_name: 'အောင်ကိုကို',
    rating: 5,
    comment: 'ဆရာကြီးမင်းသိင်္ခရဲ့စာအုပ်တွေကတော့ ဘယ်တော့ဖတ်ဖတ် မရိုးနိုင်ဘူး။ အခုလို အလွယ်တကူ ဖတ်ရတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။',
    created_at: '2026-06-15T08:30:00Z'
  },
  {
    id: 'rev-2',
    book_id: 'book-2',
    user_id: 'user-demo',
    user_name: 'မေမြတ်နိုး',
    rating: 4,
    comment: 'ဝဘ်ဒီဇိုင်း လေ့လာချင်သူတွေအတွက် အရမ်းကောင်းတဲ့စာအုပ်ပဲ။ ရှင်းလင်းချက်တွေက ရိုးရှင်းပြီး နားလည်လွယ်တယ်။',
    created_at: '2026-06-20T10:15:00Z'
  }
];

// Local DB State Keys
const KEYS = {
  USER: 'pdf_lib_user',
  BOOKS: 'pdf_lib_books',
  TRANSACTIONS: 'pdf_lib_transactions',
  REVIEWS: 'pdf_lib_reviews'
};

// Ensure localStorage is seeded
const initLocalStorage = () => {
  if (typeof window === 'undefined') return;
  
  if (!localStorage.getItem(KEYS.BOOKS)) {
    localStorage.setItem(KEYS.BOOKS, JSON.stringify(DEFAULT_BOOKS));
  } else {
    try {
      const stored = localStorage.getItem(KEYS.BOOKS);
      if (stored) {
        const books = JSON.parse(stored) as Book[];
        if (!books.some(b => b.id === 'book-vibe-coding')) {
          const vibeBook = DEFAULT_BOOKS.find(b => b.id === 'book-vibe-coding');
          if (vibeBook) {
            books.unshift(vibeBook); // Prepend so it appears first!
            localStorage.setItem(KEYS.BOOKS, JSON.stringify(books));
          }
        }
      }
    } catch (e) {
      console.error('Error auto-syncing Vibe Coding book:', e);
    }
  }

  if (!localStorage.getItem(KEYS.REVIEWS)) {
    localStorage.setItem(KEYS.REVIEWS, JSON.stringify(DEFAULT_REVIEWS));
  } else {
    try {
      const stored = localStorage.getItem(KEYS.REVIEWS);
      if (stored) {
        const reviews = JSON.parse(stored) as Review[];
        if (!reviews.some(r => r.id === 'rev-vibe-coding')) {
          const vibeReview = DEFAULT_REVIEWS.find(r => r.id === 'rev-vibe-coding');
          if (vibeReview) {
            reviews.unshift(vibeReview);
            localStorage.setItem(KEYS.REVIEWS, JSON.stringify(reviews));
          }
        }
      }
    } catch (e) {
      console.error('Error auto-syncing Vibe Coding reviews:', e);
    }
  }

  if (!localStorage.getItem(KEYS.TRANSACTIONS)) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([]));
  }
};

initLocalStorage();

// ==========================================
// UNIFIED DATABASE ACTIONS (SUPABASE + LOCAL)
// ==========================================
export const db = {
  // Get currently logged-in user profile
  async getCurrentUser(): Promise<UserProfile | null> {
    if (isSupabaseConfigured && supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Fetch profile from supabase profiles table
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error || !profile) {
        // Create standard profile if missing in Supabase
        const newProfile: UserProfile = {
          id: user.id,
          email: user.email || '',
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'အမည်မသိစာဖတ်သူ',
          role: 'reader',
          balance: 20000, // Pre-fund virtual wallet for testing!
          created_at: new Date().toISOString()
        };
        await supabase.from('profiles').insert([newProfile]);
        return newProfile;
      }
      return profile as UserProfile;
    } else {
      const stored = localStorage.getItem(KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    }
  },

  // Log in or register a user
  async login(email: string, name: string, role: 'reader' | 'seller'): Promise<UserProfile> {
    if (isSupabaseConfigured && supabase) {
      // For Demo + Supabase integration, we can sign in with OTP or custom flow.
      // But to ensure standard behavior in development without forced email verification delays:
      // We do a mock signup or lookup first, and use standard auth or create a session.
      // Since standard supabase auth requires real email configs, we sign up or sign in.
      // We will implement an email + password sign up / login that auto-registers profiles.
      // Let's make it super easy: we sign up/in with a general credential or handle it.
      // For maximum stability, we create/update standard sessions.
      
      const password = 'TemporaryPassword123!';
      let authUser;
      
      // Try to sign in
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        // Try to sign up if sign in fails (likely doesn't exist)
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, role }
          }
        });

        if (signUpError) {
          throw new Error('Supabase Auth error: ' + signUpError.message);
        }
        authUser = signUpData.user;
      } else {
        authUser = signInData.user;
      }

      if (!authUser) throw new Error('လော့ဂ်အင်ဝင်ခြင်း မအောင်မြင်ပါ');

      // Create profile if not exist
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (!profile) {
        const newProfile: UserProfile = {
          id: authUser.id,
          email,
          name,
          role,
          balance: 20000, // Initial MMK pre-funded
          created_at: new Date().toISOString()
        };
        await supabase.from('profiles').insert([newProfile]);
        return newProfile;
      }

      return profile as UserProfile;
    } else {
      // Local demo login
      const dummyId = 'usr-' + Math.random().toString(36).substring(2, 9);
      const profile: UserProfile = {
        id: dummyId,
        email,
        name,
        role,
        balance: 30000, // 30,000 Kyats virtual pre-funded
        created_at: new Date().toISOString()
      };
      localStorage.setItem(KEYS.USER, JSON.stringify(profile));
      return profile;
    }
  },

  // Sign out user
  async logout(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem(KEYS.USER);
    }
  },

  // Deposit virtual money
  async depositMoney(amount: number): Promise<UserProfile> {
    const currentUser = await this.getCurrentUser();
    if (!currentUser) throw new Error('အကောင့်ဝင်ရန် လိုအပ်ပါသည်');

    const newBalance = currentUser.balance + amount;

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('profiles')
        .update({ balance: newBalance })
        .eq('id', currentUser.id);

      if (error) throw new Error(error.message);
      return { ...currentUser, balance: newBalance };
    } else {
      const updated = { ...currentUser, balance: newBalance };
      localStorage.setItem(KEYS.USER, JSON.stringify(updated));
      return updated;
    }
  },

  // Fetch all books
  async getBooks(): Promise<Book[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getBooks error, falling back:', error);
        return JSON.parse(localStorage.getItem(KEYS.BOOKS) || '[]');
      }
      return data as Book[];
    } else {
      return JSON.parse(localStorage.getItem(KEYS.BOOKS) || '[]');
    }
  },

  // Upload/Add a new book
  async uploadBook(bookData: Omit<Book, 'id' | 'rating' | 'total_reviews' | 'created_at' | 'owner_id' | 'owner_name'>): Promise<Book> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('အကောင့်ဝင်ရန် လိုအပ်ပါသည်');
    if (user.role !== 'seller' && user.role !== 'admin') {
      throw new Error('စာအုပ်ရောင်းချရန်အတွက် Seller အကောင့်ဖြစ်ရန် လိုအပ်ပါသည်');
    }

    const newBook: Book = {
      ...bookData,
      id: 'book-' + Math.random().toString(36).substring(2, 9),
      rating: 5.0,
      total_reviews: 0,
      created_at: new Date().toISOString(),
      owner_id: user.id,
      owner_name: user.name
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('books')
        .insert([newBook])
        .select()
        .single();

      if (error) throw new Error(error.message);
      return data as Book;
    } else {
      const books = await this.getBooks();
      books.unshift(newBook);
      localStorage.setItem(KEYS.BOOKS, JSON.stringify(books));
      return newBook;
    }
  },

  // Buy or rent a book
  async transactBook(bookId: string, type: 'buy' | 'rent', rentDays?: number): Promise<{ user: UserProfile, transaction: Transaction }> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('အကောင့်ဝင်ရန် လိုအပ်ပါသည်');

    // Get the book details
    const books = await this.getBooks();
    const book = books.find(b => b.id === bookId);
    if (!book) throw new Error('စာအုပ် ရှာမတွေ့ပါ');

    const cost = type === 'buy' ? book.price : (book.rent_price * (rentDays || 7) / 7);
    if (user.balance < cost) {
      throw new Error('ဝယ်ယူ/ငှားရမ်းရန် သင့်ပိုက်ဆံအိတ်ထဲတွင် ငွေအလုံအလောက်မရှိပါ (ငွေဖြည့်သွင်းပါ)');
    }

    // Check if user already bought/rented it
    const transactions = await this.getTransactions();
    const alreadyHas = transactions.some(t => {
      if (t.book_id !== bookId) return false;
      if (t.type === 'buy') return true; // permanently owned
      if (t.type === 'rent') {
        const expiry = t.rent_expires_at ? new Date(t.rent_expires_at) : null;
        return expiry && expiry > new Date(); // actively rented
      }
      return false;
    });

    if (alreadyHas) {
      throw new Error(`သင်သည် ဤစာအုပ်ကို ${type === 'buy' ? 'ဝယ်ယူပြီး' : 'ငှားရမ်းပြီး'} ဖြစ်ပါသည်`);
    }

    const newBalance = user.balance - cost;
    const rentExpiresAt = type === 'rent' 
      ? new Date(Date.now() + (rentDays || 7) * 24 * 60 * 60 * 1000).toISOString()
      : undefined;

    const newTransaction: Transaction = {
      id: 'tx-' + Math.random().toString(36).substring(2, 9),
      user_id: user.id,
      book_id: bookId,
      type,
      amount: cost,
      rent_days: type === 'rent' ? rentDays || 7 : undefined,
      rent_expires_at: rentExpiresAt,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      // 1. Create transaction
      const { error: txErr } = await supabase.from('transactions').insert([newTransaction]);
      if (txErr) throw new Error(txErr.message);

      // 2. Deduct user balance
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ balance: newBalance })
        .eq('id', user.id);
      if (profileErr) throw new Error(profileErr.message);

      return {
        user: { ...user, balance: newBalance },
        transaction: newTransaction
      };
    } else {
      // Local DB Update profile
      const updatedUser = { ...user, balance: newBalance };
      localStorage.setItem(KEYS.USER, JSON.stringify(updatedUser));

      // Save transaction
      transactions.push(newTransaction);
      localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));

      return {
        user: updatedUser,
        transaction: newTransaction
      };
    }
  },

  // Get user transaction history
  async getTransactions(): Promise<Transaction[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.error('Supabase getTransactions error, falling back:', error);
        return JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
      }
      return data as Transaction[];
    } else {
      const all = JSON.parse(localStorage.getItem(KEYS.TRANSACTIONS) || '[]');
      return all.filter((t: Transaction) => t.user_id === user.id);
    }
  },

  // Get reviews of a book
  async getReviews(bookId: string): Promise<Review[]> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('book_id', bookId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase getReviews error, falling back:', error);
        return (JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]')).filter((r: Review) => r.book_id === bookId);
      }
      return data as Review[];
    } else {
      const all = JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
      return all.filter((r: Review) => r.book_id === bookId);
    }
  },

  // Submit a review for a book
  async addReview(bookId: string, rating: number, comment: string): Promise<Review> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('ပြန်လည်သုံးသပ်ချက်ပေးရန် အကောင့်ဝင်ပါ');

    const newReview: Review = {
      id: 'rev-' + Math.random().toString(36).substring(2, 9),
      book_id: bookId,
      user_id: user.id,
      user_name: user.name,
      rating,
      comment,
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .insert([newReview])
        .select()
        .single();

      if (error) throw new Error(error.message);

      // We should also recalculate book rating in real scenario,
      // here we simulate/execute the insert cleanly.
      return data as Review;
    } else {
      const allReviews = JSON.parse(localStorage.getItem(KEYS.REVIEWS) || '[]');
      allReviews.unshift(newReview);
      localStorage.setItem(KEYS.REVIEWS, JSON.stringify(allReviews));

      // Update book rating & count locally
      const books = await this.getBooks();
      const updatedBooks = books.map(b => {
        if (b.id === bookId) {
          const totalRev = b.total_reviews + 1;
          const avgRating = parseFloat(((b.rating * b.total_reviews + rating) / totalRev).toFixed(1));
          return {
            ...b,
            rating: avgRating,
            total_reviews: totalRev
          };
        }
        return b;
      });
      localStorage.setItem(KEYS.BOOKS, JSON.stringify(updatedBooks));

      return newReview;
    }
  }
};
