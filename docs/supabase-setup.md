# Supabase Environment Setup Guide

This document provides instructions for setting up Supabase for the Cleero daily planner application.

## 1. Create Supabase Project

1. Go to [Supabase](https://supabase.com) and sign up/sign in
2. Click "New Project"
3. Choose your organization
4. Fill in project details:
   - **Name**: `cleero-daily-planner`
   - **Database Password**: Generate a secure password (save it!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Start with Free tier
5. Click "Create new project"

## 2. Get Project Configuration

Once your project is created:

1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (under Project Configuration)
   - **anon public** key (under Project API keys)
   - **service_role** key (optional, for server-side operations)

## 3. Configure Environment Variables

1. Copy the example environment file:

   ```bash
   cp apps/web/.env.example apps/web/.env.local
   ```

2. Edit `apps/web/.env.local` and add your Supabase values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

## 4. Set Up Database Schema

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `apps/web/supabase/migrations/001_initial_schema.sql`
3. Paste it into the SQL Editor and click "Run"

This will create:

- `profiles` table for user profiles
- `tasks` table for todo items
- `time_blocks` table for calendar events
- `daily_plans` table for daily planning data
- Row Level Security (RLS) policies
- Automatic profile creation trigger

## 5. Configure Authentication

1. Go to **Authentication** → **Settings**
2. Configure your authentication providers:
   - **Email**: Enable email authentication
   - **Social Providers**: Optionally add Google, GitHub, etc.

3. Set up email templates (optional):
   - Go to **Authentication** → **Email Templates**
   - Customize confirmation and reset password emails

## 6. Test the Setup

1. Start your development server:

   ```bash
   npm run dev
   ```

2. The application should now connect to Supabase
3. Check the browser console for any connection errors
4. Try creating a user account to test the full flow

## 7. Database Structure

### Tables Created:

- **profiles**: User profile information
  - Links to `auth.users` table
  - Stores additional user metadata

- **tasks**: Todo/task items
  - User-specific with RLS
  - Supports priority levels and due dates

- **time_blocks**: Calendar time blocks
  - For time blocking and scheduling
  - User-specific with date filtering

- **daily_plans**: Daily planning metadata
  - Goals, notes, mood/energy ratings
  - One per user per day

### Security:

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Automatic profile creation for new users

## 8. Next Steps

With Supabase configured, you can now:

- Build authentication components
- Create task management UI
- Implement time blocking features
- Add daily planning functionality

## Troubleshooting

**Common Issues:**

1. **Connection errors**: Check your environment variables
2. **RLS errors**: Ensure user is authenticated before database operations
3. **Policy errors**: Verify RLS policies are correctly set up

**Useful Supabase Features:**

- **Table Editor**: Browse and edit data
- **SQL Editor**: Run custom queries
- **API Docs**: Auto-generated based on your schema
- **Logs**: Monitor real-time activity
