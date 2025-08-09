import {
  AIProvider,
  ExtractedTask,
  AIProviderError,
  RateLimitError,
  InvalidAPIKeyError,
} from '../types'

export class LiteLLMProvider implements AIProvider {
  readonly id = 'litellm'
  readonly name = 'LiteLLM'
  readonly displayName = 'LiteLLM'

  // Default to hosted LiteLLM, but can be overridden for self-hosted instances
  private baseUrl = 'https://litellm.sandbox.iamzone.dev'
  private maxTokens = 8000 // Configurable max tokens for responses

  // Allow setting custom URL for self-hosted instances
  setBaseUrl(url: string) {
    this.baseUrl = url.endsWith('/') ? url.slice(0, -1) : url
  }

  // Allow setting custom max tokens
  setMaxTokens(maxTokens: number) {
    this.maxTokens = Math.max(1000, Math.min(16000, maxTokens)) // Reasonable bounds
  }

  estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token (standard approximation)
    return Math.ceil(text.length / 4)
  }

  getUsageCost(tokens: number): number {
    // LiteLLM pricing varies by model, using average estimation
    // Typical range: $0.50-$3.00 per 1M input tokens
    const inputCost = (tokens * 1.5) / 1000000 // Average estimate
    const outputCost = (tokens * 0.3 * 2.5) / 1000000 // Assume 30% output ratio
    return inputCost + outputCost
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    if (!apiKey || apiKey.length < 10) {
      return false
    }

    try {
      // Test with a simple completion request
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'o3', // Use a common model for validation
          messages: [{ role: 'user', content: 'Test' }],
          max_tokens: 1,
        }),
      })

      if (response.status === 401) {
        return false
      }

      return response.ok || response.status === 400 // 400 is ok for validation
    } catch (error) {
      console.error('LiteLLM API key validation error:', error)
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

      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini', // Fast and cost-effective model for task extraction
          messages: [
            {
              role: 'system',
              content: 'You are a precise task extraction AI. Only respond with valid JSON.',
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.1,
          max_tokens: this.maxTokens, // Use configurable max tokens
          top_p: 0.8,
        }),
      })

      if (!response.ok) {
        const errorData = await response.text()

        if (response.status === 401) {
          throw new InvalidAPIKeyError(this.id)
        }
        if (response.status === 429) {
          throw new RateLimitError(this.id)
        }

        // Handle token limit errors specifically
        if (errorData.includes('max_tokens') || errorData.includes('output limit was reached')) {
          throw new AIProviderError(
            'Response was truncated due to token limits. Try with a shorter braindump or use a different model.',
            this.id
          )
        }

        throw new AIProviderError(
          `LiteLLM API error: ${response.statusText} - ${errorData}`,
          this.id
        )
      }

      const data = await response.json()

      if (
        !data.choices ||
        !data.choices[0] ||
        !data.choices[0].message ||
        !data.choices[0].message.content
      ) {
        throw new AIProviderError('Invalid response format from LiteLLM', this.id)
      }

      return this.parseTasksFromResponse(data.choices[0].message.content)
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
