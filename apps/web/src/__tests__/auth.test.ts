import { render } from '@testing-library/react'
import { AuthService } from '../lib/auth'

// Mock Supabase
jest.mock('../lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
  },
}))

describe('AuthService', () => {
  it('should be defined', () => {
    expect(AuthService).toBeDefined()
  })

  it('should have all required methods', () => {
    expect(typeof AuthService.getCurrentUser).toBe('function')
    expect(typeof AuthService.signUp).toBe('function')
    expect(typeof AuthService.signIn).toBe('function')
    expect(typeof AuthService.signOut).toBe('function')
    expect(typeof AuthService.resetPassword).toBe('function')
    expect(typeof AuthService.updatePassword).toBe('function')
    expect(typeof AuthService.onAuthStateChange).toBe('function')
  })
})
