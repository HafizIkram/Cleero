import { AIProvider, ExtractedTask, AIResponse, BraindumpSession, AI_STORAGE_KEYS } from './types'
import { getAIProvider, getAllProviders } from './providers'

export class AIManager {
  private static instance: AIManager
  private providers: Map<string, AIProvider> = new Map()

  private constructor() {
    this.initializeProviders()
  }

  static getInstance(): AIManager {
    if (!AIManager.instance) {
      AIManager.instance = new AIManager()
    }
    return AIManager.instance
  }

  private initializeProviders(): void {
    const providers = getAllProviders()
    providers.forEach(provider => {
      this.providers.set(provider.id, provider)
    })
  }

  getProvider(providerId: string): AIProvider | null {
    return this.providers.get(providerId) || null
  }

  getAllProviders(): AIProvider[] {
    return Array.from(this.providers.values())
  }

  getAvailableProviders(): string[] {
    return Array.from(this.providers.keys())
  }

  // Configure LiteLLM with custom URL
  configureLiteLLM(customUrl: string): void {
    const provider = this.getProvider('litellm')
    if (provider && 'setBaseUrl' in provider) {
      ;(provider as any).setBaseUrl(customUrl)
    }
  }

  // Configure LiteLLM max tokens
  configureLiteLLMTokens(maxTokens: number): void {
    const provider = this.getProvider('litellm')
    if (provider && 'setMaxTokens' in provider) {
      ;(provider as any).setMaxTokens(maxTokens)
    }
  }

  async validateApiKey(providerId: string, apiKey: string): Promise<boolean> {
    const provider = this.getProvider(providerId)
    if (!provider) {
      throw new Error(`Provider ${providerId} not found`)
    }
    return provider.validateApiKey(apiKey)
  }

  async extractTasks(
    providerId: string,
    braindumpText: string,
    apiKey: string
  ): Promise<AIResponse> {
    const provider = this.getProvider(providerId)
    if (!provider) {
      return {
        success: false,
        tasks: [],
        error: `Provider ${providerId} not found`,
        providerId,
      }
    }

    try {
      const startTime = Date.now()
      const tasks = await provider.extractTasks(braindumpText, apiKey)
      const endTime = Date.now()

      // Estimate tokens and cost
      const estimatedTokens = provider.estimateTokens(braindumpText)
      const estimatedCost = provider.getUsageCost(estimatedTokens)

      // Save session to localStorage
      this.saveBraindumpSession({
        id: crypto.randomUUID(),
        text: braindumpText,
        extractedTasks: tasks,
        providerId,
        timestamp: new Date(),
        tokensUsed: estimatedTokens,
        cost: estimatedCost,
      })

      // Update usage stats
      this.updateUsageStats(providerId, estimatedTokens, estimatedCost)

      return {
        success: true,
        tasks,
        tokensUsed: estimatedTokens,
        cost: estimatedCost,
        providerId,
      }
    } catch (error) {
      return {
        success: false,
        tasks: [],
        error: error instanceof Error ? error.message : 'Unknown error',
        providerId,
      }
    }
  }

  // Settings management
  getSettings(): Record<string, any> {
    try {
      const settings = localStorage.getItem(AI_STORAGE_KEYS.SETTINGS)
      return settings ? JSON.parse(settings) : {}
    } catch {
      return {}
    }
  }

  saveSettings(settings: Record<string, any>): void {
    try {
      localStorage.setItem(AI_STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
    } catch (error) {
      console.error('Failed to save AI settings:', error)
    }
  }

  getApiKey(providerId: string): string | null {
    const settings = this.getSettings()
    return settings[`${providerId}_api_key`] || null
  }

  saveApiKey(providerId: string, apiKey: string): void {
    const settings = this.getSettings()
    settings[`${providerId}_api_key`] = apiKey
    this.saveSettings(settings)
  }

  removeApiKey(providerId: string): void {
    const settings = this.getSettings()
    delete settings[`${providerId}_api_key`]
    this.saveSettings(settings)
  }

  // Usage statistics
  private updateUsageStats(providerId: string, tokens: number, cost: number): void {
    try {
      const stats = this.getUsageStats()
      const today = new Date().toISOString().split('T')[0]

      if (!stats[providerId]) {
        stats[providerId] = {
          totalTokens: 0,
          totalCost: 0,
          requestCount: 0,
          dailyUsage: {},
        }
      }

      stats[providerId].totalTokens += tokens
      stats[providerId].totalCost += cost
      stats[providerId].requestCount += 1

      if (!stats[providerId].dailyUsage[today]) {
        stats[providerId].dailyUsage[today] = {
          tokens: 0,
          cost: 0,
          requests: 0,
        }
      }

      stats[providerId].dailyUsage[today].tokens += tokens
      stats[providerId].dailyUsage[today].cost += cost
      stats[providerId].dailyUsage[today].requests += 1

      localStorage.setItem(AI_STORAGE_KEYS.USAGE_STATS, JSON.stringify(stats))
    } catch (error) {
      console.error('Failed to update usage stats:', error)
    }
  }

  getUsageStats(): Record<string, any> {
    try {
      const stats = localStorage.getItem(AI_STORAGE_KEYS.USAGE_STATS)
      return stats ? JSON.parse(stats) : {}
    } catch {
      return {}
    }
  }

  // Session management
  private saveBraindumpSession(session: BraindumpSession): void {
    try {
      const sessions = this.getBraindumpSessions()
      sessions.unshift(session) // Add to beginning

      // Keep only last 50 sessions
      const limitedSessions = sessions.slice(0, 50)
      localStorage.setItem(AI_STORAGE_KEYS.SESSIONS, JSON.stringify(limitedSessions))
    } catch (error) {
      console.error('Failed to save braindump session:', error)
    }
  }

  getBraindumpSessions(): BraindumpSession[] {
    try {
      const sessions = localStorage.getItem(AI_STORAGE_KEYS.SESSIONS)
      return sessions ? JSON.parse(sessions) : []
    } catch {
      return []
    }
  }

  clearBraindumpSessions(): void {
    try {
      localStorage.removeItem(AI_STORAGE_KEYS.SESSIONS)
    } catch (error) {
      console.error('Failed to clear braindump sessions:', error)
    }
  }

  // Utility methods
  estimateTaskExtractionCost(text: string, providerId: string): number {
    const provider = this.getProvider(providerId)
    if (!provider) return 0

    const tokens = provider.estimateTokens(text)
    return provider.getUsageCost(tokens)
  }

  getProviderInfo(providerId: string): AIProvider | null {
    return this.getProvider(providerId)
  }
}

// Export singleton instance
export const aiManager = AIManager.getInstance()
