# Cleero - Daily Planning App

A comprehensive daily planner built with Next.js 14, designed to help you organize your today and prepare for tomorrow.

## 🚀 Features

- **Daily Planning**: Organize tasks, events, and goals for today
- **Tomorrow Preparation**: Plan ahead for tomorrow
- **Time Blocking**: Visual time management
- **Task Management**: Create, edit, and track tasks
- **Progress Tracking**: Monitor your daily productivity
- **Responsive Design**: Works on desktop and mobile

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend**: Supabase
- **State Management**: Zustand
- **Testing**: Jest + React Testing Library
- **Deployment**: GitHub Pages (Static Export)

## 📦 Project Structure

```
cleero/
├── apps/
│   └── web/                 # Next.js application
├── packages/                # Shared packages (future)
├── docs/                   # Documentation
└── tools/                  # Build tools and scripts
```

## 🏗️ Development

### Prerequisites

- Node.js 22.18.0 (managed by Volta)
- pnpm

### Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```
3. Start development server:
   ```bash
   pnpm dev
   ```
4. Open [http://localhost:3000](http://localhost:3000)

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm export` - Export static site
- `pnpm test` - Run tests
- `pnpm lint` - Run ESLint
- `pnpm type-check` - Run TypeScript checks

## 🧪 Testing

Run the test suite:

```bash
pnpm test
```

## 📝 Code Quality

This project uses:

- ESLint for code linting
- Prettier for code formatting
- Husky for git hooks
- Commitlint for conventional commits

## 🚀 Deployment

The app is deployed as a static site to GitHub Pages:

```bash
pnpm build:static
```

## 📄 License

MIT License - see LICENSE file for details.
