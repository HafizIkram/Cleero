import {
  AIProvider,
  ExtractedTask,
  AIProviderError,
  RateLimitError,
  InvalidAPIKeyError,
} from '../types'

export class GeminiProvider implements AIProvider {
  readonly id = 'gemini'
  readonly name = 'Google Gemini'
  readonly displayName = 'Gemini'
  readonly description = 'Google Gemini AI for intelligent task extraction'

  estimateTokens(text: string): number {
    // Rough estimation: ~4 characters per token for Gemini
    return Math.ceil(text.length / 4)
  }

  getUsageCost(tokens: number): number {
    // Gemini Pro pricing: $0.50 per 1M input tokens, $1.50 per 1M output tokens
    const inputCost = (tokens * 0.5) / 1000000
    const outputCost = (tokens * 0.3 * 1.5) / 1000000 // Assume 30% output ratio
    return inputCost + outputCost
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    if (!apiKey || apiKey.length < 10) {
      return false
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Test' }] }],
            generationConfig: { maxOutputTokens: 1 },
          }),
        }
      )

      if (response.status === 400) {
        const data = await response.json()
        if (data.error?.code === 401 || data.error?.status === 'UNAUTHENTICATED') {
          return false
        }
      }

      return response.ok || response.status === 400 // 400 is ok for validation
    } catch (error) {
      console.error('Gemini API key validation error:', error)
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

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 4000,
              topP: 0.8,
              topK: 10,
            },
            safetySettings: [
              {
                category: 'HARM_CATEGORY_HARASSMENT',
                threshold: 'BLOCK_MEDIUM_AND_ABOVE',
              },
              {
                category: 'HARM_CATEGORY_HATE_SPEECH',
                threshold: 'BLOCK_MEDIUM_AND_ABOVE',
              },
              {
                category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
                threshold: 'BLOCK_MEDIUM_AND_ABOVE',
              },
              {
                category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
                threshold: 'BLOCK_MEDIUM_AND_ABOVE',
              },
            ],
          }),
        }
      )

      if (!response.ok) {
        const data = await response.json()
        if (data.error?.code === 401 || data.error?.status === 'UNAUTHENTICATED') {
          throw new InvalidAPIKeyError(this.id)
        }
        if (data.error?.code === 429 || data.error?.status === 'RESOURCE_EXHAUSTED') {
          throw new RateLimitError(this.id)
        }
        throw new AIProviderError(
          `Gemini API error: ${data.error?.message || response.statusText}`,
          this.id
        )
      }

      const data = await response.json()

      if (
        !data.candidates ||
        !data.candidates[0] ||
        !data.candidates[0].content ||
        !data.candidates[0].content.parts ||
        !data.candidates[0].content.parts[0]
      ) {
        throw new AIProviderError('Invalid response format from Gemini', this.id)
      }

      return this.parseTasksFromResponse(data.candidates[0].content.parts[0].text)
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
