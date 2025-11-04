<template>
  <header class="topbar">
    <h1>Enrutador de Órdenes</h1>
    <nav>
      <router-link to="/">Listado</router-link>
    </nav>
  </header>
  <main class="container">
    <router-view />
  </main>
</template>


<script lang="ts">
  import { defineComponent } from 'vue'
  export default defineComponent({ name: 'App' })
</script>