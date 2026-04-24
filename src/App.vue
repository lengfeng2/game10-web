<script setup lang="ts">
import { ref } from 'vue'
import StartPage from './components/StartPage.vue'
import GamePage from './components/GamePage.vue'
import { useGameStore } from './stores/gameStore'

const gameStore = useGameStore()
const currentPage = ref<'start' | 'game'>('start')

const startGame = () => {
  currentPage.value = 'game'
}

const goToStart = () => {
  currentPage.value = 'start'
}
</script>

<template>
  <div class="app-container">
    <StartPage v-if="currentPage === 'start'" @start="startGame" />
    <GamePage v-else @back-to-start="goToStart" />
  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
</style>
