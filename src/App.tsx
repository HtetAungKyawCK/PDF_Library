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
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans select-none antialiased">
      {/* Top Banner indicating DB mode */}
      <div className="w-full bg-slate-900 text-slate-300 py-2.5 px-4 flex flex-col sm:flex-row items-center justify-between text-xs font-medium border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400 shrink-0" />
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
        <div className="mt-1.5 sm:mt-0 flex items-center gap-3">
          <button
            onClick={() => setShowGuide(true)}
            className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 hover:bg-slate-700 hover:text-white text-[11px] rounded-md border border-slate-750 transition-all cursor-pointer"
            id="open-guide-btn"
          >
            <Info className="w-3.5 h-3.5 text-emerald-400" />
            Supabase ချိတ်ဆက်နည်း လမ်းညွှန်ချက်
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-35 bg-white border-b border-gray-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">
            {/* Logo */}
            <div 
              onClick={() => { setActiveTab('all'); setCategoryFilter('အားလုံး'); }}
              className="flex items-center gap-2.5 shrink-0 cursor-pointer"
              id="header-logo"
            >
              <div className="p-2 bg-linear-to-r from-emerald-600 to-teal-700 text-white rounded-xl shadow-md">
                <BookOpen className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              <div>
                <h1 className="text-base md:text-lg font-extrabold text-gray-800 tracking-tight flex items-center gap-1">
                  PDF စာအုပ်စင်
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 rounded-full font-mono uppercase">
                    v1.1
                  </span>
                </h1>
                <p className="text-[10px] text-gray-400 font-sans hidden sm:block">
                  ဖတ်စရာ၊ ငှားစရာ၊ ဝယ်စရာ ဒီဂျစ်တယ်စာအုပ်များ
                </p>
              </div>
            </div>

            {/* Global Search box */}
            <div className="flex-1 max-w-md mx-2 md:mx-6">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 pointer-events-none">
                  <Search className="w-4 h-4 md:w-4.5 md:h-4.5" />
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="စာအုပ်အမည် (သို့) စာရေးဆရာ ရှာပါ..."
                  className="w-full pl-9 pr-4 py-1.5 md:py-2 bg-gray-50 border border-gray-250 rounded-xl text-xs md:text-sm text-gray-700 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-shadow"
                  id="search-input"
                />
              </div>
            </div>

            {/* Profile area */}
            <div className="shrink-0 flex items-center gap-2">
              {currentUser ? (
                <div className="flex items-center gap-2 md:gap-3.5">
                  <div 
                    onClick={() => setActiveTab('wallet')}
                    className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 px-3 py-1.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
                    title="ငွေပမာဏ ကြည့်မည်"
                    id="wallet-badge"
                  >
                    <WalletIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-xs font-extrabold text-emerald-800 font-mono">
                      {currentUser.balance.toLocaleString()} ကျပ်
                    </span>
                  </div>

                  <div className="hidden md:flex flex-col text-right justify-center">
                    <span className="text-xs font-bold text-gray-700 flex items-center justify-end gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {currentUser.name}
                    </span>
                    <span className="text-[9px] text-gray-400 font-mono">
                      {currentUser.role === 'seller' ? 'စာအုပ်ရောင်းသူ' : 'စာဖတ်သူ'}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50/50 transition-colors cursor-pointer"
                    title="လော့ဂ်အောက် ထွက်မည်"
                    id="logout-btn"
                  >
                    <LogOut className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center gap-2 px-4 py-2 font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-md transition-all cursor-pointer"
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
      <div className="bg-white border-b border-gray-100 shadow-xs shrink-0 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Main sections tab */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              id="tab-all-books"
            >
              <LayoutGrid className="w-4 h-4" />
              စာအုပ်စင်အားလုံး
            </button>

            {currentUser && (
              <button
                onClick={() => setActiveTab('my-books')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'my-books'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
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
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === 'seller'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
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
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold'
                      : 'bg-white border-gray-150 text-gray-500 hover:bg-gray-50'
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
            <div className="w-10 h-10 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
            <p className="text-xs text-gray-500 font-medium">ဒေတာများကို ရယူနေပါသည်...</p>
          </div>
        ) : activeTab === 'seller' && currentUser ? (
          <SellerDashboard currentUser={currentUser} />
        ) : activeTab === 'wallet' && currentUser ? (
          <Wallet currentUser={currentUser} onBalanceUpdated={handleTransactionSuccess} />
        ) : (
          /* Book Grid section */
          <div className="space-y-6">
            {/* Headline tag */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-gray-800 font-sans tracking-tight">
                  {activeTab === 'all' ? 'စာအုပ်စင် သစ်များ' : 'ဝယ်ယူ/ငှားရမ်းထားသော စာအုပ်များ'}
                </h2>
                <p className="text-[11px] text-gray-400">
                  စုစုပေါင်း စာအုပ် {filteredBooks.length} အုပ် တွေ့ရှိပါသည်
                </p>
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="text-center py-28 bg-white rounded-2xl border border-gray-100 shadow-xs font-sans space-y-2">
                <p className="text-sm text-gray-500 font-bold">စာအုပ်များ မတွေ့ရှိပါ</p>
                <p className="text-xs text-gray-400">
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
      <footer className="mt-auto bg-white border-t border-gray-100 py-6 text-center text-xs text-gray-400 font-sans shrink-0">
        <p>© 2026 PDF စာအုပ်စင် (PDF Library Portal)။ All rights reserved.</p>
        <p className="mt-1 text-[10px] text-gray-450">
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
