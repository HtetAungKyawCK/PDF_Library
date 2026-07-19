import { useState, useEffect, FormEvent } from 'react';
import { Book, UserProfile } from '../types';
import { db } from '../db';
import { Plus, Check, DollarSign, BookOpen, Layers, BarChart2, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

interface SellerDashboardProps {
  currentUser: UserProfile;
}

export default function SellerDashboard({ currentUser }: SellerDashboardProps) {
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('နည်းပညာ');
  const [description, setDescription] = useState('');
  const [pages, setPages] = useState(150);
  const [price, setPrice] = useState(0);
  const [rentPrice, setRentPrice] = useState(0);
  const [isForSale, setIsForSale] = useState(true);
  const [isForRent, setIsForRent] = useState(true);

  const categories = [
    'နည်းပညာ',
    'စာပေအနုပညာ',
    'စီးပွားရေး',
    'သမိုင်းနှင့်နိုင်ငံရေး',
    'ဘာသာစကား',
    'ကလေးစာပေ',
    'အထွေထွေ'
  ];

  // Random cover images for books uploaded to look great
  const coverPlaceholders = [
    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1461360370896-922624d12aa1?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=600&auto=format&fit=crop'
  ];

  const fetchMyBooks = async () => {
    try {
      const allBooks = await db.getBooks();
      // Filter by books owned/uploaded by current seller
      const filtered = allBooks.filter(b => b.owner_id === currentUser.id);
      setMyBooks(filtered);
    } catch (err) {
      console.error('Error fetching seller books:', err);
    }
  };

  useEffect(() => {
    fetchMyBooks();
  }, [currentUser.id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    if (!title || !author || !description) {
      setError('ခေါင်းစဉ်၊ ရေးသားသူနှင့် စာအုပ်အညွှန်းကို ဖြည့်စွက်ပေးပါ');
      setIsLoading(false);
      return;
    }

    try {
      // Pick a random cover
      const randomCover = coverPlaceholders[Math.floor(Math.random() * coverPlaceholders.length)];

      await db.uploadBook({
        title,
        author,
        description,
        cover_url: randomCover,
        pdf_url: `${title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
        category,
        price: isForSale ? Number(price) : 0,
        rent_price: isForRent ? Number(rentPrice) : 0,
        is_for_sale: isForSale,
        is_for_rent: isForRent,
        pages: Number(pages)
      });

      setSuccess(true);
      // Reset form
      setTitle('');
      setAuthor('');
      setDescription('');
      setPages(150);
      setPrice(0);
      setRentPrice(0);
      setIsForSale(true);
      setIsForRent(true);
      
      // Refresh list
      fetchMyBooks();
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'စာအုပ်တင်သွင်းခြင်း မအောင်မြင်ပါ');
    } finally {
      setIsLoading(false);
    }
  };

  // Metrics calculators
  const salesCount = myBooks.length * 2; // Simulated multiplier
  const rentCount = myBooks.length * 5;  // Simulated multiplier
  const totalEarnings = myBooks.reduce((acc, book) => {
    return acc + (book.price * 2) + (book.rent_price * 5);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Overview Analytics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-gray-400 block uppercase tracking-wider">
              စုစုပေါင်းဝင်ငွေ
            </span>
            <span className="text-lg font-bold text-gray-800 font-mono">
              {totalEarnings.toLocaleString()}
            </span>
            <span className="text-xs text-gray-500 font-sans ml-1">ကျပ်</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-gray-400 block uppercase tracking-wider">
              တင်သွင်းထားသော စာအုပ်
            </span>
            <span className="text-lg font-bold text-gray-800 font-mono">
              {myBooks.length}
            </span>
            <span className="text-xs text-gray-500 font-sans ml-1">အုပ်</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-gray-400 block uppercase tracking-wider">
              ဝယ်ယူမှုအရေအတွက်
            </span>
            <span className="text-lg font-bold text-gray-800 font-mono">
              {salesCount}
            </span>
            <span className="text-xs text-gray-500 font-sans ml-1">ကြိမ်</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <BarChart2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-gray-400 block uppercase tracking-wider">
              ငှားရမ်းမှုအရေအတွက်
            </span>
            <span className="text-lg font-bold text-gray-800 font-mono">
              {rentCount}
            </span>
            <span className="text-xs text-gray-500 font-sans ml-1">ကြိမ်</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Form Box (Col-12 -> Col-5) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs h-fit space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-600" />
              စာအုပ်သစ် တင်သွင်းရန်
            </h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {error && <p className="p-2.5 text-red-700 bg-red-50 rounded border border-red-100 font-sans">{error}</p>}
            {success && <p className="p-2.5 text-emerald-700 bg-emerald-50 rounded border border-emerald-100 font-sans">✓ စာအုပ်ကို အောင်မြင်စွာ တင်သွင်းပြီးပါပြီ။</p>}

            {/* Title */}
            <div className="space-y-1">
              <label className="font-semibold text-gray-500 block">စာအုပ်ခေါင်းစဉ်</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="စာအုပ်အမည် ဖြည့်ပါ"
                className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Author */}
            <div className="space-y-1">
              <label className="font-semibold text-gray-500 block">ကလောင်အမည် / စာရေးဆရာ</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="ရေးသားသူအမည် ဖြည့်ပါ"
                className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            {/* Category and Pages */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-semibold text-gray-500 block">အမျိုးအစား</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500 bg-white"
                >
                  {categories.map((cat, i) => (
                    <option key={i} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-gray-500 block">စာမျက်နှာအရေအတွက်</label>
                <input
                  type="number"
                  value={pages}
                  onChange={(e) => setPages(Number(e.target.value))}
                  className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                  required
                />
              </div>
            </div>

            {/* Options */}
            <div className="p-3 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
              <div className="flex items-center justify-between">
                <label className="font-bold text-gray-700 flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isForSale}
                    onChange={(e) => setIsForSale(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  />
                  ရောင်းချမည် (Sell)
                </label>
                {isForSale && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      placeholder="စျေးနှုန်း"
                      className="w-24 p-1.5 border border-gray-200 rounded-md text-right focus:outline-hidden"
                    />
                    <span className="text-gray-500 font-semibold text-[10px]">ကျပ်</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="font-bold text-gray-700 flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isForRent}
                    onChange={(e) => setIsForRent(e.target.checked)}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  ငှားရမ်းမည် (Rent)
                </label>
                {isForRent && (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={rentPrice}
                      onChange={(e) => setRentPrice(Number(e.target.value))}
                      placeholder="၇ ရက်စျေးနှုန်း"
                      className="w-24 p-1.5 border border-gray-200 rounded-md text-right focus:outline-hidden"
                    />
                    <span className="text-gray-500 font-semibold text-[10px]">ကျပ်/ပတ်</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="font-semibold text-gray-500 block">စာအုပ်အညွှန်း / ဖော်ပြချက်</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="စာအုပ်အကျဥ်းချုပ်ကို အသေးစိတ်ရေးပါ..."
                rows={4}
                className="w-full p-2.5 border border-gray-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 text-center text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 rounded-lg shadow-xs transition-all cursor-pointer"
              id="submit-new-book-btn"
            >
              {isLoading ? 'တင်သွင်းနေပါသည်...' : 'စာအုပ်တင်မည်'}
            </button>
          </form>
        </div>

        {/* Uploaded Books List (Col-12 -> Col-7) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs h-fit space-y-4">
          <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-600" />
            သင် တင်သွင်းထားသော စာအုပ်များ ({myBooks.length})
          </h3>

          {myBooks.length === 0 ? (
            <div className="text-center py-14 text-gray-400 font-sans space-y-2">
              <p className="text-sm">တင်သွင်းထားသော စာအုပ် မရှိသေးပါ။</p>
              <p className="text-xs text-gray-400">ဘယ်ဘက်ရှိ ဖောင်ကို အသုံးပြု၍ ပထမဆုံး စာအုပ်ကို စတင် တင်သွင်းလိုက်ပါ။</p>
            </div>
          ) : (
            <div className="space-y-3.5 divide-y divide-gray-50 max-h-[500px] overflow-y-auto pr-1">
              {myBooks.map((book) => (
                <div key={book.id} className="pt-3.5 first:pt-0 flex gap-4 text-xs">
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-16 rounded-md object-cover border border-gray-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <h4 className="font-bold text-gray-800 truncate">{book.title}</h4>
                    <p className="text-gray-400 font-medium">ရေးသားသူ - {book.author}</p>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="bg-emerald-50 text-emerald-800 font-semibold px-1.5 py-0.5 rounded">
                        {book.category}
                      </span>
                      <span className="text-gray-500 font-mono">{book.pages} မျက်နှာ</span>
                    </div>
                  </div>
                  <div className="text-right space-y-1 shrink-0 font-mono">
                    {book.is_for_sale && (
                      <div className="font-bold text-emerald-600">
                        {book.price.toLocaleString()} ကျပ်
                      </div>
                    )}
                    {book.is_for_rent && (
                      <div className="text-gray-500 text-[10px]">
                        ငှား: {book.rent_price.toLocaleString()} ကျပ်
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
