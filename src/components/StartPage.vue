<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'start'): void
}>()

const isAnimating = ref(false)

const handleStart = () => {
  isAnimating.value = true
  setTimeout(() => {
    emit('start')
  }, 500)
}
</script>

<template>
  <div class="start-page" :class="{ 'fade-out': isAnimating }">
    <div class="start-content">
      <div class="game-logo">
        <div class="ship-icon">
          <svg viewBox="0 0 100 100" width="120" height="120">
            <path d="M10 60 L50 20 L90 60 L80 80 L20 80 Z" fill="#3498db" stroke="#2980b9" stroke-width="2"/>
            <rect x="45" y="10" width="10" height="30" fill="#95a5a6"/>
            <path d="M55 15 L85 30 L55 45 Z" fill="#e74c3c"/>
            <circle cx="30" cy="50" r="8" fill="#f39c12"/>
            <circle cx="70" cy="50" r="8" fill="#f39c12"/>
          </svg>
        </div>
        <h1 class="game-title">港口搬运工</h1>
        <p class="game-subtitle">Port Cargo Handler</p>
      </div>

      <div class="game-description">
        <div class="description-card">
          <h3>游戏说明</h3>
          <ul>
            <li>查看货轮订单，识别所需货物</li>
            <li>拖拽正确的货物到货运箱</li>
            <li>将货运箱运送到对应船只</li>
            <li>错送会扣分，正确送达获得奖励</li>
            <li>在规定时间内完成尽可能多的订单</li>
          </ul>
        </div>

        <div class="cargo-types">
          <h3>货物类型</h3>
          <div class="cargo-grid">
            <div class="cargo-item">
              <div class="cargo-preview" style="background-color: #2c3e50"></div>
              <span>煤炭</span>
            </div>
            <div class="cargo-item">
              <div class="cargo-preview" style="background-color: #95a5a6"></div>
              <span>钢材</span>
            </div>
            <div class="cargo-item">
              <div class="cargo-preview" style="background-color: #f39c12"></div>
              <span>粮食</span>
            </div>
            <div class="cargo-item">
              <div class="cargo-preview" style="background-color: #8b4513"></div>
              <span>木材</span>
            </div>
            <div class="cargo-item">
              <div class="cargo-preview" style="background-color: #3498db"></div>
              <span>集装箱</span>
            </div>
          </div>
        </div>
      </div>

      <button class="start-button" @click="handleStart" :class="{ 'button-pressed': isAnimating }">
        开始游戏
      </button>
    </div>

    <div class="water-animation">
      <div class="wave"></div>
      <div class="wave wave-delay"></div>
    </div>
  </div>
</template>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  overflow: hidden;
  transition: opacity 0.5s ease;
}

.start-page.fade-out {
  opacity: 0;
}

.start-content {
  z-index: 10;
  text-align: center;
  max-width: 800px;
  padding: 20px;
}

.game-logo {
  margin-bottom: 40px;
}

.ship-icon {
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-15px); }
}

.game-title {
  font-size: 3.5rem;
  font-weight: bold;
  background: linear-gradient(90deg, #3498db, #2ecc71, #f39c12);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 10px;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.game-subtitle {
  font-size: 1.2rem;
  color: #95a5a6;
  letter-spacing: 2px;
}

.game-description {
  margin-bottom: 40px;
  display: grid;
  gap: 30px;
}

.description-card, .cargo-types {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 25px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

.description-card h3, .cargo-types h3 {
  font-size: 1.3rem;
  color: #3498db;
  margin-bottom: 15px;
  border-bottom: 2px solid rgba(52, 152, 219, 0.3);
  padding-bottom: 10px;
}

.description-card ul {
  list-style: none;
  padding: 0;
  text-align: left;
}

.description-card li {
  color: #bdc3c7;
  margin-bottom: 10px;
  padding-left: 25px;
  position: relative;
  line-height: 1.6;
}

.description-card li::before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #2ecc71;
  font-weight: bold;
}

.cargo-grid {
  display: flex;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
}

.cargo-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.cargo-preview {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  border: 2px solid rgba(255, 255, 255, 0.2);
  transition: transform 0.3s ease;
}

.cargo-item:hover .cargo-preview {
  transform: scale(1.1);
}

.cargo-item span {
  color: #ecf0f1;
  font-size: 0.9rem;
}

.start-button {
  background: linear-gradient(90deg, #3498db, #2980b9);
  color: white;
  font-size: 1.5rem;
  padding: 18px 60px;
  border-radius: 50px;
  font-weight: bold;
  box-shadow: 0 8px 25px rgba(52, 152, 219, 0.4);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.start-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.5s ease;
}

.start-button:hover::before {
  left: 100%;
}

.start-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(52, 152, 219, 0.5);
}

.start-button.button-pressed {
  transform: scale(0.95);
}

.water-animation {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 150px;
  overflow: hidden;
}

.wave {
  position: absolute;
  bottom: 0;
  left: -50%;
  width: 200%;
  height: 100%;
  background: linear-gradient(transparent 50%, rgba(52, 152, 219, 0.3) 100%);
  border-radius: 100% 100% 0 0;
  animation: wave-animation 6s linear infinite;
}

.wave-delay {
  animation-delay: -3s;
  opacity: 0.5;
}

@keyframes wave-animation {
  0% {
    transform: translateX(0) rotate(0deg);
  }
  50% {
    transform: translateX(-25%) rotate(2deg);
  }
  100% {
    transform: translateX(-50%) rotate(0deg);
  }
}

@media (max-width: 768px) {
  .game-title {
    font-size: 2.5rem;
  }

  .cargo-grid {
    gap: 15px;
  }

  .cargo-preview {
    width: 40px;
    height: 40px;
  }

  .start-button {
    font-size: 1.2rem;
    padding: 15px 40px;
  }
}
</style>
