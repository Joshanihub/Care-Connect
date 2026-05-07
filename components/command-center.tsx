'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Calculator,
  Calendar,
  CreditCard,
  Settings,
  Smile,
  User,
  Search,
  Plus,
  MessageSquare,
  FileText,
  Activity,
  Shield,
  Stethoscope,
} from 'lucide-react'

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'

export function CommandCenter() {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false)
    command()
  }, [])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open Command Search (Ctrl+K)"
        className="fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition-transform hover:scale-110 active:scale-95 md:h-10 md:w-auto md:px-4 md:rounded-lg md:gap-2"
      >
        <Search className="h-5 w-5" />
        <span className="hidden md:inline text-sm font-medium">Search Command...</span>
        <kbd className="hidden md:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Suggestions">
            <CommandItem onSelect={() => runCommand(() => router.push('/dashboard'))}>
              <Activity className="mr-2 h-4 w-4" />
              <span>Dashboard</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/appointments'))}>
              <Calendar className="mr-2 h-4 w-4" />
              <span>Schedule Appointment</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/messages'))}>
              <MessageSquare className="mr-2 h-4 w-4" />
              <span>Messages</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Quick Actions">
            <CommandItem onSelect={() => runCommand(() => router.push('/appointments/new'))}>
              <Plus className="mr-2 h-4 w-4" />
              <span>New Appointment</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/medical-records'))}>
              <FileText className="mr-2 h-4 w-4" />
              <span>Medical Records</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/billing'))}>
              <CreditCard className="mr-2 h-4 w-4" />
              <span>Billing & Invoices</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="System">
            <CommandItem onSelect={() => runCommand(() => router.push('/profile'))}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile Settings</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/settings'))}>
              <Settings className="mr-2 h-4 w-4" />
              <span>App Settings</span>
            </CommandItem>
            <CommandItem onSelect={() => runCommand(() => router.push('/help'))}>
              <Shield className="mr-2 h-4 w-4" />
              <span>Help & Security</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}
