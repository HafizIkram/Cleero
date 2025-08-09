import { DatabaseService } from '../lib/database'

// Mock Supabase
jest.mock('../lib/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
          order: jest.fn(),
        })),
        order: jest.fn(),
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(),
        })),
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(),
          })),
        })),
      })),
      delete: jest.fn(() => ({
        eq: jest.fn(),
      })),
      upsert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn(),
        })),
      })),
    })),
  },
}))

describe('DatabaseService', () => {
  it('should be defined', () => {
    expect(DatabaseService).toBeDefined()
  })

  it('should have all profile methods', () => {
    expect(typeof DatabaseService.getProfile).toBe('function')
    expect(typeof DatabaseService.updateProfile).toBe('function')
  })

  it('should have all task methods', () => {
    expect(typeof DatabaseService.getTasks).toBe('function')
    expect(typeof DatabaseService.createTask).toBe('function')
    expect(typeof DatabaseService.updateTask).toBe('function')
    expect(typeof DatabaseService.deleteTask).toBe('function')
  })

  it('should have all time block methods', () => {
    expect(typeof DatabaseService.getTimeBlocks).toBe('function')
    expect(typeof DatabaseService.createTimeBlock).toBe('function')
    expect(typeof DatabaseService.updateTimeBlock).toBe('function')
    expect(typeof DatabaseService.deleteTimeBlock).toBe('function')
  })

  it('should have all daily plan methods', () => {
    expect(typeof DatabaseService.getDailyPlan).toBe('function')
    expect(typeof DatabaseService.createOrUpdateDailyPlan).toBe('function')
    expect(typeof DatabaseService.deleteDailyPlan).toBe('function')
  })
})
