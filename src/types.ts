export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'reader' | 'seller' | 'admin';
  balance: number; // Virtual wallet balance in MMK (kyat)
  created_at: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_url: string;
  pdf_url: string; // URL or static file key
  category: string;
  price: number; // 0 if free, > 0 if for sale
  rent_price: number; // 0 if not for rent, > 0 if rentable
  is_for_sale: boolean;
  is_for_rent: boolean;
  pages: number;
  owner_id: string; // The seller ID who uploaded the book
  owner_name: string;
  rating: number;
  total_reviews: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  book_id: string;
  type: 'buy' | 'rent';
  amount: number;
  rent_days?: number;
  rent_expires_at?: string; // ISO date string
  created_at: string;
}

export interface Review {
  id: string;
  book_id: string;
  user_id: string;
  user_name: string;
  rating: number; // 1-5
  comment: string;
  created_at: string;
}

export type CategoryType = 
  | 'အားလုံး'
  | 'နည်းပညာ'
  | 'စာပေအနုပညာ'
  | 'စီးပွားရေး'
  | 'သမိုင်းနှင့်နိုင်ငံရေး'
  | 'ဘာသာစကား'
  | 'ကလေးစာပေ'
  | 'အထွေထွေ';
