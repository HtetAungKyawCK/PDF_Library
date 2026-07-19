import { useState, useEffect } from 'react';
import { UserProfile, Transaction, Book } from '../types';
import { db } from '../db';
import { CreditCard, ArrowUpRight, ArrowDownLeft, Sparkles, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WalletProps {
  currentUser: UserProfile;
  onBalanceUpdated: (updatedUser: UserProfile) => void;
}

export default function Wallet({ currentUser, onBalanceUpdated }: WalletProps) {
  const [depositAmount, setDepositAmount] = useState<number | ''>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWalletDetails = async () => {
    try {
      const [txs, allBooks] = await Promise.all([
        db.getTransactions(),
        db.getBooks()
      ]);
      setTransactions(txs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      setBooks(allBooks);
    } catch (err) {
      console.error('Error fetching wallet details:', err);
    }
  };

  useEffect(() => {
    fetchWalletDetails();
  }, [currentUser.id]);

  const handleDeposit = async (amount: number) => {
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const updatedProfile = await db.depositMoney(amount);
      onBalanceUpdated(updatedProfile);
      setSuccess(true);
      setDepositAmount('');
      fetchWalletDetails();
      setTimeout(() => setSuccess(false), 3500);
    } catch (err: any) {
      setError(err.message || 'ငွေဖြည့်သွင်းခြင်း မအောင်မြင်ပါ');
    } finally {
      setIsLoading(false);
    }
  };

  const getBookTitle = (bookId: string) => {
    const book = books.find(b => b.id === bookId);
    return book ? book.title : 'အမည်မသိစာအုပ်';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Wallet Balance card and Top-up Stage (Col-12 -> Col-5) */}
      <div className="md:col-span-5 space-y-6">
        {/* Visa-style Virtual Cash Card */}
        <div className="relative overflow-hidden bg-linear-to-r from-emerald-600 to-teal-700 text-white p-6 rounded-2xl shadow-xl border border-emerald-500/10">
          {/* Subtle background ripples */}
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute right-12 -top-10 w-32 h-32 bg-teal-500/20 rounded-full blur-xl pointer-events-none" />

          <div className="relative flex flex-col justify-between h-44">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] text-teal-100 uppercase tracking-widest block font-medium">
                  Virtual Wallet Balance
                </span>
                <span className="text-2xl font-bold font-mono tracking-tight mt-1.5 block">
                  {currentUser.balance.toLocaleString()} <span className="text-sm font-sans font-normal text-teal-100">ကျပ်</span>
                </span>
              </div>
              <div className="p-2.5 bg-white/10 rounded-xl">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="flex items-end justify-between text-xs">
              <div>
                <span className="text-[10px] text-teal-200 block">အကောင့်ပိုင်ရှင်</span>
                <span className="font-bold tracking-wide mt-1 block">{currentUser.name}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-teal-200 block">အကောင့်အမျိုးအစား</span>
                <span className="font-bold tracking-wide mt-1 block uppercase">
                  {currentUser.role === 'seller' ? 'စာအုပ်ရောင်းသူ' : 'စာဖတ်သူ'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Deposit Quick Form */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              သင့်ပိုက်ဆံအိတ်ထဲသို့ ငွေဖြည့်သွင်းမည်
            </h3>
            <p className="text-[11px] text-gray-400">
              * စာအုပ်ဝယ်ယူရန်နှင့် ငှားရန် လိုအပ်သော ငွေကြေးအား စမ်းသပ်မှုအဖြစ် ချက်ချင်းဖြည့်သွင်းနိုင်ပါသည်
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 text-xs text-red-700 bg-red-50 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 p-2.5 text-xs text-emerald-700 bg-emerald-50 rounded-lg">
              <Check className="w-4 h-4 shrink-0" />
              <span>ငွေအောင်မြင်စွာ ဖြည့်သွင်းပြီးပါပြီ။</span>
            </div>
          )}

          {/* Quick options presets */}
          <div className="grid grid-cols-4 gap-2">
            {[5000, 10000, 20000, 50000].map(amount => (
              <button
                key={amount}
                onClick={() => handleDeposit(amount)}
                disabled={isLoading}
                className="py-2 px-1 text-center bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-gray-150 rounded-lg text-xs font-bold transition-all cursor-pointer font-mono"
                id={`preset-deposit-${amount}`}
              >
                +{amount / 1000}K
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="number"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="အခြားဖြည့်သွင်းလိုသော ပမာဏရိုက်ထည့်ပါ..."
              className="w-full pr-28 pl-3 py-2 text-xs border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-hidden"
              id="custom-deposit-input"
            />
            <button
              onClick={() => {
                if (typeof depositAmount === 'number' && depositAmount > 0) {
                  handleDeposit(depositAmount);
                }
              }}
              disabled={isLoading || !depositAmount}
              className="absolute right-1 top-1 bottom-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-md transition-colors cursor-pointer"
              id="custom-deposit-submit"
            >
              ငွေဖြည့်မည်
            </button>
          </div>
        </div>
      </div>

      {/* Transaction History ledger list (Col-12 -> Col-7) */}
      <div className="md:col-span-7 bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-50">
          <h3 className="text-sm font-bold text-gray-800">
            ငွေလွှဲပြောင်းမှု မှတ်တမ်းများ
          </h3>
          <button
            onClick={fetchWalletDetails}
            className="p-1.5 text-gray-400 hover:text-emerald-600 rounded-full hover:bg-gray-50 transition-all cursor-pointer"
            id="refresh-transactions-btn"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-20 text-gray-400 font-sans space-y-2">
            <p className="text-xs">ငွေလွှဲပြောင်းမှု မှတ်တမ်းမရှိသေးပါ။</p>
            <p className="text-[11px] text-gray-400">စာအုပ်များ စတင်ဝယ်ယူ/ငှားရမ်းချိန်တွင် စာရင်းများ ပေါ်လာပါမည်။</p>
          </div>
        ) : (
          <div className="space-y-3.5 divide-y divide-gray-50 max-h-80 overflow-y-auto pr-1">
            {transactions.map((tx) => (
              <div key={tx.id} className="pt-3.5 first:pt-0 flex items-center justify-between text-xs font-sans">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-700">
                      {tx.type === 'buy' ? 'စာအုပ်ဝယ်ယူခြင်း' : 'စာအုပ်ငှားရမ်းခြင်း'}
                    </h4>
                    <p className="text-[10px] text-gray-400 font-medium">
                      {getBookTitle(tx.book_id)} {tx.rent_days ? `(${tx.rent_days} ရက်)` : ''}
                    </p>
                    <span className="text-[9px] text-gray-400 font-mono">
                      {new Date(tx.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-bold text-red-600 font-mono">
                    -{tx.amount.toLocaleString()} ကျပ်
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
