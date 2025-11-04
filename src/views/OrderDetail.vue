<template>
  <div>
    <section class="card">
      <button class="btn secondary" @click="$router.back()">Volver</button>
      <h2 style="margin-top:12px">Orden #{{ orden?.id }} - {{ orden?.titulo }}</h2>
      <p class="small">{{ orden?.descripcion }}</p>
      <div style="margin-top:8px" class="small">
        Estado global: <strong>{{ orden?.estado_global }}</strong>
      </div>
    </section>

    <section class="card">
      <h3>Áreas</h3>
      <div v-if="areas.length === 0" class="small">No hay áreas asignadas.</div>    

      <div v-for="a in areas" :key="a.id" class="area-item">
        <div>
          <div>
            <strong>{{ a.nombre }}</strong>
            <span class="small">({{ a.responsable }})</span>
          </div>
          <div class="small">
            Segundos acumulados: {{ a.pivot.seg_acumulados }}
          </div>
        </div>

        <div style="display:flex;gap:8px;align-items:center">
          <span :class="['status-pill','status-'+a.pivot.estado_parcial]">
            {{ a.pivot.estado_parcial }}
          </span>

          <button class="btn" @click="action(a,'start')">Iniciar</button>
          <button class="btn secondary" @click="action(a,'pause')">Pausar</button>
          <button class="btn" @click="action(a,'complete')">Completar</button>
          <button class="btn danger" @click="action(a,'close_no_solution')">
            Cerrar sin solución
          </button>
        </div>
      </div>
    </section>

    <section class="card">
      <h3>Historial</h3>
      <ul class="timeline">
        <li v-for="h in historial" :key="h.id">
          <div>
            <strong>{{ h.evento }}</strong>
            <span class="small">
              por {{ h.actor }} — {{ formatDate(h.created_at) }}
            </span>
          </div>
          <div class="small">{{ h.detalle }}</div>
        </li>
      </ul>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue'
import { api } from '../services/api'
import type { Orden, HistorialItem } from '../types'

export default defineComponent({
  props: {
    id: { type: [String, Number], required: false }
  },
  setup(props) {
    const orden = ref<Orden | null>(null)
    const areas = ref<any[]>([])
    const historial = ref<HistorialItem[]>([])

    const load = async () => {
      try {
        const id = Number((props as any).id || window.location.pathname.split('/').pop())
        const res = await api.getOrder(id)

        // Ajuste según la estructura devuelta por el backend
        const data = res.data ?? res
        orden.value = data
        areas.value = data.areas ?? []
        historial.value = data.historial ?? []
      } catch (e) {
        console.error(e)
      }
    }

    const formatDate = (d: string) => new Date(d).toLocaleString()

    const action = async (area: any, act: string) => {
        const confirmMsg: Record<string, string> = {
        start: 'Iniciar área?',
        pause: 'Pausar área?',
        complete: 'Marcar como COMPLETADA?',
        close_no_solution: 'Cerrar sin solución?'
        }
        if (!confirm(confirmMsg[act])) return

        const payload: any = {}
        if (act === 'start') payload.estado_parcial = 'EN_PROGRESO'
        if (act === 'pause') payload.estado_parcial = 'PENDIENTE'
        if (act === 'complete') payload.estado_parcial = 'COMPLETADA'
        if (act === 'close_no_solution') payload.estado_parcial = 'CERRADA_SIN_SOLUCIÓN'

        // Nuevo: incluir actor y detalle
        payload.actor = prompt('Ingrese su nombre (actor):', 'Usuario actual') || 'Desconocido'
        payload.detalle = prompt('Ingrese un detalle de la acción (opcional):', '') || null

        try {
        await api.patchOrderArea(Number(orden.value?.id), area.id, payload)
        await load()
        } catch (e) {
        console.error(e)
        alert('Error al ejecutar acción')
        }
    }

    onMounted(() => load())

    return { orden, areas, historial, action, formatDate }
  }
})
</script>
