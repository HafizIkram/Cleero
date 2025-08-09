import { render, screen, act, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import Page from '../app/page'

// Mock Supabase client to avoid initialization errors
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: jest.fn().mockReturnValue({
        data: { subscription: { unsubscribe: jest.fn() } },
      }),
    },
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
  },
}))

// Mock auth store to prevent authentication state updates during testing
jest.mock('@/store', () => ({
  useAuthStore: jest.fn(() => ({
    user: null,
    profile: null,
    loading: false,
    initialized: true,
    initialize: jest.fn(),
    signIn: jest.fn(),
    signUp: jest.fn(),
    signOut: jest.fn(),
  })),
}))

describe('Page', () => {
  it('shows authentication page when user is not signed in', async () => {
    await act(async () => {
      render(<Page />)
    })

    await waitFor(() => {
      expect(screen.getByText('Cleero')).toBeInTheDocument()
      expect(screen.getByText('Your daily planning companion')).toBeInTheDocument()
      expect(screen.getByText('Welcome back')).toBeInTheDocument()
      expect(screen.getByText('Sign in to your account to continue')).toBeInTheDocument()
    })
  })

  it('shows sign in form elements', async () => {
    await act(async () => {
      render(<Page />)
    })

    await waitFor(() => {
      expect(screen.getByLabelText('Email')).toBeInTheDocument()
      expect(screen.getByLabelText('Password')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument()
    })
  })
})
