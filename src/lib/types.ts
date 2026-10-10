export type ListingStatus = "pending" | "live" | "sold" | "rejected";
export type OrderStatus =
  | "placed"
  | "shipped"
  | "transit"
  | "delivered"
  | "confirmed"
  | "disputed";

export interface Profile {
  id: string;
  username?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  is_seller?: boolean;
  seller_approved?: boolean;
  is_admin?: boolean;
  paystack_recipient_code?: string | null;
  delivery_address?: string | null;
  bank_name?: string | null;
  bank_code?: string | null;
  account_number?: string | null;
  account_name?: string | null;
  created_at?: string;
}

export interface Listing {
  id: string;
  seller_id: string;
  title: string;
  description?: string | null;
  price: number;
  listed_price?: number | null;
  category?: string | null;
  condition?: string | null;
  size?: string | null;
  status: ListingStatus;
  created_at?: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown> | null;
  read?: boolean;
  created_at?: string;
}
