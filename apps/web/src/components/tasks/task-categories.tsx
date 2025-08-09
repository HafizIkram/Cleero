'use client'

import React from 'react'
import { useTaskStore } from '@/store/tasks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Plus, X } from 'lucide-react'

interface TaskCategoriesProps {
  onCategorySelect?: (categoryId: string) => void
  selectedCategory?: string
}

export function TaskCategories({ onCategorySelect, selectedCategory }: TaskCategoriesProps) {
  const { categories, loading, createCategory, deleteCategory, fetchCategories } = useTaskStore()
  const [isCreating, setIsCreating] = React.useState(false)
  const [newCategory, setNewCategory] = React.useState({
    name: '',
    color: '#3b82f6',
  })

  React.useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCategory.name.trim()) return

    try {
      await createCategory({
        name: newCategory.name.trim(),
        color: newCategory.color,
      })
      setNewCategory({ name: '', color: '#3b82f6' })
      setIsCreating(false)
    } catch (error) {
      console.error('Failed to create category:', error)
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      await deleteCategory(categoryId)
    }
  }

  if (loading && categories.length === 0) {
    return (
      <div className="flex h-20 items-center justify-center">
        <div className="border-primary h-6 w-6 animate-spin rounded-full border-b-2" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Categories</h3>
        <Button variant="outline" size="sm" onClick={() => setIsCreating(!isCreating)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateCategory} className="space-y-3 rounded-lg border p-4">
          <div className="space-y-2">
            <Label htmlFor="category-name">Category Name</Label>
            <Input
              id="category-name"
              value={newCategory.name}
              onChange={e => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter category name..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-color">Color</Label>
            <div className="flex items-center gap-2">
              <input
                id="category-color"
                type="color"
                value={newCategory.color}
                onChange={e => setNewCategory(prev => ({ ...prev, color: e.target.value }))}
                className="h-10 w-16 cursor-pointer rounded border"
              />
              <Input
                value={newCategory.color}
                onChange={e => setNewCategory(prev => ({ ...prev, color: e.target.value }))}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Create
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setIsCreating(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {categories.length === 0 && !isCreating ? (
        <p className="text-muted-foreground py-8 text-center">
          No categories yet. Create your first category to organize your tasks.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {onCategorySelect && (
            <Badge
              variant={selectedCategory === '' ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => onCategorySelect('')}
            >
              All Tasks
            </Badge>
          )}
          {categories.map(category => (
            <div key={category.id} className="group relative">
              <Badge
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                style={{
                  backgroundColor:
                    selectedCategory === category.id ? category.color : category.color + '20',
                  borderColor: category.color,
                  color: selectedCategory === category.id ? 'white' : category.color,
                }}
                className={`cursor-pointer transition-colors ${
                  onCategorySelect ? 'hover:opacity-80' : ''
                }`}
                onClick={() => onCategorySelect?.(category.id)}
              >
                {category.name}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90 absolute -right-2 -top-2 h-5 w-5 p-0 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={e => {
                  e.stopPropagation()
                  handleDeleteCategory(category.id)
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TaskCategories
