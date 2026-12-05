<script setup>
/**
 * Icono de la interfaz.
 *
 * Los trazados vienen de lucide-vue-next, mapeados a los nombres que usa el
 * repo. El trazo se fija a 1.5 (lucide trae 2 por defecto) para que casen con
 * el texto que los acompaña.
 *
 * El tamano lo fija el elemento que lo envuelve, de modo que ninguna clase
 * llega al icono por una propiedad: el icono solo lleva `h-full w-full` y
 * nunca un `size`, porque al fijar size lucide reescala el stroke-width y el
 * trazo dejaria de ser 1.5. Ese envoltorio debe ser flex o bloque, porque en
 * un span en linea el ancho y el alto no se aplican.
 *
 * Un nombre sin entrada en el mapa no lanza: se pinta un SVG vacio, como
 * hacia el trazo vacio del mapa anterior.
 */
import {
  ArrowLeft,
  Building2,
  Calendar,
  ChartColumn,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Columns3,
  Download,
  CircleX,
  Expand,
  Folder,
  Gauge,
  Grid3x3,
  Info,
  List,
  LogOut,
  Menu,
  Minus,
  Plus,
  Route,
  Scan,
  Search,
  Shrink,
  SlidersHorizontal,
  TriangleAlert,
  Users,
} from 'lucide-vue-next'
import { h } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
})

const ICONOS = {
  arrowLeft: ArrowLeft,
  board: Columns3,
  building: Building2,
  calendar: Calendar,
  chart: ChartColumn,
  check: Check,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronUpDown: ChevronsUpDown,
  clock: Clock,
  columns: Columns3,
  compress: Shrink,
  download: Download,
  error: CircleX,
  expand: Expand,
  fit: Scan,
  folder: Folder,
  gauge: Gauge,
  grid: Grid3x3,
  info: Info,
  list: List,
  logout: LogOut,
  menu: Menu,
  minus: Minus,
  plus: Plus,
  route: Route,
  search: Search,
  sliders: SlidersHorizontal,
  users: Users,
  warning: TriangleAlert,
}

// Razon de ser: nombre desconocido -> SVG vacio, sin lanzar en la vista.
const IconoVacio = () => h('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' })
</script>

<template>
  <component
    :is="ICONOS[props.name] ?? IconoVacio"
    class="h-full w-full"
    stroke-width="1.5"
    aria-hidden="true"
  />
</template>