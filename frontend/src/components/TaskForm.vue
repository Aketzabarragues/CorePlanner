<script setup>
/**
 * Cuerpo del formulario de alta y edicion de una tarea.
 *
 * Se usa en dos sitios: el modal de nueva tarea y el desglose de una celda.
 * Solo dibuja los campos y valida: el titulo lo pone el ModalDialog que lo
 * contiene y los botones de accion van en el pie del dialogo, fuera del
 * form: disparan el envio con el `submit` que el slot footer del
 * ModalDialog les da. Las horas se manejan como texto para no perder
 * decimales al escribir.
 */
import { computed, ref, watch } from 'vue'

const props = defineProps({
  task: { type: Object, default: null },
  members: { type: Array, required: true },
  /** Id estable del form; el envio lo dispara el pie del dialogo. */
  formId: { type: String, default: 'task-form' },
})

const emit = defineEmits(['save'])

const title = ref('')
const assignedTo = ref(null)
const startDate = ref('')
const endDate = ref('')
const estimatedHours = ref('')
const error = ref(null)

watch(
  () => props.task,
  (task) => {
    error.value = null
    if (task) {
      title.value = task.title ?? ''
      assignedTo.value = task.assigned_to ?? null
      startDate.value = task.start_date ?? ''
      endDate.value = task.end_date ?? ''
      estimatedHours.value = task.estimated_hours ?? ''
    } else {
      title.value = ''
      assignedTo.value = props.members[0]?.user_id ?? null
      startDate.value = ''
      endDate.value = ''
      estimatedHours.value = ''
    }
  },
  { immediate: true },
)

const memberName = computed(() => {
  const member = props.members.find((m) => m.user_id === assignedTo.value)
  return member ? member.name : 'Sin asignar'
})

function submit() {
  error.value = null

  if (!title.value.trim()) {
    error.value = 'El título es obligatorio.'
    return
  }
  if (!startDate.value || !endDate.value) {
    error.value = 'Indica las fechas de inicio y fin.'
    return
  }
  if (endDate.value < startDate.value) {
    error.value = 'La fecha de fin no puede ser anterior a la de inicio.'
    return
  }
  const hours = Number.parseFloat(estimatedHours.value)
  if (!Number.isFinite(hours) || hours < 0) {
    error.value = 'Las horas estimadas deben ser un número mayor o igual que 0.'
    return
  }

  emit('save', {
    title: title.value.trim(),
    assigned_to: assignedTo.value,
    start_date: startDate.value,
    end_date: endDate.value,
    estimated_hours: hours.toFixed(2),
  })
}
</script>

<template>
  <form :id="formId" class="space-y-3" @submit.prevent="submit">
    <label class="block">
      <span class="text-sm font-medium text-foreground">Título</span>
      <input
        v-model="title"
        type="text"
        required
        placeholder="Programación SCADA WinCC"
        class="mt-1 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </label>

    <label class="block">
      <span class="text-sm font-medium text-foreground">Asignada a</span>
      <select
        v-model="assignedTo"
        class="mt-1 w-full cursor-pointer appearance-none rounded-md border border-input bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option :value="null">Sin asignar</option>
        <option v-for="member in members" :key="member.user_id" :value="member.user_id">
          {{ member.name }} ({{ member.role_name }})
        </option>
      </select>
    </label>

    <div class="grid grid-cols-2 gap-3">
      <label class="block">
        <span class="text-sm font-medium text-foreground">Inicio</span>
        <input
          v-model="startDate"
          type="date"
          required
          class="mt-1 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label class="block">
        <span class="text-sm font-medium text-foreground">Fin</span>
        <input
          v-model="endDate"
          type="date"
          required
          class="mt-1 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>
    </div>

    <label class="block">
      <span class="text-sm font-medium text-foreground">Horas estimadas</span>
      <input
        v-model="estimatedHours"
        type="number"
        min="0"
        step="0.25"
        required
        placeholder="40.00"
        class="mt-1 w-full rounded-md border border-input bg-muted px-3 py-2 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <span class="mt-1 block text-xs text-muted-foreground/70">
        Asignada a {{ memberName }}
      </span>
    </label>

    <p v-if="error" class="text-sm text-destructive">{{ error }}</p>
  </form>
</template>
