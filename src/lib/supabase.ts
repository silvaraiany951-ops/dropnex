import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          plan: 'Start' | 'Pro' | 'Premium';
          created_at: string;
          updated_at: string;
        };
      };
      suppliers: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          contact_email: string | null;
          contact_phone: string | null;
          status: 'active' | 'inactive';
          created_at: string;
          updated_at: string;
        };
      };
      products: {
        Row: {
          id: string;
          supplier_id: string;
          name: string;
          description: string | null;
          price: number;
          stock: number;
          image_url: string | null;
          sku: string | null;
          status: 'active' | 'inactive';
          created_at: string;
          updated_at: string;
        };
      };
      tickets: {
        Row: {
          id: string;
          user_id: string;
          protocol: string;
          topic: string;
          supplier_id: string | null;
          description: string;
          status: 'open' | 'in_progress' | 'resolved' | 'closed';
          created_at: string;
          updated_at: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          user_id: string;
          supplier_id: string;
          amount: number;
          status: 'pending' | 'paid' | 'cancelled';
          due_date: string | null;
          paid_at: string | null;
          created_at: string;
        };
      };
      sales: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          supplier_id: string;
          customer_name: string;
          customer_email: string | null;
          amount: number;
          status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
          supplier_paid: boolean;
          created_at: string;
          updated_at: string;
        };
      };
      integrations: {
        Row: {
          id: string;
          user_id: string;
          platform: 'shopee' | 'mercadolivre' | 'magalu' | 'other';
          token: string | null;
          status: 'connected' | 'disconnected' | 'error';
          last_sync: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      refunds: {
        Row: {
          id: string;
          user_id: string;
          sale_id: string;
          reason: string;
          status: 'pending' | 'approved' | 'rejected';
          amount: number;
          created_at: string;
          updated_at: string;
        };
      };
      videos: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          thumbnail_url: string | null;
          video_url: string;
          category: string | null;
          duration: string | null;
          created_at: string;
        };
      };
    };
  };
};
