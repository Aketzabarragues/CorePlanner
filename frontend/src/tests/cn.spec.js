import { describe, expect, it } from 'vitest'

import { cn } from '../lib/utils'

describe('cn', () => {
  it('conserva tamaño y color de texto, que no son el mismo grupo', () => {
    // Con twMerge plano, text-cp-sm se clasifica como color y cae.
    expect(cn('text-cp-sm', 'text-foreground')).toBe('text-cp-sm text-foreground')
  })

  it('dentro de un grupo gana la ultima clase', () => {
    expect(cn('text-cp-micro', 'text-cp-sm')).toBe('text-cp-sm')
    expect(cn('rounded-avatar', 'rounded-pastilla')).toBe('rounded-pastilla')
    expect(cn('shadow-tarjeta', 'shadow-flotante')).toBe('shadow-flotante')
    expect(cn('bg-primary', 'bg-card')).toBe('bg-card')
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })

  it('acepta objetos condicionales como clsx', () => {
    expect(cn('p-2', { 'p-4': true, 'm-2': false })).toBe('p-4')
  })

  it('sin argumentos devuelve cadena vacia', () => {
    expect(cn()).toBe('')
  })

  it('no confunde grupos propios entre si', () => {
    // Tamanos cp- entre si, con y sin el tamano estandar text-base.
    expect(cn('text-cp-sm', 'text-base')).toBe('text-base')
    expect(cn('text-base', 'text-cp-sm')).toBe('text-cp-sm')
    expect(cn('rounded-md', 'rounded-tarjeta')).toBe('rounded-tarjeta')
    expect(cn('shadow-lg', 'shadow-tarjeta')).toBe('shadow-tarjeta')
  })
})
