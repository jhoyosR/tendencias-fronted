export type EstadoParcial = 'NUEVA'|'ASIGNADA'|'EN_PROGRESO'|'PENDIENTE'|'COMPLETADA'|'CERRADA_SIN_SOLUCIÓN'|'VENCIDA'
export interface Area { id: number; nombre: string; responsable: string }
export interface OrdenArea { id: number; area_id: number; area_nombre: string; responsable: string; estado_parcial: EstadoParcial; seg_acumulados: number }
export interface HistorialItem { id:number; orden_id:number; actor:string; evento:string; detalle?:string; estado_global:string; timestamp:string , created_at:string}
export interface Orden { id:number; titulo:string; descripcion:string; estado_global:string; areas: OrdenArea[]; updated_at:string }