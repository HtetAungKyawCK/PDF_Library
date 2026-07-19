import { useState, useEffect } from 'react';
import { db, isSupabaseConfigured } from './db';
import { Book, UserProfile, CategoryType } from './types';
import BookCard from './components/BookCard';
import BookDetail from './components/BookDetail';
import PDFReader from './components/PDFReader';
import SellerDashboard from './components/SellerDashboard';
import Wallet from './components/Wallet';
import AuthModal from './components/AuthModal';
import SupabaseGuide from './components/SupabaseGuide';
import { 
  BookOpen, Search, Wallet as WalletIcon, Plus, 
  LogIn, LogOut, LayoutGrid, Heart, Sparkles, Database, Info, 
  BookMarked, ChevronRight, UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  // App navigation & filters
  const [activeTab, setActiveTab] = useState<'all' | 'my-books' | 'seller' | 'wallet'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType>('အားလုံး');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Panels
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [activeReaderBook, setActiveReaderBook] = useState<Book | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  
  // Global loading
  const [isLoaded, setIsLoaded] = useState(false);

  const categories: CategoryType[] = [
    'အားလုံး',
    'နည်းပညာ',
    'စာပေအနုပညာ',
    'စီးပွားရေး',
    'သမိုင်းနှင့်နိုင်ငံရေး',
    'ဘာသာစကား',
    'ကလေးစာပေ',
    'အထွေထွေ'
  ];

  // Fetch initial books & user session
  const refreshData = async () => {
    try {
      const [allBooks, profile] = await Promise.all([
        db.getBooks(),
        db.getCurrentUser()
      ]);
      setBooks(allBooks);
      setCurrentUser(profile);
      
      if (profile) {
        const txs = await db.getTransactions();
        setTransactions(txs);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      console.error('Data loading error:', err);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleLogout = async () => {
    await db.logout();
    setCurrentUser(null);
    setTransactions([]);
    setActiveTab('all');
  };

  const handleTransactionSuccess = async (updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    const txs = await db.getTransactions();
    setTransactions(txs);
    
    // Refresh books to ensure updated ratings, counts
    const allBooks = await db.getBooks();
    setBooks(allBooks);
    
    // Update currently selected book state inside the modal
    if (selectedBook) {
      const updatedBook = allBooks.find(b => b.id === selectedBook.id);
      if (updatedBook) setSelectedBook(updatedBook);
    }
  };

  // Helper checks
  const checkOwnership = (bookId: string) => {
    return transactions.some(t => t.book_id === bookId && t.type === 'buy');
  };

  const checkRentState = (bookId: string) => {
    const rentTx = transactions.find(t => t.book_id === bookId && t.type === 'rent');
    if (!rentTx) return { active: false, daysLeft: 0 };
    
    const expiry = rentTx.rent_expires_at ? new Date(rentTx.rent_expires_at) : null;
    if (!expiry || expiry < new Date()) return { active: false, daysLeft: 0 };

    const diffTime = Math.abs(expiry.getTime() - new Date().getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return { active: true, daysLeft: diffDays };
  };

  // Filter books list
  const filteredBooks = books.filter(book => {
    const matchesCategory = categoryFilter === 'အားလုံး' || book.category === categoryFilter;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          book.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'all') {
      return matchesCategory && matchesSearch;
    }
    
    if (activeTab === 'my-books') {
      const owned = checkOwnership(book.id);
      const rent = checkRentState(book.id).active;
      return (owned || rent) && matchesCategory && matchesSearch;
    }

    return false;
  });

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans select-none antialiased text-slate-100">
      {/* Top Banner indicating DB mode */}
      <div className="w-full bg-slate-900 text-slate-300 py-2.5 px-4 flex items-center gap-2 text-xs font-medium border-b border-slate-800">
        <Database className="w-4 h-4 text-indigo-400 shrink-0" />
        {isSupabaseConfigured ? (
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            ● Supabase Cloud ချိတ်ဆက်ပြီး (Production Mode)
          </span>
        ) : (
          <span className="text-amber-400 font-semibold flex items-center gap-1">
            ▲ Local Demo (LocalStorage မုဒ်ဖြင့် လည်ပတ်နေသည်)
          </span>
        )}
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-35 bg-slate-950/85 backdrop-blur-md border-b border-slate-900 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between bg-slate-900/50 border border-slate-800 rounded-2xl px-6 py-4 gap-4">
            {/* Logo */}
            <div 
              onClick={() => { setActiveTab('all'); setCategoryFilter('အားလုံး'); }}
              className="flex items-center gap-3 shrink-0 cursor-pointer"
              id="header-logo"
            >
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
                <BookOpen className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div>
                <h1 className="text-base md:text-lg font-black text-white tracking-tight flex items-center gap-1">
                  PDF <span className="text-indigo-400">စာအုပ်စင်</span>
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950/50 border border-indigo-800/30 px-1.5 py-0.2 rounded-full font-mono uppercase">
                    v1.1
                  </span>
                </h1>
                <p className="text-[10px] text-slate-500 font-sans hidden sm:block">
                  ဖတ်စရာ၊ ငှားစရာ၊ ဝယ်စရာ ဒီဂျစ်တယ်စာအုပ်များ
                </p>
              </div>
            </div>

            {/* Global Search box */}
            <div className="flex-1 max-w-md md:mx-6">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                  <Search className="w-4 h-4 md:w-4.5 md:h-4.5" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="စာအုပ်အမည် (သို့) စာရေးဆရာ ရှာပါ..."
                  className="block w-full pl-10 bg-slate-800/50 border border-slate-700 rounded-xl py-2 text-xs md:text-sm text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  id="search-input"
                />
              </div>
            </div>

            {/* Profile area */}
            <div className="shrink-0 flex items-center gap-2">
              {currentUser ? (
                <div className="flex items-center gap-2 md:gap-4">
                  <div 
                    onClick={() => setActiveTab('wallet')}
                    className="bg-slate-800 hover:bg-slate-700/80 border border-slate-700 px-3.5 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                    title="ငွေပမာဏ ကြည့်မည်"
                    id="wallet-badge"
                  >
                    <WalletIcon className="w-3.5 h-3.5 text-indigo-450" />
                    <span className="text-xs font-extrabold text-indigo-400 font-mono">
                      {currentUser.balance.toLocaleString()} KS
                    </span>
                  </div>

                  <div className="hidden md:flex flex-col text-right justify-center">
                    <span className="text-xs font-bold text-slate-250 flex items-center justify-end gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                      {currentUser.name}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {currentUser.role === 'seller' ? 'စာအုပ်ရောင်းသူ' : 'စာဖတ်သူ'}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-red-400 rounded-xl hover:bg-red-950/20 transition-colors cursor-pointer"
                    title="လော့ဂ်အောက် ထွက်မည်"
                    id="logout-btn"
                  >
                    <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-2 px-4 py-2 font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-lg shadow-indigo-500/20 transition-all cursor-pointer"
                  id="login-trigger"
                >
                  <LogIn className="w-4 h-4" />
                  <span>လော့ဂ်အင်</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Tab Triggers & Quick Category pills */}
      <div className="bg-slate-950 shrink-0 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Main sections tab */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                activeTab === 'all'
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-805 hover:text-slate-200'
              }`}
              id="tab-all-books"
            >
              <LayoutGrid className="w-4 h-4" />
              စာအုပ်စင်အားလုံး
            </button>

            {currentUser && (
              <button
                onClick={() => setActiveTab('my-books')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeTab === 'my-books'
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-805 hover:text-slate-200'
                }`}
                id="tab-my-books"
              >
                <BookMarked className="w-4 h-4" />
                ကျွန်ုပ်၏ စာအုပ်များ
              </button>
            )}

            {currentUser?.role === 'seller' && (
              <button
                onClick={() => setActiveTab('seller')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeTab === 'seller'
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-805 hover:text-slate-200'
                }`}
                id="tab-seller-dashboard"
              >
                <Plus className="w-4 h-4" />
                စာအုပ်ရောင်းသူခုံ
              </button>
            )}
          </div>

          {/* Quick Categories filter */}
          {activeTab !== 'seller' && activeTab !== 'wallet' && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    categoryFilter === cat
                      ? 'bg-indigo-950/40 border-indigo-500 text-indigo-400 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800/80 hover:text-slate-250'
                  }`}
                  id={`cat-filter-${idx}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Primary Workspace */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 w-full">
        {!isLoaded ? (
          <div className="flex flex-col items-center justify-center py-40 space-y-3">
            <div className="w-10 h-10 border-3 border-slate-800 border-t-indigo-500 rounded-full animate-spin" />
            <p className="text-xs text-slate-500 font-medium">ဒေတာများကို ရယူနေပါသည်...</p>
          </div>
        ) : activeTab === 'seller' && currentUser ? (
          <SellerDashboard currentUser={currentUser} />
        ) : activeTab === 'wallet' && currentUser ? (
          <Wallet currentUser={currentUser} onBalanceUpdated={handleTransactionSuccess} />
        ) : (
          /* Book Grid section */
          <div className="space-y-6">
            
            {/* Bento Grid Top Section (only on All Books and when books exist) */}
            {activeTab === 'all' && filteredBooks.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-8">
                {/* Featured Book Card */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden relative flex flex-col min-h-[280px] shadow-lg shadow-black/20">
                  <div className="absolute top-4 right-4 z-10">
                    <span className="bg-indigo-600 text-white text-[10px] uppercase font-black px-3 py-1 rounded-full flex items-center gap-1 shadow-md shadow-indigo-500/20">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  </div>
                  {(() => {
                    const featuredBook = books.find(b => b.rating >= 4.5) || books[0];
                    if (!featuredBook) return null;
                    const isOwned = checkOwnership(featuredBook.id);
                    const rentState = checkRentState(featuredBook.id);
                    return (
                      <div className="flex-1 bg-gradient-to-br from-indigo-950/30 to-slate-900/50 flex flex-col sm:flex-row items-center p-6 sm:p-8 gap-6 sm:gap-8">
                        <img
                          src={featuredBook.cover_url}
                          alt={featuredBook.title}
                          className="w-28 h-38 sm:w-32 sm:h-44 object-cover rounded-xl shadow-2xl shadow-black/80 border border-slate-800 flex-shrink-0"
                        />
                        <div className="flex flex-col justify-center space-y-3 text-center sm:text-left">
                          <span className="text-xs font-semibold text-indigo-400 font-mono tracking-wider">
                            {featuredBook.category} • {featuredBook.author}
                          </span>
                          <h2 className="text-lg sm:text-xl font-black text-white leading-tight line-clamp-2">
                            {featuredBook.title}
                          </h2>
                          <p className="text-slate-400 text-xs line-clamp-3 leading-normal">
                            {featuredBook.description || 'ဤစာအုပ်သည် ဖတ်ရှုသူများအကြား အလွန်ရေပန်းစားနေသော စာအုပ်ကောင်းတစ်အုပ် ဖြစ်ပါသည်။'}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                            <button
                              onClick={() => setSelectedBook(featuredBook)}
                              className="bg-white text-slate-950 text-xs font-bold px-4 py-2 rounded-xl hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              အသေးစိတ် ကြည့်မည်
                            </button>
                            {(isOwned || rentState.active) ? (
                              <button
                                onClick={() => {
                                  setActiveReaderBook(featuredBook);
                                }}
                                className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-700 transition-colors cursor-pointer shadow-md shadow-indigo-500/20"
                              >
                                စာဖတ်မည်
                              </button>
                            ) : (
                              <button
                                onClick={() => setSelectedBook(featuredBook)}
                                className="bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold px-4 py-2 rounded-xl hover:bg-slate-750 transition-colors cursor-pointer"
                              >
                                ဝယ်ယူ/ငှားရမ်းရန်
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Wallet Balance Bento Box */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-lg shadow-black/20">
                  <div className="flex items-center justify-between">
                    <h3 className="text-slate-400 font-bold text-xs tracking-wider uppercase">Wallet Balance</h3>
                    <WalletIcon className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div className="my-4">
                    <div className="text-2xl sm:text-3xl font-mono font-extrabold text-white">
                      {currentUser ? currentUser.balance.toLocaleString() : '0'}{' '}
                      <span className="text-xs font-sans font-normal text-slate-500">KS</span>
                    </div>
                    {currentUser ? (
                      <p className="text-[10px] text-emerald-450 mt-1 uppercase tracking-wider flex items-center gap-1 font-semibold">
                        ● အကောင့်ဝင်ထားသည် ({currentUser.role === 'seller' ? 'ရောင်းသူ' : 'စာဖတ်သူ'})
                      </p>
                    ) : (
                      <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">
                        ငွေဖြည့်ရန် လော့ဂ်အင်ဝင်ပါ
                      </p>
                    )}
                  </div>
                  {currentUser ? (
                    <button
                      onClick={() => setActiveTab('wallet')}
                      className="w-full bg-slate-800 hover:bg-slate-750 text-slate-250 py-2.5 rounded-xl text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
                    >
                      ငွေဖြည့်သွင်းရန် / စစ်ဆေးရန်
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-md shadow-indigo-500/10"
                    >
                      အကောင့်ဝင်ပါ
                    </button>
                  )}
                </div>

                {/* My Quick Shelf Bento Box */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-lg shadow-black/20">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-slate-400 font-bold text-xs tracking-wider uppercase">My Quick Shelf</h3>
                      <BookMarked className="h-5 w-5 text-indigo-400" />
                    </div>
                    {currentUser ? (
                      <div className="space-y-3 max-h-[110px] overflow-y-auto scrollbar-none">
                        {(() => {
                          const myOwnedBooks = books.filter(b => checkOwnership(b.id) || checkRentState(b.id).active);
                          if (myOwnedBooks.length === 0) {
                            return (
                              <p className="text-[11px] text-slate-500 italic py-2">
                                ဝယ်ယူ/ငှားရမ်းထားသော စာအုပ် မရှိသေးပါ
                              </p>
                            );
                          }
                          return myOwnedBooks.slice(0, 2).map((b) => {
                            const rentState = checkRentState(b.id);
                            return (
                              <div
                                key={b.id}
                                onClick={() => setSelectedBook(b)}
                                className="flex items-center space-x-3 p-1.5 hover:bg-slate-800/60 rounded-xl cursor-pointer transition-colors"
                              >
                                <img
                                  src={b.cover_url}
                                  alt={b.title}
                                  className="w-8 h-10 object-cover rounded border border-slate-800 bg-slate-950 shrink-0"
                                />
                                <div className="flex-1 text-[11px] min-w-0">
                                  <div className="text-white font-bold truncate">{b.title}</div>
                                  <div className="text-slate-500 font-mono truncate">
                                    {rentState.active ? `Rent: ${rentState.daysLeft} days` : 'Owned'}
                                  </div>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic py-4">
                        သင်ဝယ်ယူထားသော စာအုပ်များအား ဤနေရာတွင် အမြန်ကြည့်ရှုနိုင်မည်
                      </p>
                    )}
                  </div>
                  {currentUser && books.filter(b => checkOwnership(b.id) || checkRentState(b.id).active).length > 2 && (
                    <button
                      onClick={() => setActiveTab('my-books')}
                      className="mt-3 text-[11px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      စာအုပ်အားလုံး ကြည့်ရန် <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Headline tag */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-slate-200 font-sans tracking-tight">
                  {activeTab === 'all' ? 'စာအုပ်စင် သစ်များ' : 'ဝယ်ယူ/ငှားရမ်းထားသော စာအုပ်များ'}
                </h2>
                <p className="text-[11px] text-slate-500 font-medium">
                  စုစုပေါင်း စာအုပ် {filteredBooks.length} အုပ် တွေ့ရှိပါသည်
                </p>
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="text-center py-28 bg-slate-900 rounded-3xl border border-slate-800/80 shadow-xs font-sans space-y-2">
                <p className="text-sm text-slate-300 font-bold">စာအုပ်များ မတွေ့ရှိပါ</p>
                <p className="text-xs text-slate-500">
                  {searchQuery ? 'ရှာဖွေမှု အမည်ကို ပြောင်းလဲစစ်ဆေးပါ' : 'ဤကဏ္ဍတွင် တင်သွင်းထားသော စာအုပ်များ မရှိသေးပါ'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
                {filteredBooks.map((book) => {
                  const rentState = checkRentState(book.id);
                  return (
                    <BookCard
                      key={book.id}
                      book={book}
                      onSelect={(b) => setSelectedBook(b)}
                      isOwned={checkOwnership(book.id)}
                      isActiveRent={rentState.active}
                      rentDaysLeft={rentState.daysLeft}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Simple elegant footer */}
      <footer className="mt-auto bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500 font-sans shrink-0">
        <p>© 2026 PDF စာအုပ်စင် (PDF Library Portal)။ All rights reserved.</p>
        <p className="mt-1 text-[10px] text-slate-650">
          Supabase အခြေပြု ဒီဂျစ်တယ်စာအုပ်စင်စနစ် - Responsive UI for Reader/Seller Platforms
        </p>
      </footer>

      {/* ==========================================
          MODALS & OVERLAYS INTERACTIVE SECTION
         ========================================== */}
      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={refreshData}
      />

      {/* Supabase SQL Installation Guide Modal */}
      <SupabaseGuide
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
      />

      {/* Book Detail Overlay Modal */}
      {selectedBook && (
        <BookDetail
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          currentUser={currentUser}
          onAuthTrigger={() => setShowAuthModal(true)}
          onTransactionSuccess={handleTransactionSuccess}
          onOpenReader={(b) => {
            setSelectedBook(null);
            setActiveReaderBook(b);
          }}
          isOwned={checkOwnership(selectedBook.id)}
          isActiveRent={checkRentState(selectedBook.id).active}
          rentDaysLeft={checkRentState(selectedBook.id).daysLeft}
        />
      )}

      {/* PDF Immersive Reader Fullscreen Mode */}
      {activeReaderBook && (
        <PDFReader
          book={activeReaderBook}
          onClose={() => setActiveReaderBook(null)}
        />
      )}
    </div>
  );
}
