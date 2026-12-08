import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Standard 21st.dev / shadcn class-name merge utility.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
