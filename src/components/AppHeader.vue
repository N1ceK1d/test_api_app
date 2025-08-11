<template>
  <v-app-bar color="deep-purple-darken-4" prominent elevate-on-scroll>

    <v-toolbar-title class="text-white text-h5 font-weight-bold">
      <v-icon icon="mdi-chart-line" class="mr-2" color="amber"></v-icon>
      Анализ бизнеса
    </v-toolbar-title>
    
    <template v-if="$vuetify.display.mdAndUp" #append>
      <v-btn
        v-for="item in navItems"
        :key="item.title"
        :to="item.link"
        variant="text"
        color="white"
        class="mx-1"
        :prepend-icon="item.icon"
      >
        {{ item.title }}
      </v-btn>
    </template>
    
  </v-app-bar>
</template>

<script setup>
const navItems = [
  { title: 'Дом', icon: 'mdi-home', link: '/' },
  { title: 'Доходы', icon: 'mdi-cash-multiple', link: '/incomes' },
  { title: 'Заказы', icon: 'mdi-cart', link: '/orders' },
  { title: 'Продажи', icon: 'mdi-point-of-sale', link: '/sales' },
  { title: 'Запасы', icon: 'mdi-package-variant', link: '/stocks' },
];

</script>

<style scoped>
.v-app-bar {
  transition: all 0.3s ease;
}

.v-list-item:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

.v-list-item--active {
  background-color: rgba(255, 193, 7, 0.2) !important;
}
</style>