-- Enable Row Level Security
alter table auth.users enable row level security;

-- Create profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create tasks table
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  completed boolean default false not null,
  priority text check (priority in ('low', 'medium', 'high')) default 'medium' not null,
  due_date timestamptz,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create time_blocks table
create table public.time_blocks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  date date not null,
  color text default '#3b82f6',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Create daily_plans table
create table public.daily_plans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  date date not null,
  goals text,
  notes text,
  mood_rating integer check (mood_rating >= 1 and mood_rating <= 5),
  energy_rating integer check (energy_rating >= 1 and energy_rating <= 5),
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  unique(user_id, date)
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.time_blocks enable row level security;
alter table public.daily_plans enable row level security;

-- Create RLS policies for profiles
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Create RLS policies for tasks
create policy "Users can view own tasks" on public.tasks
  for select using (auth.uid() = user_id);

create policy "Users can insert own tasks" on public.tasks
  for insert with check (auth.uid() = user_id);

create policy "Users can update own tasks" on public.tasks
  for update using (auth.uid() = user_id);

create policy "Users can delete own tasks" on public.tasks
  for delete using (auth.uid() = user_id);

-- Create RLS policies for time_blocks
create policy "Users can view own time blocks" on public.time_blocks
  for select using (auth.uid() = user_id);

create policy "Users can insert own time blocks" on public.time_blocks
  for insert with check (auth.uid() = user_id);

create policy "Users can update own time blocks" on public.time_blocks
  for update using (auth.uid() = user_id);

create policy "Users can delete own time blocks" on public.time_blocks
  for delete using (auth.uid() = user_id);

-- Create RLS policies for daily_plans
create policy "Users can view own daily plans" on public.daily_plans
  for select using (auth.uid() = user_id);

create policy "Users can insert own daily plans" on public.daily_plans
  for insert with check (auth.uid() = user_id);

create policy "Users can update own daily plans" on public.daily_plans
  for update using (auth.uid() = user_id);

create policy "Users can delete own daily plans" on public.daily_plans
  for delete using (auth.uid() = user_id);

-- Create function to handle profile creation
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- Create trigger to automatically create profile for new users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create indexes for better performance
create index tasks_user_id_idx on public.tasks(user_id);
create index tasks_due_date_idx on public.tasks(due_date);
create index time_blocks_user_id_idx on public.time_blocks(user_id);
create index time_blocks_date_idx on public.time_blocks(date);
create index daily_plans_user_id_idx on public.daily_plans(user_id);
create index daily_plans_date_idx on public.daily_plans(date);
