import {createRouter, createWebHistory} from 'vue-router'
import Home from '@/components/Home.vue';
import Incomes from '@/components/Incomes.vue';
import Orders from '@/components/Orders.vue';
import Sales from '@/components/Sales.vue';
import Stocks from '@/components/Stocks.vue';

const routes = [
    {
        path: '/',
        name: 'Home',
        component: Home
    },
    {
        path: '/incomes',
        name: 'Incomes',
        component: Incomes
    },
    {
        path: '/orders',
        name: 'Orders',
        component: Orders
    },
    {
        path: '/sales',
        name: 'Sales',
        component: Sales
    },
    {
        path: '/stocks',
        name: 'Stocks',
        component: Stocks
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router;