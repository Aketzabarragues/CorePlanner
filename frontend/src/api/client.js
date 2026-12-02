const API_BASE = '/api'

let refreshSession = null

/**
 * Registra la funcion que renueva la sesion.
 *
 * Cuando el servidor responde 401, por ejemplo porque el token guardado
 * ya no vale, se renueva la sesion y se repite la peticion una vez.
 */
export function setSessionRefresher(refresher) {
  refreshSession = refresher
}

function extractErrorDetail(payload, status) {
  const detail = payload?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0]
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : null
    return field ? `${field}: ${first.msg}` : first.msg
  }
  return `Error ${status}`
}

/**
 * Peticion cruda con token, auto-refresh en 401 y error con estado.
 *
 * `apiFetch` y `apiFetchText` se montan sobre ella: el primero decodifica
 * JSON y el segundo devuelve el cuerpo como texto, para archivos como el
 * calendario iCal del proyecto.
 */
async function fetchApi(path, { token, ...options } = {}) {
  // Sin `Content-Type` fijo en multipart: el navegador pone el boundary.
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers ?? {}),
  }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (response.status === 401 && refreshSession && path !== '/auth/login') {
    const fresh = await refreshSession().catch(() => null)
    if (fresh) return fetchApi(path, { ...options, token: fresh })
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}))
    const error = new Error(extractErrorDetail(payload, response.status))
    // El codigo de estado viaja con el error: la vista distingue un 401 de un
    // 500 y solo cierra la sesion en el primer caso.
    error.status = response.status
    throw error
  }
  return response
}

export async function apiFetch(path, options) {
  const response = await fetchApi(path, options)
  return response.status === 204 ? null : response.json()
}

export async function apiFetchText(path, options) {
  const response = await fetchApi(path, options)
  return response.text()
}

export const authApi = {
  login: (email, password) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
}

export const projectsApi = {
  list: (token) => apiFetch('/projects', { token }),
  summary: (token) => apiFetch('/projects/summary', { token }),
  gantt: (token, projectId) => apiFetch(`/projects/${projectId}/gantt`, { token }),
  kanban: (token, projectId) => apiFetch(`/projects/${projectId}/kanban`, { token }),
  capacity: (token, projectId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/projects/${projectId}/capacity${query ? `?${query}` : ''}`, { token })
  },
  members: (token, projectId) => apiFetch(`/projects/${projectId}/members`, { token }),
  tasks: (token, projectId, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/projects/${projectId}/tasks${query ? `?${query}` : ''}`, { token })
  },
  /** Calendario iCal del proyecto, como texto: el descargado se hace a mano. */
  calendar: (token, projectId) => apiFetchText(`/projects/${projectId}/calendar.ics`, { token }),
}

export const departmentsApi = {
  list: (token) => apiFetch('/departments', { token }),
}

/** Dependencias entre tareas: vinculos dentro de un mismo proyecto. */
export const dependenciesApi = {
  listProject: (token, projectId) => apiFetch(`/projects/${projectId}/dependencies`, { token }),
  add: (token, projectId, payload) =>
    apiFetch(`/projects/${projectId}/dependencies`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),
  remove: (token, taskId, dependsOnId) =>
    apiFetch(`/tasks/${taskId}/dependencies/${dependsOnId}`, { method: 'DELETE', token }),
  task: (token, taskId) => apiFetch(`/tasks/${taskId}/dependencies`, { token }),
  /** Propuesta de cascada si la tarea se moviera delta_days dias; no modifica. */
  cascade: (token, taskId, deltaDays) =>
    apiFetch(`/tasks/${taskId}/cascade?delta_days=${deltaDays}`, { token }),
}

/** Ambito de la persona que entra: rol, departamento y proyectos editables. */
export const meApi = {
  get: (token) => apiFetch('/me', { token }),
}

/** Configuracion de la organizacion, reservada al gerente. */
export const configApi = {
  people: (token) => apiFetch('/users', { token }),
  createPerson: (token, person) =>
    apiFetch('/users', {
      method: 'POST',
      token,
      body: JSON.stringify(person),
    }),
  updatePerson: (token, id, changes) =>
    apiFetch(`/users/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),

  companyRoles: (token) => apiFetch('/roles', { token }),
  projectRoles: (token) => apiFetch('/roles/project', { token }),

  createDepartment: (token, department) =>
    apiFetch('/departments', {
      method: 'POST',
      token,
      body: JSON.stringify(department),
    }),
  updateDepartment: (token, id, changes) =>
    apiFetch(`/departments/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),

  createProject: (token, project) =>
    apiFetch('/projects', {
      method: 'POST',
      token,
      body: JSON.stringify(project),
    }),
  updateProject: (token, id, changes) =>
    apiFetch(`/projects/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),

  addMember: (token, projectId, member) =>
    apiFetch(`/projects/${projectId}/members`, {
      method: 'POST',
      token,
      body: JSON.stringify(member),
    }),
  removeMember: (token, projectId, userId) =>
    apiFetch(`/projects/${projectId}/members/${userId}`, { method: 'DELETE', token }),
  updateMemberRole: (token, projectId, userId, roleId) =>
    apiFetch(`/projects/${projectId}/members/${userId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ role_id: roleId }),
    }),
}

/** Directorio de personas: perfiles, horarios versionados y competencias. */
export const peopleApi = {
  list: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/people${query ? `?${query}` : ''}`, { token })
  },
  profile: (token, id, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/people/${id}${query ? `?${query}` : ''}`, { token })
  },
  addSchedule: (token, id, schedule) =>
    apiFetch(`/people/${id}/schedules`, {
      method: 'POST',
      token,
      body: JSON.stringify(schedule),
    }),
  updateSchedule: (token, id, scheduleId, schedule) =>
    apiFetch(`/people/${id}/schedules/${scheduleId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(schedule),
    }),
  removeSchedule: (token, id, scheduleId) =>
    apiFetch(`/people/${id}/schedules/${scheduleId}`, { method: 'DELETE', token }),
  setSkills: (token, id, skills) =>
    apiFetch(`/people/${id}/skills`, {
      method: 'PUT',
      token,
      body: JSON.stringify({ skills }),
    }),
}

/** Catalogo de competencias de la empresa. */
export const skillsApi = {
  catalog: (token) => apiFetch('/skills', { token }),
  create: (token, name) =>
    apiFetch('/skills', {
      method: 'POST',
      token,
      body: JSON.stringify({ name }),
    }),
  rename: (token, id, name) =>
    apiFetch(`/skills/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify({ name }),
    }),
  remove: (token, id) => apiFetch(`/skills/${id}`, { method: 'DELETE', token }),
}

/** Calendario laboral: dias no laborables con su alcance. */
export const calendarApi = {
  list: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/non-working-days${query ? `?${query}` : ''}`, { token })
  },
  create: (token, day) =>
    apiFetch('/non-working-days', {
      method: 'POST',
      token,
      body: JSON.stringify(day),
    }),
  remove: (token, id) => apiFetch(`/non-working-days/${id}`, { method: 'DELETE', token }),
}

/** Informe del calendario laboral: dias no laborables y su impacto. */
export const workCalendarApi = {
  report: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/work-calendar${query ? `?${query}` : ''}`, { token })
  },
}

/** Endpoints de la vista global, que no pertenecen a ningun proyecto. */
export const overviewApi = {
  capacity: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/capacity${query ? `?${query}` : ''}`, { token })
  },
  gantt: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/gantt${query ? `?${query}` : ''}`, { token })
  },
}
/** Panel global: estado de la organizacion de un vistazo. */
export const panelApi = {
  list: (token) => apiFetch('/panel', { token }),
}

/** Incidentes de capacidad: los que tocan a quien entra y su resolucion. */
export const capacityIncidentsApi = {
  list: (token) => apiFetch('/capacity-incidents', { token }),
  resolve: (token, incidentId, payload) =>
    apiFetch(`/capacity-incidents/${incidentId}/resolve`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),
}

/** Politicas de capacidad de la empresa: umbrales de aviso y de aprobacion. */
export const capacityPoliciesApi = {
  list: (token) => apiFetch('/capacity-policies', { token }),
  create: (token, payload) =>
    apiFetch('/capacity-policies', {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),
  update: (token, id, changes) =>
    apiFetch(`/capacity-policies/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),
  remove: (token, id) => apiFetch(`/capacity-policies/${id}`, { method: 'DELETE', token }),
}

/** Bitacora de cambios: lo que ha pasado en los proyectos visibles. */
export const activityApi = {
  list: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/activity${query ? `?${query}` : ''}`, { token })
  },
}

/** Mi trabajo: tareas propias y carga por semana del periodo de planificacion. */
export const myWorkApi = {
  list: (token) => apiFetch('/my-work', { token }),
}

/**
 * Estados de tarea por proyecto.
 *
 * `all` devuelve el mapa de los proyectos visibles (clave: identificador de
 * proyecto en texto) y `project` la lista de uno solo. La escritura (alta,
 * edicion, orden, borrado) la pide la configuracion del proyecto.
 */
export const taskStatusesApi = {
  all: (token) => apiFetch('/task-statuses', { token }),
  project: (token, projectId) => apiFetch(`/projects/${projectId}/task-statuses`, { token }),
  create: (token, projectId, payload) =>
    apiFetch(`/projects/${projectId}/task-statuses`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),
  update: (token, projectId, statusId, changes) =>
    apiFetch(`/projects/${projectId}/task-statuses/${statusId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),
  order: (token, projectId, ids) =>
    apiFetch(`/projects/${projectId}/task-statuses/order`, {
      method: 'PUT',
      token,
      body: JSON.stringify({ ids }),
    }),
  remove: (token, projectId, statusId, reassignTo) =>
    apiFetch(
      `/projects/${projectId}/task-statuses/${statusId}${
        reassignTo ? `?reassign_to=${encodeURIComponent(reassignTo)}` : ''
      }`,
      { method: 'DELETE', token },
    ),
}

export const tasksApi = {
  list: (token, params = {}) => {
    const query = new URLSearchParams(params).toString()
    return apiFetch(`/tasks${query ? `?${query}` : ''}`, { token })
  },
  detail: (token, taskId) => apiFetch(`/tasks/${taskId}`, { token }),
  /** Imputaciones de horas reales de una tarea. */
  listTimeEntries: (token, taskId) => apiFetch(`/tasks/${taskId}/time-entries`, { token }),
  addTimeEntry: (token, taskId, payload) =>
    apiFetch(`/tasks/${taskId}/time-entries`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }),
  /** Cambia una imputacion propia; el backend rechaza las ajenas con 403. */
  updateTimeEntry: (token, id, changes) =>
    apiFetch(`/time-entries/${id}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),
  deleteTimeEntry: (token, id) => apiFetch(`/time-entries/${id}`, { method: 'DELETE', token }),
  create: (token, projectId, task) =>
    apiFetch(`/projects/${projectId}/tasks`, {
      method: 'POST',
      token,
      body: JSON.stringify(task),
    }),
  update: (token, taskId, changes) =>
    apiFetch(`/tasks/${taskId}`, {
      method: 'PATCH',
      token,
      body: JSON.stringify(changes),
    }),
  reorder: (token, projectId, payload) =>
    apiFetch(`/projects/${projectId}/tasks/order`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    }),
  remove: (token, taskId) =>
    apiFetch(`/tasks/${taskId}`, { method: 'DELETE', token }),
  comments: {
    list: (token, taskId) => apiFetch(`/tasks/${taskId}/comments`, { token }),
    add: (token, taskId, body) =>
      apiFetch(`/tasks/${taskId}/comments`, {
        method: 'POST',
        token,
        body: JSON.stringify({ body }),
      }),
  },
  checklist: {
    list: (token, taskId) => apiFetch(`/tasks/${taskId}/checklist`, { token }),
    add: (token, taskId, label) =>
      apiFetch(`/tasks/${taskId}/checklist`, {
        method: 'POST',
        token,
        body: JSON.stringify({ label }),
      }),
    update: (token, taskId, itemId, changes) =>
      apiFetch(`/tasks/${taskId}/checklist/${itemId}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify(changes),
      }),
    remove: (token, taskId, itemId) =>
      apiFetch(`/tasks/${taskId}/checklist/${itemId}`, { method: 'DELETE', token }),
  },
}

/**
 * Marca configurable: nombre, logo de aplicacion y pantalla de acceso.
 *
 * La lectura es publica, sin token: la marca se ve antes de entrar. Las
 * escrituras son del gerente; la subida de logo va en multipart, campo `file`.
 */
export const brandingApi = {
  get: () => apiFetch('/branding'),
  update: (token, payload) =>
    apiFetch('/branding', { method: 'PATCH', token, body: JSON.stringify(payload) }),
  uploadLogo: (token, file, slot = 'app') => {
    const form = new FormData()
    form.append('file', file)
    return apiFetch(`/branding/logo?slot=${slot}`, { method: 'POST', token, body: form })
  },
  removeLogo: (token, slot = 'app') =>
    apiFetch(`/branding/logo?slot=${slot}`, { method: 'DELETE', token }),
}
