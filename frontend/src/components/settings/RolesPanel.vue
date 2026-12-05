<script setup>
/**
 * Catalogo de roles.
 *
 * Los roles de empresa son cerrados y dicen hasta donde llega el ambito de
 * cada persona. Los roles de proyecto llevan los permisos que se pueden usar
 * dentro de el.
 */
const props = defineProps({
  companyRoles: { type: Array, required: true },
  projectRoles: { type: Array, required: true },
})
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-lg border border-border bg-card shadow-sm">
      <header class="border-b border-border/50 px-4 py-3">
        <h2 class="font-sans text-lg font-bold text-accent-foreground">Roles de empresa</h2>
      </header>
      <ul class="space-y-2 p-4">
        <li
          v-for="role in props.companyRoles"
          :key="role.value"
          class="rounded-md border border-border bg-muted p-3"
        >
          <p class="text-sm font-medium text-foreground">{{ role.label }}</p>
          <p class="mt-0.5 text-xs text-muted-foreground">{{ role.scope }}</p>
        </li>
      </ul>
    </section>

    <section class="rounded-lg border border-border bg-card shadow-sm">
      <header class="border-b border-border/50 px-4 py-3">
        <h2 class="font-sans text-lg font-bold text-accent-foreground">Roles de proyecto</h2>
      </header>
      <ul class="space-y-2 p-4">
        <li
          v-for="role in props.projectRoles"
          :key="role.id"
          class="rounded-md border border-border bg-muted p-3"
        >
          <p class="text-sm font-medium text-foreground">{{ role.name }}</p>
          <p class="mt-1 flex flex-wrap gap-1">
            <span
              v-for="permission in role.permissions"
              :key="permission"
              class="rounded-full bg-card px-2 py-0.5 text-xs text-muted-foreground"
            >
              {{ permission }}
            </span>
          </p>
        </li>
      </ul>
    </section>
  </div>
</template>
