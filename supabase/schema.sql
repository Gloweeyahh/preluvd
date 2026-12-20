create table profiles (
  id uuid references auth.users on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  is_seller boolean default false,
  seller_approved boolean default false,
  is_admin boolean default false,
  paystack_recipient_code text,
  delivery_address text,
  bank_name text,
  bank_code text,
  account_number text,
  account_name text,
  created_at timestamp default now(),
  primary key (id)
);

create table listings (
  id uuid default gen_random_uuid() primary key,
  seller_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  price numeric not null,
  listed_price numeric,
  category text,
  condition text,
  size text,
  status text default 'pending',
  created_at timestamp default now()
);

create table listing_photos (
  id uuid default gen_random_uuid() primary key,
  listing_id uuid references listings(id) on delete cascade,
  url text not null,
  storage_path text,
  is_cover boolean default false,
  created_at timestamp default now()
);

create table orders (
  id uuid default gen_random_uuid() primary key,
  listing_id uuid references listings(id),
  buyer_id uuid references profiles(id),
  seller_id uuid references profiles(id),
  amount numeric not null,
  seller_payout numeric not null,
  platform_fee numeric not null,
  status text default 'placed',
  tracking_number text,
  courier text,
  delivery_address text,
  paystack_ref text,
  created_at timestamp default now()
);

create table escrow (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id),
  amount numeric not null,
  seller_payout numeric not null,
  platform_fee numeric not null,
  status text default 'held',
  released_at timestamp,
  created_at timestamp default now()
);

create table ratings (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id),
  buyer_id uuid references profiles(id),
  seller_id uuid references profiles(id),
  score integer check (score >= 1 and score <= 5),
  note text,
  created_at timestamp default now()
);

create table wishlists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  listing_id uuid references listings(id) on delete cascade,
  created_at timestamp default now(),
  unique(user_id, listing_id)
);

create table cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  listing_id uuid references listings(id) on delete cascade,
  created_at timestamp default now(),
  unique(user_id, listing_id)
);

create table notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  data jsonb,
  read boolean default false,
  created_at timestamp default now()
);

create index listings_status_idx on listings(status);
create index orders_status_idx on orders(status);
create index notifications_user_read_idx on notifications(user_id, read);
