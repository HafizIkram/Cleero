// Main AI module exports
export * from './types'
export * from './providers'
export { AIManager, aiManager } from './manager'

// Re-export commonly used types for convenience
export type {
  ExtractedTask,
  AIProvider,
  AIProviderConfig,
  AIResponse,
  BraindumpSession,
} from './types'
