# 🚀 Next Phase Development Plan - Cleero AI Daily Planner

**Last Updated**: August 9, 2025  
**Current Status**: Issue #7 (AI Braindump) COMPLETED  
**Next Priority**: Issue #8 (AI Auto-Prioritization Engine)

## 📊 **Current Implementation Status**

### ✅ **COMPLETED FEATURES**

1. **Project Setup** - Next.js 14, TypeScript, Tailwind, shadcn/ui
2. **Database Design** - Supabase with RLS policies
3. **Authentication System** - Complete with AuthGuard, user management
4. **Task Management** - Full CRUD with categories, filters, stats
5. **Calendar Integration** - Monthly/weekly/daily views with event management
6. **AI Braindump & Task Extraction** - Multi-provider AI integration (OpenAI, Anthropic, Gemini, Groq, LiteLLM)

### 🎯 **OUTSTANDING ISSUES** (Priority Order)

## 🔴 **CRITICAL PRIORITY**

### **Issue #8: AI Auto-Prioritization Engine**

**Status**: NOT STARTED  
**Duration**: 2-3 days  
**Branch**: `feat/ai-auto-prioritization`

**Features to Implement**:

- [ ] "Auto-Prioritize" button on tasks page
- [ ] AI analysis of task content, deadlines, patterns
- [ ] Batch processing for all/selected tasks
- [ ] Priority suggestion with confidence scores
- [ ] User confirmation before applying changes
- [ ] Support for custom priority axes
- [ ] Integration with existing task filters

---

## 🟡 **HIGH PRIORITY**

### **Issue #9: AI Provider Management System**

**Status**: PARTIAL (basic functionality exists)  
**Duration**: 1-2 days  
**Branch**: `feat/ai-provider-management`

**Features to Implement**:

- [ ] Dedicated `/settings/ai` page
- [ ] Advanced API key management UI
- [ ] Usage tracking dashboard (tokens, costs, requests)
- [ ] Provider health checks and status indicators
- [ ] Automatic fallback configuration
- [ ] Cost estimation and budget alerts
- [ ] Model selection per provider

---

## 🟢 **MEDIUM PRIORITY**

### **Issue #10: Enhanced Task Management with AI**

**Status**: NOT STARTED  
**Duration**: 2-3 days  
**Branch**: `feat/enhanced-task-ai`

**Features to Implement**:

- [ ] Smart task suggestions and auto-categorization
- [ ] Context-aware task grouping
- [ ] AI-powered time estimation refinement
- [ ] Performance analytics with insights
- [ ] Intelligent reminders and notifications
- [ ] Task relationship mapping and dependencies

---

## 🔵 **LOW PRIORITY**

### **Issue #11: Home Dashboard**

**Status**: NOT STARTED  
**Duration**: 2-3 days  
**Branch**: `feat/home-dashboard`

**Features to Implement**:

- [ ] AI-powered daily overview
- [ ] Productivity insights and trends
- [ ] Smart goal suggestions and tracking
- [ ] Focus time recommendations
- [ ] Achievement tracking and celebrations

### **Issue #12: Settings & Personalization**

**Status**: NOT STARTED  
**Duration**: 1-2 days  
**Branch**: `feat/settings-personalization`

**Features to Implement**:

- [ ] User profile management
- [ ] Theme customization (light/dark/auto)
- [ ] Notification preferences
- [ ] Data export/import functionality
- [ ] Privacy settings and account management

---

## ⚪ **LOWEST PRIORITY**

### **Issue #13: Mobile Optimization**

**Status**: FUTURE CONSIDERATION  
**Duration**: 2-3 days  
**Branch**: `feat/mobile-optimization`

**Features to Implement**:

- [ ] Mobile-responsive improvements
- [ ] PWA capabilities (service worker, offline)
- [ ] Touch interactions optimization
- [ ] Push notifications

---

## 🏗️ **Current Technical Infrastructure**

### **AI System Architecture**

#### **Core Files Structure**:

```
apps/web/src/lib/ai/
├── types.ts          # AI interfaces and type definitions
├── manager.ts        # AIManager singleton for provider coordination
├── index.ts          # Public API exports
└── providers/
    ├── index.ts      # Provider registration and exports
    ├── openai.ts     # OpenAI provider implementation
    ├── anthropic.ts  # Anthropic Claude provider
    ├── gemini.ts     # Google Gemini provider
    ├── groq.ts       # Groq provider
    └── litellm.ts    # LiteLLM proxy provider (self-hosted support)
```

#### **AI Provider Interface** (`types.ts`):

```typescript
interface AIProvider {
  id: string
  name: string
  displayName: string
  validateApiKey(apiKey: string): Promise<boolean>
  extractTasks(braindumpText: string, apiKey: string): Promise<ExtractedTask[]>
  estimateTokens(text: string): number
  getUsageCost(tokens: number): number
}

interface ExtractedTask {
  title: string
  description?: string
  estimated_time?: number // minutes
  due_date?: string // ISO date
  priority?: 'high' | 'medium' | 'low'
  confidence: number // 0-1 score
}
```

#### **AI Manager** (`manager.ts`):

- Singleton pattern for consistent provider access
- Provider coordination and fallback handling
- API key management (localStorage)
- Session management for braindump history
- Configuration methods: `configureLiteLLM()`, `configureLiteLLMTokens()`

#### **Current Providers**:

1. **OpenAI** - GPT models with full functionality
2. **Anthropic** - Claude models with robust error handling
3. **Gemini** - Google's AI with content filtering awareness
4. **Groq** - Fast inference with token limit management
5. **LiteLLM** - Self-hosted proxy with configurable endpoints

### **Task Management System**

#### **Database Schema** (Supabase):

```sql
-- tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  completed BOOLEAN DEFAULT false,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
  due_date DATE,
  category_id UUID REFERENCES task_categories(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### **Task Store** (`apps/web/src/store/tasks.ts`):

- Zustand store with Supabase integration
- **FIXED**: All operations now include proper user authentication
- **Methods**: `createTask()`, `updateTask()`, `deleteTask()`, `fetchTasks()`, `toggleTask()`
- **Security**: RLS policy compliance with user_id filtering
- **Features**: Category management, filtering, search

#### **Task Components**:

- `TaskList` - Display with pagination and filtering
- `TaskItem` - Individual task with edit/delete/toggle
- `TaskForm` - Create/edit modal with validation
- `TaskFilters` - Search, category, priority, status filters
- `TaskStats` - Completion analytics and insights

### **Authentication System**

#### **Current Setup**:

- Supabase Auth with email/password
- `AuthGuard` component for route protection
- User session management with persistence
- Profile management component

#### **Security Implementation**:

- Row Level Security (RLS) policies for all tables
- User-scoped data access (fixed in latest session)
- API key storage in localStorage (client-side only)
- No sensitive data sent to Cleero servers

### **UI Component System**

#### **shadcn/ui Components**:

- Complete design system with Tailwind CSS
- Accessible components (Button, Input, Card, Select, etc.)
- Form handling with react-hook-form
- Toast notifications for user feedback
- Modal/dialog system for confirmations

#### **Navigation**:

- App Router with protected routes
- Navigation component with active states
- Route-based authentication guards

---

## 🎯 **IMMEDIATE NEXT STEPS: Issue #8 Implementation**

### **1. Auto-Prioritization Architecture Design**

#### **New Files to Create**:

```
apps/web/src/lib/ai/
├── prioritization.ts     # Auto-prioritization service
└── analyzers/
    ├── index.ts         # Analyzer exports
    ├── content.ts       # Task content analysis
    ├── deadline.ts      # Deadline urgency analysis
    ├── pattern.ts       # User behavior patterns
    └── priority.ts      # Priority scoring algorithms
```

#### **Priority Analysis Interface**:

```typescript
interface PriorityAnalysis {
  taskId: string
  suggestedPriority: 'high' | 'medium' | 'low'
  confidence: number // 0-1
  reasoning: {
    contentFactors: string[]
    deadlineFactors: string[]
    patternFactors: string[]
  }
  recommendedChanges?: {
    estimatedTime?: number
    category?: string
    dueDate?: string
  }
}

interface PrioritizationRequest {
  tasks: Task[]
  mode: 'all' | 'selected'
  preserveManual: boolean
  analysisDepth: 'quick' | 'detailed'
}
```

### **2. Task Management Integration**

#### **Updates Needed**:

**Task Store Enhancement** (`apps/web/src/store/tasks.ts`):

```typescript
// Add to TaskStore interface
interface TaskStore {
  // ... existing methods

  // New auto-prioritization methods
  analyzePriorities: (taskIds?: string[]) => Promise<PriorityAnalysis[]>
  applyPriorityChanges: (changes: PriorityAnalysis[]) => Promise<void>
  bulkUpdateTasks: (updates: Partial<Task>[]) => Promise<void>
}
```

**Task Page Enhancement** (`apps/web/src/app/tasks/page.tsx`):

- Add "Auto-Prioritize" button to header actions
- Implement task selection UI (checkboxes)
- Add priority analysis modal/dialog
- Confirmation flow before applying changes

### **3. AI Integration Points**

#### **Provider Utilization**:

- Use existing `aiManager` for provider access
- Leverage current API key management
- Extend prompt engineering for priority analysis
- Implement provider fallback for reliability

#### **Analysis Prompts**:

```typescript
const PRIORITY_ANALYSIS_PROMPT = `
Analyze the following tasks and assign priority levels based on:
1. Urgency indicators in title/description
2. Deadline proximity and criticality  
3. Time investment vs. impact ratio
4. Task dependencies and blockers

Tasks to analyze:
{TASK_LIST}

Response format:
{
  "analyses": [
    {
      "taskId": "uuid",
      "priority": "high|medium|low",
      "confidence": 0.85,
      "reasoning": "Detailed explanation...",
      "timeEstimate": 120,
      "urgencyScore": 0.9
    }
  ]
}
`
```

### **4. UI Components to Create**

#### **Auto-Prioritization Components**:

```
apps/web/src/components/tasks/
├── auto-prioritize-button.tsx    # Main trigger button
├── priority-analysis-modal.tsx   # Review changes before applying
├── priority-analysis-item.tsx    # Individual task analysis display
└── prioritization-settings.tsx   # User preferences for analysis
```

#### **Enhanced Task Components**:

- Add selection checkboxes to `TaskItem`
- Extend `TaskFilters` with priority-based sorting
- Update `TaskStats` with priority distribution

### **5. Implementation Steps (Day-by-Day)**

#### **Day 1: Core Prioritization Engine**

1. Create `prioritization.ts` service
2. Implement basic content analysis
3. Add deadline urgency calculation
4. Create priority scoring algorithm
5. Unit tests for analysis functions

#### **Day 2: AI Integration & UI**

1. Integrate with existing AI providers
2. Create auto-prioritize button component
3. Implement task selection UI
4. Add priority analysis modal
5. Connect to task store

#### **Day 3: Polish & Advanced Features**

1. Add user preferences for analysis
2. Implement batch processing optimization
3. Add progress indicators and loading states
4. Create comprehensive error handling
5. Integration testing and refinement

---

## 🔧 **Development Environment Setup**

### **Current Tech Stack**:

- **Framework**: Next.js 14.2.31 with App Router
- **Language**: TypeScript with strict mode
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand for client state
- **Database**: Supabase (PostgreSQL + Auth + Real-time)
- **AI Integration**: Multi-provider client-side architecture
- **Testing**: Jest + React Testing Library
- **Deployment**: Static export compatible

### **Development Commands**:

```bash
# Start development server
npm run dev

# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint

# Build for production
npm run build
```

### **Key Environment Variables**:

```bash
# Required in .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional AI provider endpoints
NEXT_PUBLIC_LITELLM_URL=your_litellm_endpoint
```

---

## 🚨 **Important Context from Recent Session**

### **Critical Fixes Applied**:

1. **Authentication Fix** - Task store now properly includes `user_id`:
   - Fixed RLS policy violations
   - All CRUD operations now user-scoped
   - Proper authentication checks in all methods

2. **LiteLLM Configuration**:
   - Supports self-hosted instances via `setBaseUrl()`
   - Configurable token limits via `setMaxTokens()`
   - Enhanced error handling for token limit issues

3. **Braindump Integration**:
   - "Add All Tasks to Cleero" button is fully functional
   - Proper task format conversion (ExtractedTask → Task)
   - Success feedback and auto-navigation to tasks page

### **File Conflicts Resolved**:

- Removed conflicting Pages Router files
- Clean App Router implementation
- No more page/app route conflicts

---

## 📝 **Consolidated AI Provider Documentation**

### **LiteLLM Configuration**:

```typescript
// Configure custom endpoint (self-hosted)
aiManager.configureLiteLLM('https://your-litellm-instance.com')

// Configure token limits
aiManager.configureLiteLLMTokens(12000) // Max: 16000

// Environment variable configuration
NEXT_PUBLIC_LITELLM_URL=https://your-instance.com
```

### **Token Limit Troubleshooting**:

- Default increased from 4000 → 8000 tokens
- Configurable up to 16000 tokens per request
- Automatic error detection for token limit issues
- Helpful error messages guide users to solutions

### **Provider Status**:

- **OpenAI**: ✅ Fully functional
- **Anthropic**: ✅ Fully functional
- **Gemini**: ✅ Fully functional
- **Groq**: ✅ Fully functional
- **LiteLLM**: ✅ Fully functional (self-hosted support)

---

## 🎯 **Quick Start Checklist for Next Session**

### **Before Starting Issue #8**:

- [ ] Ensure development server runs (`npm run dev`)
- [ ] Verify all tests pass (`npm test`)
- [ ] Confirm AI braindump functionality works
- [ ] Test task creation/management
- [ ] Review task store authentication fixes

### **Issue #8 Implementation Order**:

1. **Start with prioritization service** (`lib/ai/prioritization.ts`)
2. **Create analysis interfaces** and types
3. **Implement content analysis** algorithms
4. **Add AI provider integration** for priority analysis
5. **Build UI components** (button, modal, selection)
6. **Integrate with task store** and existing components
7. **Add comprehensive testing** and error handling

### **Key Integration Points**:

- Leverage existing `aiManager` and provider infrastructure
- Extend current task store with new prioritization methods
- Utilize established UI patterns and components
- Follow existing authentication and security patterns

---

## 🔗 **Critical File References**

### **Core AI Files**:

- `apps/web/src/lib/ai/manager.ts` - Main AI coordination
- `apps/web/src/lib/ai/types.ts` - Type definitions
- `apps/web/src/lib/ai/providers/index.ts` - Provider registry

### **Task Management**:

- `apps/web/src/store/tasks.ts` - Task state and operations
- `apps/web/src/app/tasks/page.tsx` - Main tasks interface
- `apps/web/src/components/tasks/` - Task UI components

### **Authentication**:

- `apps/web/src/lib/supabase.ts` - Database client
- `apps/web/src/components/auth/` - Auth components

### **Navigation & Layout**:

- `apps/web/src/components/navigation.tsx` - Main navigation
- `apps/web/src/app/layout.tsx` - Root layout

---

**🚀 Ready to continue with Issue #8: AI Auto-Prioritization Engine implementation!**

The codebase is clean, well-documented, and ready for the next phase of development. All foundational systems are in place and tested.
