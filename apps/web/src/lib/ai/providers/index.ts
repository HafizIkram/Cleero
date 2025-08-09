export { OpenAIProvider } from './openai'
export { AnthropicProvider } from './anthropic'
export { GeminiProvider } from './gemini'
export { GroqProvider } from './groq'
export { LiteLLMProvider } from './litellm'

import { OpenAIProvider } from './openai'
import { AnthropicProvider } from './anthropic'
import { GeminiProvider } from './gemini'
import { GroqProvider } from './groq'
import { LiteLLMProvider } from './litellm'
import { AIProvider } from '../types'

// Available AI providers
export const AI_PROVIDERS: Record<string, new () => AIProvider> = {
  openai: OpenAIProvider,
  anthropic: AnthropicProvider,
  gemini: GeminiProvider,
  groq: GroqProvider,
  litellm: LiteLLMProvider,
}

// Get provider instance by ID
export function getAIProvider(providerId: string): AIProvider | null {
  const ProviderClass = AI_PROVIDERS[providerId]
  return ProviderClass ? new ProviderClass() : null
}

// Get all available provider IDs
export function getAvailableProviderIds(): string[] {
  return Object.keys(AI_PROVIDERS)
}

// Get all provider instances
export function getAllProviders(): AIProvider[] {
  return Object.values(AI_PROVIDERS).map(ProviderClass => new ProviderClass())
}

// Configure LiteLLM provider with custom URL
export function configureLiteLLM(customUrl: string): void {
  const provider = getAIProvider('litellm') as LiteLLMProvider
  if (provider && 'setBaseUrl' in provider) {
    provider.setBaseUrl(customUrl)
  }
}
