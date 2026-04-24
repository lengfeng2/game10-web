<script setup lang="ts">
import { computed } from 'vue'
import type { GameState } from '../types'

const props = defineProps<{
  score: number
  timeLeft: string
  level: number
  gameState: GameState
}>()

const emit = defineEmits<{
  (e: 'back-to-start'): void
  (e: 'restart'): void
}>()

const timeColor = computed(() => {
  const parts = props.timeLeft.split(':')
  const totalSeconds = parseInt(parts[0]) * 60 + parseInt(parts[1])
  if (totalSeconds <= 10) return '#e74c3c'
  if (totalSeconds <= 30) return '#f39c12'
  return '#3498db'
})

const isPlaying = computed(() => props.gameState === 'playing')
</script>

<template>
  <div class="game-info">
    <div class="info-left">
      <div class="info-item">
        <span class="info-label">得分</span>
        <span class="info-value score">{{ score }}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-item">
        <span class="info-label">等级</span>
        <span class="info-value level">Lv.{{ level }}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-item">
        <span class="info-label">时间</span>
        <span class="info-value time" :style="{ color: timeColor }">
          {{ timeLeft }}
        </span>
      </div>
    </div>

    <div class="info-right">
      <div class="game-status" v-if="!isPlaying">
        <span class="status-badge">{{ gameState === 'ended' ? '已结束' : '暂停' }}</span>
      </div>

      <div class="action-buttons">
        <button 
          v-if="isPlaying" 
          class="action-btn pause-btn"
          @click="emit('back-to-start')"
        >
          退出
        </button>
        
        <button 
          v-else 
          class="action-btn restart-btn"
          @click="emit('restart')"
        >
          重新开始
        </button>
        
        <button 
          v-if="!isPlaying && gameState === 'ended'" 
          class="action-btn home-btn"
          @click="emit('back-to-start')"
        >
          返回主页
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.info-left {
  display: flex;
  align-items: center;
  gap: 0;
}

.info-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 20px;
  min-width: 100px;
}

.info-label {
  font-size: 0.8rem;
  color: #95a5a6;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.info-value {
  font-size: 1.4rem;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.info-value.score {
  color: #f39c12;
}

.info-value.level {
  color: #2ecc71;
}

.info-value.time {
  font-family: 'Courier New', monospace;
  color: #3498db;
}

.info-divider {
  width: 1px;
  height: 40px;
  background: linear-gradient(180deg, transparent, rgba(52, 152, 219, 0.5), transparent);
  margin: 0 5px;
}

.info-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.game-status {
  padding: 6px 16px;
  border-radius: 20px;
  background: rgba(231, 76, 60, 0.2);
  border: 1px solid rgba(231, 76, 60, 0.3);
}

.status-badge {
  font-size: 0.85rem;
  color: #e74c3c;
  font-weight: bold;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 8px 20px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.pause-btn {
  background: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  border-color: rgba(231, 76, 60, 0.3);
}

.pause-btn:hover {
  background: rgba(231, 76, 60, 0.2);
  transform: scale(1.05);
}

.restart-btn {
  background: linear-gradient(90deg, #3498db, #2980b9);
  color: white;
}

.restart-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 15px rgba(52, 152, 219, 0.4);
}

.home-btn {
  background: transparent;
  color: #95a5a6;
  border-color: rgba(149, 165, 166, 0.3);
}

.home-btn:hover {
  background: rgba(149, 165, 166, 0.1);
  color: #ecf0f1;
  transform: scale(1.05);
}

@media (max-width: 768px) {
  .game-info {
    flex-direction: column;
    gap: 10px;
  }

  .info-left {
    flex-wrap: wrap;
    justify-content: center;
  }

  .info-item {
    padding: 5px 15px;
    min-width: 80px;
  }

  .info-value {
    font-size: 1.2rem;
  }

  .action-btn {
    padding: 6px 15px;
    font-size: 0.8rem;
  }
}
</style>
