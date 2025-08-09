'use client'

import { AuthGuard, AuthPage, UserProfile } from '@/components/auth'
import { CalendarView } from '@/components/calendar'
import { Navigation } from '@/components/navigation'

export default function CalendarPage() {
  return (
    <AuthGuard fallback={<AuthPage />}>
      <div className="bg-background min-h-screen">
        <header className="border-b">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold">Cleero</h1>
              <span className="text-muted-foreground text-sm">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Navigation />
              <UserProfile />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-6xl">
            <CalendarView />
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
