'use client'

import { useAuthStore } from '@/store'
import { Button } from '@/components/ui/button'

interface UserProfileProps {
  onSignOut?: () => void
}

export function UserProfile({ onSignOut }: UserProfileProps) {
  const { user, profile, signOut, loading } = useAuthStore()

  const handleSignOut = async () => {
    try {
      await signOut()
      onSignOut?.()
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  if (!user) return null

  return (
    <div className="flex items-center space-x-4">
      <div className="flex flex-col space-y-1">
        <p className="text-sm font-medium leading-none">{profile?.full_name || user.email}</p>
        <p className="text-muted-foreground text-xs">{user.email}</p>
      </div>
      <Button variant="outline" size="sm" onClick={handleSignOut} disabled={loading}>
        Sign out
      </Button>
    </div>
  )
}
