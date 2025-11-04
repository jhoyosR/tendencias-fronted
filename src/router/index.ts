import { createRouter, createWebHistory } from 'vue-router'
import OrdersList from '../views/OrdersList.vue'
import OrderDetail from '../views/OrderDetail.vue'

const routes = [
    { path: '/', name: 'Orders', component: OrdersList },
    { path: '/orden/:id', name: 'OrderDetail', component: OrderDetail, props: true }
]
const router = createRouter({ history: createWebHistory(), routes })
export default router