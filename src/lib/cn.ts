import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** className 合并：clsx 处理条件，twMerge 处理 tailwind 冲突 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
