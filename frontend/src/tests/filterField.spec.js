import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import { elegirOpcion, valorSeleccionado } from './helpers/select'
import FilterField from '../components/common/FilterField.vue'

const OPCIONES = [
  { value: '', label: 'Todos' },
  { value: '1', label: 'Alimentacion' },
  { value: '2', label: 'Energia' },
]

function montar(overrides = {}) {
  const wrapper = mount(FilterField, {
    props: {
      label: 'Departamento',
      options: OPCIONES,
      modelValue: '',
      testid: 'capacity-filter-department',
      ...overrides,
    },
  })
  return wrapper
}

/** El disparador del desplegable. */
function disparador(wrapper) {
  return wrapper.get('[data-testid="capacity-filter-department"]')
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('FilterField', () => {
  it('el disparador lleva el valor del modelValue y su testid', async () => {
    const wrapper = montar()

    expect(disparador(wrapper).attributes('data-testid')).toBe('capacity-filter-department')
    // Con la opcion vacia seleccionada, el disparador muestra su etiqueta.
    expect(valorSeleccionado(wrapper, 'capacity-filter-department')).toBe('Todos')

    const actualizado = montar({ modelValue: '2' })
    await flushPromises()
    expect(valorSeleccionado(actualizado, 'capacity-filter-department')).toBe('Energia')
  })

  it('la etiqueta nombra el campo y el disparador la apunta', () => {
    const wrapper = montar()

    // El `label` envuelve al disparador.
    const label = wrapper.get('label')
    expect(label.classes()).toContain('inline-flex')
    expect(label.element.contains(disparador(wrapper).element)).toBe(true)

    // El nombre accesible del campo es el de la etiqueta.
    const etiqueta = wrapper.get('label span')
    expect(disparador(wrapper).attributes('aria-labelledby')).toBe(etiqueta.attributes('id'))
    expect(etiqueta.text()).toBe('Departamento')
  })

  it('al elegir una opcion emite update:modelValue con el valor nuevo', async () => {
    const wrapper = montar()

    await elegirOpcion(wrapper, { testid: 'capacity-filter-department', valor: 'Energia' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['2']])
  })

  it('la opcion vacia vuelve a cadena vacia', async () => {
    const wrapper = montar({ modelValue: '2' })

    await elegirOpcion(wrapper, { testid: 'capacity-filter-department', valor: 'Todos' })

    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
  })

  it('sin etiquetaVisible la etiqueta es para el lector de pantalla', () => {
    const wrapper = montar()

    const span = wrapper.get('label span')
    expect(span.classes()).toContain('sr-only')
    expect(span.text()).toBe('Departamento')
  })

  it('con etiquetaVisible la etiqueta se ve a la izquierda, nunca encima', () => {
    const wrapper = montar({ etiquetaVisible: true })

    const label = wrapper.get('label')
    expect(label.classes()).toContain('inline-flex')
    expect(label.classes()).not.toContain('flex-col')

    const span = wrapper.get('label span')
    expect(span.classes()).not.toContain('sr-only')
    expect(span.text()).toBe('Departamento')
  })

  it('el desplegable lleva el ancho pasado por prop y el title con el valor', () => {
    const wrapper = montar({ ancho: 'max-w-[160px]', modelValue: '2' })

    const control = disparador(wrapper)
    expect(control.classes()).toContain('max-w-[160px]')
    expect(control.attributes('title')).toBe('Departamento: Energia')
  })

  it('sin prop de ancho el desplegable queda en el maximo por defecto', () => {
    const wrapper = montar()

    expect(disparador(wrapper).classes()).toContain('max-w-[176px]')
  })
})
