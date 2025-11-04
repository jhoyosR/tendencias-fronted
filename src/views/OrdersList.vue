<template>
    <div>
        <section class="card">
            <div class="flex" style="justify-content:space-between;align-items:center">
                <h2>Órdenes</h2>
                <div>
                    <label class="small">Actualización automática</label>
                    <button class="btn secondary" @click="toggleAuto">{{ auto ? 'Detener' : 'Iniciar' }} tick</button>
                </div>
            </div>
            <div class="kpis" style="margin-top:12px">
                <div class="kpi"><strong>{{kpis.total}}</strong><div class="small">Total</div></div>
                <div class="kpi"><strong>{{kpis.completadas}}</strong><div class="small">Completadas</div></div>
                <div class="kpi"><strong>{{kpis.pendientes}}</strong><div class="small">Pendientes</div></div>
                <div class="kpi"><strong>{{kpis.sin_solucion}}</strong><div class="small">Sin solución</div></div>
            </div>
        </section>


        <section class="card">
            <div class="filter-row">
                <select v-model="filter" @change="fetchOrders">
                    <option value="">Todos</option>
                    <option value="NUEVA">NUEVA</option>
                    <option value="ASIGNADA">ASIGNADA</option>
                    <option value="EN_PROGRESO">EN_PROGRESO</option>
                    <option value="PENDIENTE">PENDIENTE</option>
                    <option value="COMPLETADA">COMPLETADA</option>
                    <option value="CERRADA_SIN_SOLUCIÓN">CERRADA_SIN_SOLUCIÓN</option>
                    <option value="VENCIDA">VENCIDA</option>
                </select>
                <input v-model="q" placeholder="Buscar por título" @input="debouncedFetch" />
                <button class="btn" @click="fetchOrders">Refrescar</button>
            </div>


            <table class="table">
                <thead>
                    <tr><th>Título</th><th>Estado</th><th>#Áreas</th><th>Última actualización</th><th>Acciones</th></tr>
                </thead>
                <tbody>
                    <tr v-for="o in filtered" :key="o.id">
                        <td>{{o.titulo}}</td>
                        <td><span :class="['status-pill','status-'+o.estado_global]">{{o.estado_global}}</span></td>
                        <td>{{o.areas?.length ?? 0}}</td>
                        <td class="small">{{formatDate(o.updated_at)}}</td>
                        <td><router-link :to="`/orden/${o.id}`"><button class="btn secondary">Ver</button></router-link></td>
                    </tr>
                </tbody>
            </table>
        </section>
    </div>
</template>


<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import { api } from '../services/api'
import type { Orden } from '../types'
let debounceTimer: any
export default defineComponent({
    setup(){
        const orders = ref<Orden[]>([])
        const filter = ref('')
        const q = ref('')
        const auto = ref(false)
        const kpis = ref({total:0,completadas:0,pendientes:0,sin_solucion:0})
        const fetchOrders = async () => {
            try {
                const res = await api.listOrders(filter.value)
                // backend may return array or object
                orders.value = Array.isArray(res)
                ? res
                : (res.data?.data ?? [])
                calcKPIs()
            } catch(e) { 
                console.error(e) 
            }
        }
        const calcKPIs = () => {
            kpis.value.total = orders.value.length
            kpis.value.completadas = orders.value.filter(o=>o.estado_global==='COMPLETADA').length
            kpis.value.pendientes = orders.value.filter(o=>o.estado_global==='PENDIENTE' || o.estado_global==='EN_PROGRESO').length
            kpis.value.sin_solucion = orders.value.filter(o=>o.estado_global==='CERRADA_SIN_SOLUCIÓN').length
        }
        const debouncedFetch = () => { clearTimeout(debounceTimer); debounceTimer=setTimeout(() => fetchOrders(), 300) }
        const filtered = computed(()=>{
            return orders.value.filter(o=> o.titulo.toLowerCase().includes(q.value.toLowerCase()))
        })
        const toggleAuto = ()=>{
            auto.value = !auto.value
            if(auto.value) startTick() 
            else stopTick()
        }
        let tickInterval:number|undefined
        const startTick = ()=>{ if(tickInterval) return; tickInterval = window.setInterval(async ()=>{ try{ await api.postTick(); await fetchOrders() }catch(e){ /* si falla backend, actualizar localmente */ await fetchOrders() } }, 10000) }
        const stopTick = ()=>{ if(tickInterval) clearInterval(tickInterval); tickInterval=undefined }
        const formatDate = (d?:string)=> d ? new Date(d).toLocaleString() : ''
        onMounted(()=>{ fetchOrders() })
        return { orders, filter, q, fetchOrders, debouncedFetch, filtered, formatDate, kpis:kpis.value, auto, toggleAuto }
    }
})
</script>