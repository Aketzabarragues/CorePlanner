import { flushPromises, mount } from '@vue/test-utils'
import { h } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import { elegirOpcion, valorSeleccionado } from './helpers/select'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardTitle } from '../components/ui/card'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'
import { Progress } from '../components/ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import { Sheet, SheetContent } from '../components/ui/sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip'

// Los portales de reka montan el contenido en document.body; se limpia entre
// tests para que no se acumulen.
afterEach(() => {
  document.body.innerHTML = ''
})

describe('Button', () => {
  it('renderiza el texto y cambia la clase segun la variante', () => {
    const porDefecto = mount(Button, { slots: { default: 'Guardar' } })
    expect(porDefecto.text()).toBe('Guardar')
    expect(porDefecto.element.className).toContain('bg-primary')

    const contorno = mount(Button, { props: { variant: 'outline' } })
    expect(contorno.element.className).toContain('bg-background')
  })

  it('conserva la clase externa junto a las de variante', () => {
    const wrapper = mount(Button, { props: { class: 'mi-clase' } })
    expect(wrapper.element.className).toContain('mi-clase')
    expect(wrapper.element.className).toContain('bg-primary')
  })
})

describe('Badge', () => {
  it('renderiza el texto y la clase de variante', () => {
    const porDefecto = mount(Badge, { slots: { default: 'Nuevo' } })
    expect(porDefecto.text()).toBe('Nuevo')
    expect(porDefecto.element.className).toContain('bg-primary')

    const secundaria = mount(Badge, { props: { variant: 'secondary' } })
    expect(secundaria.element.className).toContain('bg-secondary')
  })
})

describe('Card', () => {
  it('renderiza su contenido dentro de la tarjeta', () => {
    const wrapper = mount(Card, {
      slots: { default: () => h(CardContent, null, 'Contenido') },
    })
    expect(wrapper.text()).toContain('Contenido')
  })

  it('as="section" renderiza un section y CardTitle as="h2" un h2', () => {
    const wrapper = mount(Card, {
      props: { as: 'section' },
      slots: { default: () => h(CardTitle, { as: 'h2' }, 'Titulo') },
    })
    expect(wrapper.element.tagName).toBe('SECTION')
    const titulo = wrapper.element.querySelector('h2')
    expect(titulo).not.toBeNull()
    expect(titulo.textContent).toBe('Titulo')
  })
})

describe('Avatar', () => {
  it('AvatarFallback renderiza las iniciales y conserva la clase externa', () => {
    const wrapper = mount(Avatar, {
      props: { class: 'mi-avatar' },
      slots: { default: () => h(AvatarFallback, null, 'AL') },
    })
    expect(wrapper.text()).toContain('AL')
    expect(wrapper.element.className).toContain('mi-avatar')
    expect(wrapper.element.className).toContain('rounded-full')
  })
})

describe('Progress', () => {
  it('traduce modelValue en translateX del indicador y lleva role progressbar', () => {
    const wrapper = mount(Progress, { props: { modelValue: 40, max: 100 } })
    expect(wrapper.element.getAttribute('role')).toBe('progressbar')
    const indicador = wrapper.element.firstElementChild
    expect(indicador.getAttribute('style')).toContain('translateX(-60%)')
  })
})

describe('Popover', () => {
  it('el contenido se monta en document.body al pulsar y se cierra al volver a pulsar', async () => {
    const wrapper = mount(
      {
        components: { Popover, PopoverContent, PopoverTrigger, Button },
        template: `
          <Popover>
            <PopoverTrigger as-child>
              <Button data-testid="popover-trigger">Abrir</Button>
            </PopoverTrigger>
            <PopoverContent>
              <p>Contenido del popover</p>
            </PopoverContent>
          </Popover>
        `,
      },
      { attachTo: document.body },
    )

    const disparador = wrapper.get('[data-testid="popover-trigger"]')
    expect(document.body.textContent).not.toContain('Contenido del popover')

    await disparador.trigger('click')
    await flushPromises()
    const contenido = document.body.querySelector('[role="dialog"]')
    expect(contenido, 'el contenido del popover debe ir en document.body').not.toBeNull()
    expect(document.body.contains(contenido)).toBe(true)
    expect(contenido.textContent).toContain('Contenido del popover')
    expect(wrapper.element.textContent).not.toContain('Contenido del popover')

    await disparador.trigger('click')
    await flushPromises()
    expect(document.body.textContent).not.toContain('Contenido del popover')

    wrapper.unmount()
  })
})

describe('Tooltip', () => {
  it('el contenido aparece en document.body al pasar el puntero y el disparador lleva aria-describedby', async () => {
    const wrapper = mount(
      {
        components: {
          Tooltip,
          TooltipContent,
          TooltipProvider,
          TooltipTrigger,
          Button,
        },
        template: `
          <TooltipProvider :delay-duration="0">
            <Tooltip>
              <TooltipTrigger as-child>
                <Button data-testid="tooltip-trigger">Info</Button>
              </TooltipTrigger>
              <TooltipContent>Dato extra</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        `,
      },
      { attachTo: document.body },
    )

    const disparador = wrapper.get('[data-testid="tooltip-trigger"]')

    await disparador.trigger('pointermove')
    await flushPromises()

    const contenido = document.body.querySelector('[role="tooltip"]')
    expect(contenido, 'el contenido del tooltip debe ir en document.body').not.toBeNull()
    expect(contenido.textContent).toContain('Dato extra')
    expect(disparador.attributes('aria-describedby')).toBeTruthy()

    wrapper.unmount()
  })
})

describe('Select', () => {
  const montarSelect = () =>
    mount(
      {
        components: {
          Select,
          SelectContent,
          SelectGroup,
          SelectItem,
          SelectTrigger,
          SelectValue,
        },
        data: () => ({ valor: null }),
        template: `
          <Select v-model="valor">
            <SelectTrigger data-testid="select-trigger">
              <SelectValue placeholder="Elegir" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="a">Opcion A</SelectItem>
                <SelectItem value="b">Opcion B</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        `,
      },
      { attachTo: document.body },
    )

  it('abre la lista en document.body al pulsar el disparador', async () => {
    const wrapper = montarSelect()

    expect(document.body.textContent).not.toContain('Opcion B')

    await wrapper.get('[data-testid="select-trigger"]').trigger('pointerdown')
    await flushPromises()

    const lista = document.body.querySelector('[role="listbox"]')
    expect(lista, 'la lista debe ir en document.body').not.toBeNull()
    expect(lista.textContent).toContain('Opcion A')
    expect(lista.textContent).toContain('Opcion B')

    wrapper.unmount()
  })

  it('emite update:modelValue con el valor al elegir una opcion', async () => {
    const wrapper = montarSelect()

    const opcion = await elegirOpcion(wrapper, {
      testid: 'select-trigger',
      valor: 'Opcion B',
    })
    expect(opcion.textContent).toContain('Opcion B')

    expect(wrapper.vm.valor).toBe('b')
    expect(valorSeleccionado(wrapper, 'select-trigger')).toBe('Opcion B')
    expect(document.body.querySelector('[role="listbox"]')).toBeNull()

    wrapper.unmount()
  })

  it('elegirOpcion falla con mensaje claro si la opcion no existe', async () => {
    const wrapper = montarSelect()
    await expect(elegirOpcion(wrapper, { testid: 'select-trigger', valor: 'Inexistente' })).rejects.toThrow(
      /no se encontro la opcion "Inexistente"/,
    )
  })
})

describe('Sheet', () => {
  it('con open el contenido aparece en document.body con role dialog', async () => {
    const wrapper = mount(
      {
        components: { Sheet, SheetContent },
        template: `
          <Sheet :open="true">
            <SheetContent>Panel lateral</SheetContent>
          </Sheet>
        `,
      },
      { attachTo: document.body },
    )
    await flushPromises()

    const contenido = document.body.querySelector('[role="dialog"]')
    expect(contenido, 'el contenido del sheet debe ir en document.body').not.toBeNull()
    expect(document.body.contains(contenido)).toBe(true)
    expect(contenido.textContent).toContain('Panel lateral')

    wrapper.unmount()
  })
})
