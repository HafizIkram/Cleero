import {
  AIProvider,
  ExtractedTask,
  AIProviderError,
  RateLimitError,
  InvalidAPIKeyError,
} from '../types'

export class AnthropicProvider implements AIProvider {
  readonly id = 'anthropic'
  readonly name = 'Anthropic (Claude)'
  readonly displayName = 'Claude'
  readonly description = 'Claude AI for intelligent task extraction'

  estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token for Claude
    return Math.ceil(text.length / 4)
  }

  getUsageCost(tokens: number): number {
    // Claude 3 Sonnet pricing: $3 per 1M input tokens, $15 per 1M output tokens
    const inputCost = (tokens * 3) / 1000000
    const outputCost = (tokens * 0.3 * 15) / 1000000 // Assume 30% output ratio
    return inputCost + outputCost
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    if (!apiKey || !apiKey.startsWith('sk-ant-')) {
      return false
    }

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Test' }],
        }),
      })

      if (response.status === 401) {
        return false
      }

      return response.ok || response.status === 400 // 400 is ok for validation
    } catch (error) {
      console.error('Anthropic API key validation error:', error)
      return false
    }
  }

  async extractTasks(braindump: string, apiKey: string): Promise<ExtractedTask[]> {
    if (!braindump.trim()) {
      return []
    }

    if (!(await this.validateApiKey(apiKey))) {
      throw new InvalidAPIKeyError(this.id)
    }

    try {
      const prompt = this.buildTaskExtractionPrompt(braindump)

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 4000,
          temperature: 0.1,
          messages: [{ role: 'user', content: prompt }],
        }),
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new InvalidAPIKeyError(this.id)
        }
        if (response.status === 429) {
          throw new RateLimitError(this.id)
        }
        throw new AIProviderError(`Anthropic API error: ${response.statusText}`, this.id)
      }

      const data = await response.json()

      if (!data.content || !data.content[0] || !data.content[0].text) {
        throw new AIProviderError('Invalid response format from Anthropic', this.id)
      }

      return this.parseTasksFromResponse(data.content[0].text)
    } catch (error) {
      if (error instanceof AIProviderError) {
        throw error
      }
      throw new AIProviderError(
        `Failed to extract tasks: ${error instanceof Error ? error.message : 'Unknown error'}`,
        this.id
      )
    }
  }

  private buildTaskExtractionPrompt(braindump: string): string {
    return `You are a task extraction AI. Analyze the following braindump and extract actionable tasks.

BRAINDUMP:
${braindump}

INSTRUCTIONS:
1. Extract only clear, actionable tasks
2. Ignore vague ideas or general thoughts
3. Each task should be specific and completable
4. Estimate time in minutes (e.g., 30, 60, 120)
5. Assign priority: "high", "medium", or "low"
6. Set confidence (0.0-1.0) based on task clarity
7. Suggest due dates only if mentioned or implied

OUTPUT FORMAT (JSON only, no other text):
{
  "tasks": [
    {
      "title": "Clear, actionable task title",
      "description": "Optional detailed description",
      "estimated_time": 60,
      "due_date": "2024-01-15",
      "priority": "medium",
      "confidence": 0.8
    }
  ]
}

RESPOND WITH VALID JSON ONLY:`
  }

  private parseTasksFromResponse(responseText: string): ExtractedTask[] {
    try {
      // Clean up the response text
      let cleanedText = responseText.trim()

      // Extract JSON from markdown code blocks if present
      const jsonMatch = cleanedText.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/)
      if (jsonMatch) {
        cleanedText = jsonMatch[1]
      }

      // Parse JSON
      const parsed = JSON.parse(cleanedText)
      const tasks = parsed.tasks || []

      if (!Array.isArray(tasks)) {
        throw new AIProviderError('Response does not contain a valid tasks array', this.id)
      }

      // Validate and clean up tasks
      return tasks
        .filter(task => task && typeof task === 'object' && task.title)
        .map(task => ({
          title: String(task.title).trim(),
          description: task.description ? String(task.description).trim() : undefined,
          estimated_time:
            task.estimated_time && !isNaN(Number(task.estimated_time))
              ? Number(task.estimated_time)
              : undefined,
          due_date: task.due_date && this.isValidDate(task.due_date) ? task.due_date : undefined,
          priority: ['high', 'medium', 'low'].includes(task.priority) ? task.priority : 'medium',
          confidence:
            task.confidence && !isNaN(Number(task.confidence))
              ? Math.max(0, Math.min(1, Number(task.confidence)))
              : 0.8,
        }))
    } catch (error) {
      throw new AIProviderError(
        `Failed to parse tasks from response: ${error instanceof Error ? error.message : 'Invalid JSON'}`,
        this.id
      )
    }
  }

  private isValidDate(dateString: string): boolean {
    const date = new Date(dateString)
    return !isNaN(date.getTime()) && dateString.match(/^\d{4}-\d{2}-\d{2}$/) !== null
  }
}
