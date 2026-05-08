import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Returns a time-based greeting message
 */
export function getTimeBasedGreeting(): string {
  const hour = new Date().getHours()
  
  if (hour >= 5 && hour < 12) {
    return 'Good Morning'
  } else if (hour >= 12 && hour < 17) {
    return 'Good Afternoon'
  } else if (hour >= 17 && hour < 21) {
    return 'Good Evening'
  } else {
    return 'Good Night'
  }
}

/**
 * Formats a user's full name with proper fallbacks
 */
export function formatUserName(firstName?: string | null, lastName?: string | null): string {
  if (!firstName && !lastName) return 'User'
  if (!firstName) return lastName || 'User'
  if (!lastName) return firstName
  
  return `${firstName} ${lastName}`
}

/**
 * Gets the user's display name with proper fallbacks
 */
export function getUserDisplayName(profile?: { first_name?: string | null; last_name?: string | null } | null): string {
  if (!profile) return 'User'
  return formatUserName(profile.first_name, profile.last_name)
}

/**
 * Gets the user's initials for avatars
 */
export function getUserInitials(firstName?: string | null, lastName?: string | null): string {
  if (!firstName && !lastName) return 'U'
  if (!firstName) return lastName?.charAt(0).toUpperCase() || 'U'
  if (!lastName) return firstName.charAt(0).toUpperCase()
  
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}
