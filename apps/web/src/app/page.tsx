'use client'

import { AuthGuard, AuthPage, UserProfile } from '@/components/auth'

export default function HomePage() {
  return (
    <AuthGuard fallback={<AuthPage />}>
      <div className="bg-background min-h-screen">
        <header className="border-b">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold">dziś</h1>
              <span className="text-muted-foreground text-sm">
                {new Date().toLocaleDateString('pl-PL', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <UserProfile />
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="text-foreground mb-4 text-4xl font-bold">
              Welcome to your daily planner
            </h2>
            <p className="text-muted-foreground mb-8 text-xl">
              Organize your today, prepare for tomorrow
            </p>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg border p-6">
                <h3 className="mb-2 text-lg font-semibold">Tasks</h3>
                <p className="text-muted-foreground text-sm">
                  Manage your daily tasks and track your progress
                </p>
              </div>
              <div className="rounded-lg border p-6">
                <h3 className="mb-2 text-lg font-semibold">Time Blocks</h3>
                <p className="text-muted-foreground text-sm">
                  Plan your day with time blocking and scheduling
                </p>
              </div>
              <div className="rounded-lg border p-6">
                <h3 className="mb-2 text-lg font-semibold">Daily Planning</h3>
                <p className="text-muted-foreground text-sm">
                  Set goals and reflect on your daily journey
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
