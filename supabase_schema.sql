-- Supabase Database Schema for Adura AI

-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create plans table
create table if not exists plans (
  id serial primary key,
  name text not null unique,  -- UNIQUE constraint on name column
  price_monthly decimal(10,2),
  price_yearly decimal(10,2),
  video_limit_monthly integer not null,
  features jsonb,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create user_profiles table
create table if not exists user_profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  phone_number text,
  country_code text,
  profile_image_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create user_plans table
create table if not exists user_plans (
  id serial primary key,
  user_id uuid references auth.users on delete cascade,
  plan_id integer references plans(id),
  start_date timestamp with time zone default now(),
  end_date timestamp with time zone,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

-- Create videos table
create table if not exists videos (
  id serial primary key,
  user_id uuid references auth.users on delete cascade,
  topic text not null,
  duration integer,
  detail_level text,
  video_url text,
  thumbnail_url text,
  is_favorite boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create video_generation_stats table
create table if not exists video_generation_stats (
  id serial primary key,
  user_id uuid references auth.users on delete cascade,
  month_year text not null, -- Format: 'YYYY-MM'
  videos_generated integer default 0,
  last_generated timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Create indexes for better performance
create index if not exists idx_videos_user_id on videos(user_id);
create index if not exists idx_videos_created_at on videos(created_at);
create index if not exists idx_videos_is_favorite on videos(is_favorite);
create index if not exists idx_user_plans_user_id on user_plans(user_id);
create index if not exists idx_user_plans_is_active on user_plans(is_active);
create index if not exists idx_video_stats_user_month on video_generation_stats(user_id, month_year);

-- Enable Row Level Security (RLS)
alter table user_profiles enable row level security;
alter table user_plans enable row level security;
alter table videos enable row level security;
alter table video_generation_stats enable row level security;

-- RLS Policies
-- Users can only view/edit their own profiles
create policy "Users can view own profile" on user_profiles
  for select using (auth.uid() = id);

create policy "Users can insert own profile" on user_profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile" on user_profiles
  for update using (auth.uid() = id);

-- Users can only view their own videos
create policy "Users can view own videos" on videos
  for select using (auth.uid() = user_id);

create policy "Users can insert own videos" on videos
  for insert with check (auth.uid() = user_id);

create policy "Users can update own videos" on videos
  for update using (auth.uid() = user_id);

create policy "Users can delete own videos" on videos
  for delete using (auth.uid() = user_id);

-- Users can only view their own plans
create policy "Users can view own plans" on user_plans
  for select using (auth.uid() = user_id);

create policy "Users can insert own plans" on user_plans
  for insert with check (auth.uid() = user_id);

-- Users can only view their own stats
create policy "Users can view own stats" on video_generation_stats
  for select using (auth.uid() = user_id);

create policy "Users can insert own stats" on video_generation_stats
  for insert with check (auth.uid() = user_id);

create policy "Users can update own stats" on video_generation_stats
  for update using (auth.uid() = user_id);

-- Insert default plans
insert into plans (name, price_monthly, price_yearly, video_limit_monthly, features) values
  ('Canal', 0, 0, 5, '{
    "description": "Free plan with basic features",
    "features": ["5 videos per month", "Basic video quality", "Standard support"]
  }'),
  ('River', 499, 4999, 50, '{
    "description": "Professional plan with advanced features",
    "features": ["50 videos per month", "HD video quality", "Priority support", "Advanced editing tools"]
  }'),
  ('Ocean', 0, 0, 999999, '{
    "description": "Business plan with unlimited features",
    "features": ["Unlimited videos", "4K video quality", "24/7 dedicated support", "Custom integrations", "Team collaboration"]
  }')
on conflict (name) do nothing;

-- Function to automatically update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language 'plpgsql';

-- Triggers to automatically update updated_at
create trigger update_user_profiles_updated_at
    before update on user_profiles
    for each row
    execute procedure update_updated_at_column();

create trigger update_videos_updated_at
    before update on videos
    for each row
    execute procedure update_updated_at_column();

create trigger update_video_generation_stats_updated_at
    before update on video_generation_stats
    for each row
    execute procedure update_updated_at_column();

create trigger update_plans_updated_at
    before update on plans
    for each row
    execute procedure update_updated_at_column();