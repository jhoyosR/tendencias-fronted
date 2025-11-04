const BASE = import.meta.env.VITE_API_URL || 'http://localhost/api'
async function handleRes(res: Response) {
const text = await res.text()
try { 
    const json = text ? JSON.parse(text) : null; if (!res.ok) throw {status: res.status, body: json}; return json 
} catch(e) { 
    if (!res.ok) throw {status: res.status, body: text}; 
    return text 
}
}
export const api = {
    async listOrders(estado?: string) { 
        const q = estado ? `?estado_global=${encodeURIComponent(estado)}` : ''; 
        const res = await fetch(`${BASE}/ordenes${q}`); 
        return handleRes(res) 
    },
    async getOrder(id:number){ 
        const res = await fetch(`${BASE}/ordenes/${id}`); 
        return handleRes(res) 
    },
    async getHistory(id:number){ 
        const res = await fetch(`${BASE}/ordenes/${id}/historial`); 
        return handleRes(res) 
    },
    async assignAreas(id:number, payload:any){ 
        const res = await fetch(`${BASE}/ordenes/${id}/asignaciones`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); 
        return handleRes(res) 
    },
    async patchOrderArea(ordenId:number, areaId:number, payload:any){ 
        const res = await fetch(`${BASE}/ordenes/${ordenId}/areas/${areaId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); 
        return handleRes(res) 
    },
    async postTick(){ 
        const res = await fetch(`${BASE}/tick`,{method:'POST'}); 
        return handleRes(res) 
    }
}