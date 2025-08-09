// AI provider types and interfaces

export interface ExtractedTask {
  title: string
  description?: string
  estimated_time?: number // in minutes
  due_date?: string // ISO date string
  priority?: 'high' | 'medium' | 'low'
  confidence: number // 0-1 confidence score
}

export interface AIProvider {
  id: string
  name: string
  displayName: string
  validateApiKey(apiKey: string): Promise<boolean>
  extractTasks(braindumpText: string, apiKey: string): Promise<ExtractedTask[]>
  estimateTokens(text: string): number
  getUsageCost(tokens: number): number
}

export interface AIProviderConfig {
  id: string
  name: string
  displayName: string
  apiKey?: string
  isEnabled: boolean
  isPrimary: boolean
  endpoint?: string
  models: AIModel[]
  selectedModel?: string
  rateLimit: {
    requestsPerMinute: number
    tokensPerMinute: number
  }
  pricing: {
    inputTokenCost: number // cost per 1K tokens
    outputTokenCost: number
    currency: string
  }
}

export interface AIModel {
  id: string
  name: string
  description: string
  contextLength: number
  maxTokens: number
  capabilities: string[]
}

export interface AIResponse {
  success: boolean
  tasks: ExtractedTask[]
  tokensUsed?: number
  cost?: number
  error?: string
  providerId: string
}

export interface BraindumpSession {
  id: string
  text: string
  extractedTasks: ExtractedTask[]
  providerId: string
  timestamp: Date
  tokensUsed: number
  cost: number
}

// Error types
export class AIProviderError extends Error {
  constructor(
    message: string,
    public providerId: string,
    public errorCode?: string
  ) {
    super(message)
    this.name = 'AIProviderError'
  }
}

export class RateLimitError extends AIProviderError {
  constructor(providerId: string, retryAfter?: number) {
    super('Rate limit exceeded', providerId, 'RATE_LIMIT')
    this.retryAfter = retryAfter
  }
  retryAfter?: number
}

export class InvalidAPIKeyError extends AIProviderError {
  constructor(providerId: string) {
    super('Invalid API key', providerId, 'INVALID_API_KEY')
  }
}

// Local storage keys
export const AI_STORAGE_KEYS = {
  SETTINGS: 'cleero_ai_settings',
  USAGE_STATS: 'cleero_ai_usage',
  SESSIONS: 'cleero_braindump_sessions',
} as const
