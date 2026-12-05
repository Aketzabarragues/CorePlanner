import { describe, expect, it } from 'vitest'

import { cn } from '../lib/utils'

describe('cn', () => {
  it('conserva tamaño y color de texto, que no son el mismo grupo', () => {
    // twMerge distingue tamaño (text-sm) de color de texto (text-foreground).
    expect(cn('text-sm', 'text-foreground')).toBe('text-sm text-foreground')
  })

  it('dentro de un grupo gana la ultima clase', () => {
    expect(cn('text-xs', 'text-sm')).toBe('text-sm')
    expect(cn('rounded-lg', 'rounded-full')).toBe('rounded-full')
    expect(cn('shadow-sm', 'shadow-lg')).toBe('shadow-lg')
    expect(cn('bg-primary', 'bg-card')).toBe('bg-card')
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })

  it('acepta objetos condicionales como clsx', () => {
    expect(cn('p-2', { 'p-4': true, 'm-2': false })).toBe('p-4')
  })

  it('sin argumentos devuelve cadena vacia', () => {
    expect(cn()).toBe('')
  })

  it('no confunde grupos entre si', () => {
    // Tamaños estándar entre si, y frente al color de texto.
    expect(cn('text-sm', 'text-base')).toBe('text-base')
    expect(cn('text-base', 'text-sm')).toBe('text-sm')
    expect(cn('rounded-md', 'rounded-lg')).toBe('rounded-lg')
    expect(cn('shadow-lg', 'shadow-sm')).toBe('shadow-sm')
  })
})