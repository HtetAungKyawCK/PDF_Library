import { useState, useEffect, FormEvent } from 'react';
import { Book, Review, UserProfile } from '../types';
import { db } from '../db';
import { Star, ShieldAlert, BookOpen, Clock, Calendar, Check, Send, AlertCircle, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BookDetailProps {
  book: Book;
  onClose: () => void;
  currentUser: UserProfile | null;
  onAuthTrigger: () => void;
  onTransactionSuccess: (updatedUser: UserProfile) => void;
  onOpenReader: (book: Book) => void;
  isOwned: boolean;
  isActiveRent: boolean;
  rentDaysLeft?: number;
}

export default function BookDetail({
  book,
  onClose,
  currentUser,
  onAuthTrigger,
  onTransactionSuccess,
  onOpenReader,
  isOwned,
  isActiveRent,
  rentDaysLeft
}: BookDetailProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [rentDays, setRentDays] = useState(7);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Fetch reviews on mount
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const revs = await db.getReviews(book.id);
        setReviews(revs);
      } catch (err) {
        console.error('Error fetching reviews:', err);
      }
    };
    fetchReviews();
  }, [book.id]);

  const handleBuy = async () => {
    if (!currentUser) {
      onAuthTrigger();
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { user } = await db.transactBook(book.id, 'buy');
      onTransactionSuccess(user);
      setSuccessMsg('စာအုပ်ကို အောင်မြင်စွာ ဝယ်ယူပြီးပါပြီ။ ဖတ်ရှုရန် အသင့်ဖြစ်ပါပြီ!');
    } catch (err: any) {
      setError(err.message || 'ဝယ်ယူခြင်း မအောင်မြင်ပါ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRent = async () => {
    if (!currentUser) {
      onAuthTrigger();
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { user } = await db.transactBook(book.id, 'rent', rentDays);
      onTransactionSuccess(user);
      setSuccessMsg(`စာအုပ်ကို ${rentDays} ရက်အကန့်အသတ်ဖြင့် အောင်မြင်စွာ ငှားရမ်းပြီးပါပြီ!`);
    } catch (err: any) {
      setError(err.message || 'ငှားရမ်းခြင်း မအောင်မြင်ပါ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onAuthTrigger();
      return;
    }
    if (!commentInput.trim()) return;

    setIsSubmittingReview(true);
    setError(null);
    try {
      const newReview = await db.addReview(book.id, ratingInput, commentInput);
      setReviews(prev => [newReview, ...prev]);
      setCommentInput('');
      setRatingInput(5);
    } catch (err: any) {
      setError(err.message || 'သုံးသပ်ချက်တင်ရန် မအောင်မြင်ပါ');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const canRead = isOwned || isActiveRent || (book.price === 0 && book.rent_price === 0);
  const rentPriceCalculated = book.rent_price * (rentDays / 7);

  return (
    <div className="fixed inset-0 z-45 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-8"
        id={`book-detail-${book.id}`}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-2 text-gray-500 hover:text-gray-800 bg-white/80 hover:bg-white rounded-full border border-gray-100 shadow-md transition-all cursor-pointer"
          id="detail-close-top-btn"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          {/* Cover & Purchasing stage (Col-12 -> Col-5) */}
          <div className="md:col-span-5 bg-gray-50 p-6 md:p-8 border-b md:border-b-0 md:border-r border-gray-100 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Cover Art Container */}
              <div className="relative aspect-3/4 max-w-[260px] mx-auto rounded-xl shadow-lg border border-gray-200 overflow-hidden bg-white">
                <img
                  src={book.cover_url}
                  alt={book.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Status and Action Panel */}
              <div className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2 p-3 text-xs text-red-700 bg-red-50 rounded-lg border border-red-100 leading-normal">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="flex items-start gap-2 p-3 text-xs text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-100 leading-normal">
                    <Check className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {canRead ? (
                  <button
                    onClick={() => onOpenReader(book)}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer text-sm"
                    id="open-reader-btn"
                  >
                    <BookOpen className="w-5 h-5" />
                    ယခုစာအုပ်ကို ဖတ်ရှုမည်
                  </button>
                ) : (
                  <div className="space-y-3">
                    {/* Buy Option */}
                    {book.is_for_sale && (
                      <button
                        onClick={handleBuy}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2.5 py-3 px-4 font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer text-sm"
                        id="buy-book-btn"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        စာအုပ်ဝယ်ယူမည် - {book.price.toLocaleString()} ကျပ်
                      </button>
                    )}

                    {/* Rent Option */}
                    {book.is_for_rent && (
                      <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
                        <div className="flex items-center justify-between text-xs text-blue-800 font-semibold">
                          <span>ငှားရမ်းဖတ်ရှုမည်</span>
                          <span className="font-mono text-sm">{rentPriceCalculated.toLocaleString()} ကျပ်</span>
                        </div>
                        
                        {/* Day Selector */}
                        <div className="grid grid-cols-3 gap-2">
                          {[7, 14, 30].map(days => (
                            <button
                              key={days}
                              type="button"
                              onClick={() => setRentDays(days)}
                              className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-all ${
                                rentDays === days
                                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                                  : 'bg-white border-blue-200 text-blue-600 hover:bg-blue-50/50'
                              }`}
                              id={`rent-days-${days}`}
                            >
                              {days} ရက်
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={handleRent}
                          disabled={isLoading}
                          className="w-full flex items-center justify-center gap-2.5 py-2 px-4 font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-sm transition-all cursor-pointer text-xs"
                          id="rent-book-btn"
                        >
                          <Clock className="w-4 h-4" />
                          စာအုပ်ငှားမည် ({rentDays} ရက်)
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Micro Details info */}
            <div className="mt-6 pt-4 border-t border-gray-100 text-center">
              <span className="text-[11px] text-gray-400">
                စာအုပ်တင်ဆက်သူ: <span className="font-semibold text-gray-600">{book.owner_name}</span>
              </span>
            </div>
          </div>

          {/* Book summaries, specifications, reviews (Col-12 -> Col-7) */}
          <div className="md:col-span-7 p-6 md:p-8 flex flex-col justify-between max-h-[85vh] overflow-y-auto">
            <div className="space-y-6">
              {/* Category, Title, Author */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {book.category}
                </span>
                <h2 className="text-xl md:text-2xl font-bold text-gray-800 leading-snug pt-1">
                  {book.title}
                </h2>
                <p className="text-sm text-gray-500 font-medium">
                  ရေးသားသူ: <span className="text-gray-700">{book.author}</span>
                </p>
              </div>

              {/* Book Metrics */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-xl text-center">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-400 font-medium block">အဆင့်သတ်မှတ်ချက်</span>
                  <span className="text-sm font-bold text-gray-700 flex items-center justify-center gap-1">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    {book.rating}
                  </span>
                </div>
                <div className="space-y-0.5 border-x border-gray-200">
                  <span className="text-[10px] text-gray-400 font-medium block">စာမျက်နှာ</span>
                  <span className="text-sm font-bold text-gray-700 font-mono">
                    {book.pages}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-400 font-medium block">အမျိုးအစား</span>
                  <span className="text-xs font-bold text-emerald-800 truncate block px-1">
                    {book.category}
                  </span>
                </div>
              </div>

              {/* Synopsis Description */}
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-gray-800">စာအုပ်အကျဉ်းဖော်ပြချက်</h4>
                <p className="text-sm text-gray-600 leading-relaxed font-sans text-justify">
                  {book.description}
                </p>
              </div>

              <hr className="border-gray-100" />

              {/* Reviews Block */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800">
                  စာဖတ်သူများ၏ သုံးသပ်ချက်များ ({reviews.length})
                </h4>

                {/* Submit review if logged in */}
                {currentUser ? (
                  <form onSubmit={handleSubmitReview} className="space-y-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-gray-600">သင့်အကဲဖြတ်ချက်:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingInput(star)}
                            className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                            id={`rating-star-${star}`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= ratingInput ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="စာအုပ်အတွက် သုံးသပ်ချက် တစ်ကြောင်းရေးပါ..."
                        className="w-full pr-10 pl-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                        required
                        id="review-comment-input"
                      />
                      <button
                        type="submit"
                        disabled={isSubmittingReview || !commentInput.trim()}
                        className="absolute right-1.5 top-1.5 p-1 text-emerald-600 hover:text-emerald-800 disabled:opacity-30 cursor-pointer"
                        id="submit-review-btn"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-100 flex items-center gap-2 text-xs text-amber-800">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>သုံးသပ်ချက်ရေးသားရန် အကောင့်ဝင်ရောက်ပေးပါ။</span>
                  </div>
                )}

                {/* Review lists */}
                <div className="space-y-3 divide-y divide-gray-50 max-h-48 overflow-y-auto pr-1">
                  {reviews.length === 0 ? (
                    <p className="text-xs text-gray-400 italic py-2">
                      သုံးသပ်ချက် မရှိသေးပါ။ ပထမဆုံး သုံးသပ်သူဖြစ်ပါစေ။
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div key={rev.id} className="pt-3 first:pt-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-700">{rev.user_name}</span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3 h-3 ${
                                  star <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 leading-normal font-sans">
                          {rev.comment}
                        </p>
                        <span className="text-[10px] text-gray-400 block font-mono">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
