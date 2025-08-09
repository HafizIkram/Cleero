import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Calendar, CheckSquare, Brain } from 'lucide-react'
import { usePathname } from 'next/navigation'

export const Navigation = () => {
  const pathname = usePathname()

  return (
    <nav className="flex items-center space-x-2">
      <Link href="/">
        <Button variant={pathname === '/' ? 'default' : 'ghost'} size="sm">
          <Home className="mr-2 h-4 w-4" />
          Home
        </Button>
      </Link>
      <Link href="/tasks">
        <Button variant={pathname === '/tasks' ? 'default' : 'ghost'} size="sm">
          <CheckSquare className="mr-2 h-4 w-4" />
          Tasks
        </Button>
      </Link>
      <Link href="/calendar">
        <Button variant={pathname === '/calendar' ? 'default' : 'ghost'} size="sm">
          <Calendar className="mr-2 h-4 w-4" />
          Calendar
        </Button>
      </Link>
      <Link href="/braindump">
        <Button variant={pathname === '/braindump' ? 'default' : 'ghost'} size="sm">
          <Brain className="mr-2 h-4 w-4" />
          Braindump
        </Button>
      </Link>
    </nav>
  )
}
