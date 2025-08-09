'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Brain, Wand2, AlertCircle, CheckCircle } from 'lucide-react'
import { aiManager } from '@/lib/ai'
import { useTaskStore } from '@/store/tasks'
import type { ExtractedTask, AIResponse } from '@/lib/ai'

export default function BraindumpPage() {
  const [braindumpText, setBraindumpText] = useState('')
  const [selectedProvider, setSelectedProvider] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isAddingTasks, setIsAddingTasks] = useState(false)
  const [extractedTasks, setExtractedTasks] = useState<ExtractedTask[]>([])
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const router = useRouter()
  const { createTask } = useTaskStore()

  const providers = aiManager.getAllProviders()

  const handleExtractTasks = async () => {
    if (!braindumpText.trim() || !apiKey.trim()) {
      setError('Please enter both braindump text and API key')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const response: AIResponse = await aiManager.extractTasks(
        selectedProvider,
        braindumpText,
        apiKey
      )

      if (response.success) {
        setExtractedTasks(response.tasks)
        aiManager.saveApiKey(selectedProvider, apiKey)
      } else {
        setError(response.error || 'Failed to extract tasks')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleProviderChange = (providerId: string) => {
    setSelectedProvider(providerId)
    const savedKey = aiManager.getApiKey(providerId)
    if (savedKey) {
      setApiKey(savedKey)
    }
  }

  const handleAddAllTasks = async () => {
    if (extractedTasks.length === 0) return

    setIsAddingTasks(true)
    setError(null)
    setSuccessMessage(null)

    try {
      // Convert ExtractedTask to Task format and create each task
      for (const extractedTask of extractedTasks) {
        const taskData = {
          title: extractedTask.title,
          description: extractedTask.description || '',
          completed: false,
          priority: extractedTask.priority || 'medium',
          due_date: extractedTask.due_date || undefined,
        }

        await createTask(taskData)
      }

      setSuccessMessage(`Successfully added ${extractedTasks.length} tasks to your task list!`)

      // Clear the braindump and tasks after successful addition
      setTimeout(() => {
        setBraindumpText('')
        setExtractedTasks([])
        setSuccessMessage(null)
        // Navigate to tasks page
        router.push('/tasks')
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add tasks to Cleero')
    } finally {
      setIsAddingTasks(false)
    }
  }

  const currentProvider = providers.find(p => p.id === selectedProvider)

  return (
    <div className="container mx-auto max-w-6xl p-6">
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">AI Braindump</h1>
            <p className="text-gray-600">Transform your thoughts into actionable tasks</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">Your braindump</label>
            <textarea
              value={braindumpText}
              onChange={e => setBraindumpText(e.target.value)}
              placeholder="Dump all your thoughts, ideas, and tasks here..."
              className="h-64 w-full resize-none rounded-lg border border-gray-300 p-4 focus:border-transparent focus:ring-2 focus:ring-blue-500"
              disabled={isProcessing}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">AI Provider</label>
            <select
              value={selectedProvider}
              onChange={e => handleProviderChange(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 focus:border-transparent focus:ring-2 focus:ring-blue-500"
              disabled={isProcessing}
            >
              {providers.map(provider => (
                <option key={provider.id} value={provider.id}>
                  {provider.name}
                </option>
              ))}
            </select>
            {currentProvider && (
              <p className="mt-1 text-sm text-gray-500">{currentProvider.name}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              API Key for {currentProvider?.name}
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
              placeholder="Enter your API key..."
              className="w-full rounded-lg border border-gray-300 p-3 focus:border-transparent focus:ring-2 focus:ring-blue-500"
              disabled={isProcessing}
            />
            <p className="mt-1 text-xs text-gray-500">
              Your API key is stored locally and never sent to our servers
            </p>
          </div>

          <button
            onClick={handleExtractTasks}
            disabled={isProcessing || !braindumpText.trim() || !apiKey.trim()}
            className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600 px-6 py-3 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Wand2 className="h-4 w-4" />
            <span>{isProcessing ? 'Extracting Tasks...' : 'Extract Tasks'}</span>
          </button>

          {error && (
            <div className="flex items-center space-x-2 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="flex items-center space-x-2 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
              <CheckCircle className="h-4 w-4" />
              <span>{successMessage}</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="mb-4 text-xl font-semibold text-gray-900">
              Extracted Tasks ({extractedTasks.length})
            </h2>

            {extractedTasks.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <Brain className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>No tasks extracted yet</p>
                <p className="text-sm">
                  Enter your braindump and click &ldquo;Extract Tasks&rdquo;
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {extractedTasks.map((task, index) => (
                  <div
                    key={index}
                    className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-2 flex items-start justify-between">
                      <h3 className="font-medium text-gray-900">{task.title}</h3>
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          task.priority === 'high'
                            ? 'bg-red-100 text-red-700'
                            : task.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {task.priority}
                      </span>
                    </div>

                    {task.description && (
                      <p className="mb-2 text-sm text-gray-600">{task.description}</p>
                    )}

                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      {task.estimated_time && <span>⏱️ {task.estimated_time} min</span>}
                      {task.due_date && <span>📅 {task.due_date}</span>}
                      <span>🎯 {Math.round((task.confidence || 0) * 100)}% confidence</span>
                    </div>
                  </div>
                ))}

                <button
                  onClick={handleAddAllTasks}
                  disabled={isAddingTasks || extractedTasks.length === 0}
                  className="mt-6 w-full rounded-lg bg-green-600 px-6 py-3 text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isAddingTasks ? 'Adding Tasks...' : 'Add All Tasks to Cleero'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
