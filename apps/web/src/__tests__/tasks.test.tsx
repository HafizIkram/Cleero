import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TaskList, TaskItem, TaskForm, TaskFilters } from '../components/tasks'
import { useTaskStore } from '../store/tasks'

// Mock the task store
jest.mock('../store/tasks')
const mockUseTaskStore = useTaskStore as jest.MockedFunction<typeof useTaskStore>

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        order: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ data: [], error: null }),
        }),
      }),
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: {}, error: null }),
        }),
      }),
    }),
  },
}))

describe('Task Components', () => {
  const mockTask = {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    completed: false,
    priority: 'medium' as const,
    due_date: '2023-12-31',
    category_id: 'cat1',
    created_at: '2023-01-01',
    updated_at: '2023-01-01',
    user_id: 'user1',
  }

  const mockStore = {
    tasks: [mockTask],
    categories: [
      { id: 'cat1', name: 'Work', color: '#ff0000', user_id: 'user1', created_at: '2023-01-01' },
    ],
    loading: false,
    error: null,
    fetchTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
    toggleTask: jest.fn(),
    fetchCategories: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
    filteredTasks: jest.fn().mockReturnValue([mockTask]),
  }

  beforeEach(() => {
    mockUseTaskStore.mockReturnValue(mockStore)
  })

  describe('TaskList', () => {
    it('renders task list with tasks', () => {
      render(<TaskList />)

      expect(screen.getByText('Tasks')).toBeInTheDocument()
      expect(screen.getByText('Test Task')).toBeInTheDocument()
    })

    it('shows empty state when no tasks', () => {
      mockUseTaskStore.mockReturnValue({
        ...mockStore,
        tasks: [],
        filteredTasks: jest.fn().mockReturnValue([]),
      })

      render(<TaskList />)

      expect(screen.getByText(/No tasks yet/)).toBeInTheDocument()
    })

    it('calls onCreateTask when add button clicked', () => {
      const onCreateTask = jest.fn()
      render(<TaskList onCreateTask={onCreateTask} />)

      fireEvent.click(screen.getByText(/Add Task/))
      expect(onCreateTask).toHaveBeenCalled()
    })
  })

  describe('TaskItem', () => {
    it('renders task item with correct content', () => {
      render(<TaskItem task={mockTask} />)

      expect(screen.getByText('Test Task')).toBeInTheDocument()
      expect(screen.getByText('Test Description')).toBeInTheDocument()
      expect(screen.getByText('Medium')).toBeInTheDocument()
    })

    it('calls toggleTask when checkbox clicked', async () => {
      render(<TaskItem task={mockTask} />)

      const checkbox = screen.getByRole('checkbox')
      fireEvent.click(checkbox)

      await waitFor(() => {
        expect(mockStore.toggleTask).toHaveBeenCalledWith('1')
      })
    })

    it('calls onEdit when edit button clicked', () => {
      const onEdit = jest.fn()
      render(<TaskItem task={mockTask} onEdit={onEdit} />)

      const editButton = screen.getByRole('button', { name: /edit/i })
      fireEvent.click(editButton)

      expect(onEdit).toHaveBeenCalledWith(mockTask)
    })
  })

  describe('TaskForm', () => {
    it('renders create form when no task provided', () => {
      render(<TaskForm />)

      expect(screen.getByText('Create New Task')).toBeInTheDocument()
      expect(screen.getByLabelText(/Title/)).toBeInTheDocument()
      expect(screen.getByLabelText(/Description/)).toBeInTheDocument()
      expect(screen.getByText('Create Task')).toBeInTheDocument()
    })

    it('renders edit form when task provided', () => {
      render(<TaskForm task={mockTask} />)

      expect(screen.getByText('Edit Task')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Test Task')).toBeInTheDocument()
      expect(screen.getByText('Update Task')).toBeInTheDocument()
    })

    it('validates required fields', async () => {
      render(<TaskForm />)

      const submitButton = screen.getByText('Create Task')
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Title is required')).toBeInTheDocument()
      })
    })

    it('calls createTask when form submitted with valid data', async () => {
      render(<TaskForm />)

      fireEvent.change(screen.getByLabelText(/Title/), { target: { value: 'New Task' } })
      fireEvent.click(screen.getByText('Create Task'))

      await waitFor(() => {
        expect(mockStore.createTask).toHaveBeenCalledWith({
          title: 'New Task',
          description: '',
          priority: 'medium',
          due_date: '',
          category_id: '',
          completed: false,
        })
      })
    })
  })

  describe('TaskFilters', () => {
    const mockFilters = {
      completed: undefined,
      priority: undefined,
      category: undefined,
      search: '',
      dueDate: undefined,
    }

    it('renders filter controls', () => {
      const onChange = jest.fn()
      render(<TaskFilters filters={mockFilters} onChange={onChange} />)

      expect(screen.getByText('Filters')).toBeInTheDocument()
      expect(screen.getByLabelText(/Search/)).toBeInTheDocument()
      expect(screen.getByText(/Status/)).toBeInTheDocument()
      expect(screen.getByText(/Priority/)).toBeInTheDocument()
    })

    it('calls onChange when search input changes', () => {
      const onChange = jest.fn()
      render(<TaskFilters filters={mockFilters} onChange={onChange} />)

      fireEvent.change(screen.getByLabelText(/Search/), { target: { value: 'test' } })

      expect(onChange).toHaveBeenCalledWith({
        ...mockFilters,
        search: 'test',
      })
    })

    it('shows clear button when filters are active', () => {
      const onChange = jest.fn()
      const activeFilters = { ...mockFilters, search: 'test' }

      render(<TaskFilters filters={activeFilters} onChange={onChange} />)

      expect(screen.getByText('Clear')).toBeInTheDocument()
    })
  })
})
