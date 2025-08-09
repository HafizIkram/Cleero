import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import Page from '../app/page'

describe('Page', () => {
  it('renders the landing page with correct content', () => {
    render(<Page />)
    
    expect(screen.getByText('dziś')).toBeInTheDocument()
    expect(screen.getByText(/A zero-cost, privacy-respecting web app/)).toBeInTheDocument()
    expect(screen.getByText('Privacy First')).toBeInTheDocument()
    expect(screen.getByText('AI-Powered')).toBeInTheDocument()
    expect(screen.getByText('Zero Cost')).toBeInTheDocument()
  })

  it('renders feature cards with descriptions', () => {
    render(<Page />)
    
    expect(screen.getByText(/Your data stays yours/)).toBeInTheDocument()
    expect(screen.getByText(/Transform brain-dumps into organized/)).toBeInTheDocument()
    expect(screen.getByText(/Built on Supabase free tier/)).toBeInTheDocument()
  })
})