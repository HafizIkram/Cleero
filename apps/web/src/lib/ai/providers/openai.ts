import {
  AIProvider,
  ExtractedTask,
  AIProviderError,
  InvalidAPIKeyError,
  RateLimitError,
} from '../types'

export class OpenAIProvider implements AIProvider {
  id = 'openai'
  name = 'openai'
  displayName = 'OpenAI'

  private readonly endpoint = 'https://api.openai.com/v1/chat/completions'
  private readonly model = 'gpt-3.5-turbo'

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      })
      return response.ok
    } catch (error) {
      return false
    }
  }

  async extractTasks(braindumpText: string, apiKey: string): Promise<ExtractedTask[]> {
    const prompt = this.createExtractionPrompt(braindumpText)

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content:
                'You are a helpful assistant that extracts structured tasks from free-form text. Always respond with valid JSON.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }),
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new InvalidAPIKeyError(this.id)
        }
        if (response.status === 429) {
          const retryAfter = response.headers.get('retry-after')
          throw new RateLimitError(this.id, retryAfter ? parseInt(retryAfter) : undefined)
        }
        throw new AIProviderError(`HTTP ${response.status}: ${response.statusText}`, this.id)
      }

      const data = await response.json()
      const content = data.choices?.[0]?.message?.content

      if (!content) {
        throw new AIProviderError('No content received from OpenAI', this.id)
      }

      return this.parseTasksFromResponse(content)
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

  estimateTokens(text: string): number {
    // Rough estimation: 1 token ≈ 4 characters for English text
    return Math.ceil(text.length / 4)
  }

  getUsageCost(tokens: number): number {
    // OpenAI GPT-3.5-turbo pricing (as of 2024)
    const inputCostPer1K = 0.0015 // $0.0015 per 1K tokens
    return (tokens / 1000) * inputCostPer1K
  }

  private createExtractionPrompt(braindumpText: string): string {
    return `
Extract structured tasks from the following braindump text. For each task you identify, provide:
- title: A clear, concise task title (required)
- description: Additional details if available (optional)
- estimated_time: Time estimate in minutes if mentioned or can be inferred (optional)
- due_date: Due date in ISO format (YYYY-MM-DD) if mentioned (optional)
- priority: high, medium, or low based on urgency indicators (optional, default: medium)
- confidence: Your confidence in this extraction (0.0 to 1.0)

Return the result as a JSON array of task objects. If no tasks are found, return an empty array.

Example format:
[
  {
    "title": "Schedule dentist appointment",
    "description": "Call Dr. Smith's office to book cleaning",
    "estimated_time": 15,
    "due_date": "2025-08-15",
    "priority": "medium",
    "confidence": 0.9
  }
]

Braindump text:
${braindumpText}

JSON response:`.trim()
  }

  private parseTasksFromResponse(content: string): ExtractedTask[] {
    try {
      // Extract JSON from response (handle cases where AI adds extra text)
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      if (!jsonMatch) {
        // Try to find any JSON object
        const objectMatch = content.match(/\{[\s\S]*\}/)
        if (objectMatch) {
          return [JSON.parse(objectMatch[0])]
        }
        return []
      }

      const tasks = JSON.parse(jsonMatch[0])
      if (!Array.isArray(tasks)) {
        return []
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
    return date instanceof Date && !isNaN(date.getTime())
  }
}
