<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, nextTick } from 'vue'
import { useGameStore } from '../stores/gameStore'
import OrderPanel from './OrderPanel.vue'
import GameInfo from './GameInfo.vue'
import type { Cargo } from '../types'

const emit = defineEmits<{
  (e: 'back-to-start'): void
}>()

const gameStore = useGameStore()
const canvasContainer = ref<HTMLElement | null>(null)
const cargoContainer = ref<HTMLElement | null>(null)

const isDragging = ref(false)
const currentDraggedCargo = ref<Cargo | null>(null)
const originalElement = ref<HTMLElement | null>(null)
const dragClone = ref<HTMLElement | null>(null)
const dragOffset = ref({ x: 0, y: 0 })
const hoveredShipId = ref<string | null>(null)

const gameInterval = ref<number | null>(null)
const orderInterval = ref<number | null>(null)

const formattedTime = computed(() => {
  const minutes = Math.floor(gameStore.timeLeft / 60)
  const seconds = gameStore.timeLeft % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
})

const startGame = () => {
  gameStore.initGame()
  startGameLoop()
}

const startGameLoop = () => {
  if (gameInterval.value) clearInterval(gameInterval.value)
  if (orderInterval.value) clearInterval(orderInterval.value)

  gameInterval.value = window.setInterval(() => {
    gameStore.tickTime()
  }, 1000)

  orderInterval.value = window.setInterval(() => {
    gameStore.generateOrder()
  }, gameStore.gameConfig.orderInterval)
}

const stopGameLoop = () => {
  if (gameInterval.value) {
    clearInterval(gameInterval.value)
    gameInterval.value = null
  }
  if (orderInterval.value) {
    clearInterval(orderInterval.value)
    orderInterval.value = null
  }
}

const handleBackToStart = () => {
  stopGameLoop()
  cleanupDrag()
  gameStore.setGameState('start')
  emit('back-to-start')
}

const createDragClone = (element: HTMLElement, cargo: Cargo, e: MouseEvent): HTMLElement => {
  const clone = element.cloneNode(true) as HTMLElement
  
  const rect = element.getBoundingClientRect()
  
  clone.style.position = 'fixed'
  clone.style.left = `${rect.left}px`
  clone.style.top = `${rect.top}px`
  clone.style.width = `${rect.width}px`
  clone.style.height = `${rect.height}px`
  clone.style.zIndex = '9999'
  clone.style.pointerEvents = 'none'
  clone.style.opacity = '0.9'
  clone.style.transform = 'scale(1.1)'
  clone.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.4)'
  clone.style.border = '3px solid #f39c12'
  clone.style.transition = 'none'
  clone.style.margin = '0'
  clone.style.gridRow = ''
  clone.style.gridColumn = ''
  
  clone.id = `drag-clone-${Date.now()}`
  clone.classList.add('drag-clone')
  
  document.body.appendChild(clone)
  
  return clone
}

const getShipDropZones = () => {
  return document.querySelectorAll<HTMLElement>('[data-ship-id].ship-drop-zone')
}

const findShipAtPosition = (x: number, y: number): string | null => {
  const zones = getShipDropZones()
  
  for (const zone of zones) {
    const rect = zone.getBoundingClientRect()
    
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return zone.getAttribute('data-ship-id')
    }
  }
  
  return null
}

const updateShipHighlight = (x: number, y: number) => {
  const zones = getShipDropZones()
  let foundShipId: string | null = null
  
  for (const zone of zones) {
    const rect = zone.getBoundingClientRect()
    const shipId = zone.getAttribute('data-ship-id')
    const hasOrder = gameStore.orders.some(o => o.shipId === shipId && !o.completed && !o.failed)
    
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom && hasOrder) {
      zone.classList.add('drop-highlight')
      foundShipId = shipId
    } else {
      zone.classList.remove('drop-highlight')
    }
  }
  
  hoveredShipId.value = foundShipId
}

const handleMouseDown = (e: MouseEvent, cargo: Cargo) => {
  if (gameStore.gameState !== 'playing') return

  e.preventDefault()
  e.stopPropagation()

  const element = e.currentTarget as HTMLElement
  if (!element) return

  currentDraggedCargo.value = cargo
  originalElement.value = element
  isDragging.value = true

  const rect = element.getBoundingClientRect()
  dragOffset.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }

  dragClone.value = createDragClone(element, cargo, e)
  element.style.opacity = '0.3'
  element.style.transform = 'scale(0.95)'

  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value || !dragClone.value) return

  const x = e.clientX - dragOffset.value.x
  const y = e.clientY - dragOffset.value.y

  dragClone.value.style.left = `${x}px`
  dragClone.value.style.top = `${y}px`
  
  updateShipHighlight(e.clientX, e.clientY)
}

const handleMouseUp = (e: MouseEvent) => {
  if (!isDragging.value || !currentDraggedCargo.value) {
    cleanupDrag()
    return
  }

  const shipId = findShipAtPosition(e.clientX, e.clientY)
  let delivered = false
  
  if (shipId) {
    const order = gameStore.orders.find(
      o => o.shipId === shipId && !o.completed && !o.failed
    )
    
    if (order) {
      delivered = gameStore.checkDelivery(shipId, currentDraggedCargo.value)
      
      if (delivered) {
        showDeliveryEffect(e.clientX, e.clientY, true)
        
        if (dragClone.value) {
          animateCloneToShip(dragClone.value, shipId)
        }
      } else {
        showDeliveryEffect(e.clientX, e.clientY, false)
      }
    }
  }

  if (!delivered) {
    cleanupDrag()
  } else {
    removeCloneAfterAnimation()
  }
  
  clearAllHighlights()
}

const animateCloneToShip = (clone: HTMLElement, shipId: string) => {
  const shipZone = document.querySelector(`[data-ship-id="${shipId}"]`)
  if (!shipZone) return
  
  const shipRect = shipZone.getBoundingClientRect()
  const cloneRect = clone.getBoundingClientRect()
  
  const targetX = shipRect.left + shipRect.width / 2 - cloneRect.width / 2
  const targetY = shipRect.top + shipRect.height / 2 - cloneRect.height / 2
  
  clone.style.transition = 'all 0.3s ease-out'
  clone.style.left = `${targetX}px`
  clone.style.top = `${targetY}px`
  clone.style.opacity = '0'
  clone.style.transform = 'scale(0.5)'
}

const removeCloneAfterAnimation = () => {
  setTimeout(() => {
    if (dragClone.value && dragClone.value.parentNode) {
      dragClone.value.remove()
    }
    dragClone.value = null
    
    if (originalElement.value) {
      originalElement.value.style.opacity = '1'
      originalElement.value.style.transform = ''
    }
    originalElement.value = null
    
    isDragging.value = false
    currentDraggedCargo.value = null
    hoveredShipId.value = null
  }, 350)
}

const clearAllHighlights = () => {
  const zones = getShipDropZones()
  for (const zone of zones) {
    zone.classList.remove('drop-highlight')
  }
  hoveredShipId.value = null
}

const showDeliveryEffect = (x: number, y: number, success: boolean) => {
  const effect = document.createElement('div')
  effect.className = `delivery-effect ${success ? 'success' : 'error'}`
  effect.style.left = `${x}px`
  effect.style.top = `${y}px`
  effect.textContent = success ? '+100' : '-50'
  document.body.appendChild(effect)

  setTimeout(() => {
    effect.remove()
  }, 1000)
}

const cleanupDrag = () => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)

  if (dragClone.value && dragClone.value.parentNode) {
    dragClone.value.remove()
  }
  dragClone.value = null
  
  if (originalElement.value) {
    originalElement.value.style.opacity = '1'
    originalElement.value.style.transform = ''
  }
  originalElement.value = null

  isDragging.value = false
  currentDraggedCargo.value = null
  hoveredShipId.value = null
  
  clearAllHighlights()
}

const getCargoPosition = (index: number) => {
  const cols = 5
  const row = Math.floor(index / cols)
  const col = index % cols
  return { row, col }
}

onMounted(() => {
  nextTick(() => {
    startGame()
  })

  const style = document.createElement('style')
  style.textContent = `
    .delivery-effect {
      position: fixed;
      font-size: 28px;
      font-weight: bold;
      pointer-events: none;
      animation: floatUp 1s ease-out forwards;
      z-index: 10000;
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
    }
    .delivery-effect.success {
      color: #2ecc71;
    }
    .delivery-effect.error {
      color: #e74c3c;
    }
    @keyframes floatUp {
      0% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      50% {
        transform: translateY(-25px) scale(1.2);
      }
      100% {
        opacity: 0;
        transform: translateY(-60px) scale(1);
      }
    }
    
    .drag-clone {
      user-select: none;
    }
    
    .ship-drop-zone.drop-highlight {
      background: rgba(46, 204, 113, 0.3) !important;
      box-shadow: 0 0 20px 5px rgba(46, 204, 113, 0.5) !important;
      transform: scale(1.05);
      border: 3px dashed #2ecc71 !important;
    }
    
    .ship-drop-zone.drop-highlight .ship {
      transform: scale(1.1) !important;
    }
    
    .cargo-item {
      user-select: none;
    }
    
    .cargo-item:active {
      cursor: grabbing !important;
    }
  `
  document.head.appendChild(style)
})

onUnmounted(() => {
  stopGameLoop()
  cleanupDrag()
})
</script>

<template>
  <div class="game-page">
    <div class="game-header">
      <GameInfo
        :score="gameStore.score"
        :time-left="formattedTime"
        :level="gameStore.currentLevel"
        :game-state="gameStore.gameState"
        @back-to-start="handleBackToStart"
        @restart="startGame"
      />
    </div>

    <div class="game-main">
      <div class="sidebar">
        <OrderPanel
          :orders="gameStore.orders"
          :get-ship-by-id="gameStore.getShipById"
          :get-cargo-name="gameStore.getCargoName"
        />
      </div>

      <div class="game-area">
        <div class="canvas-container" ref="canvasContainer">
          <div class="port-scene">
            <div class="water-area">
              <div class="ships-container">
                <div
                  v-for="ship in gameStore.ships"
                  :key="ship.id"
                  :data-ship-id="ship.id"
                  class="ship-drop-zone"
                  :class="{ 
                    'has-order': gameStore.orders.some(o => o.shipId === ship.id && !o.completed && !o.failed),
                    'is-hovered': hoveredShipId === ship.id
                  }"
                >
                  <div class="ship" :style="{ backgroundColor: ship.color }">
                    <div class="ship-body">
                      <div class="ship-deck"></div>
                      <div class="ship-cabin"></div>
                    </div>
                    <div class="ship-name">{{ ship.name }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="dock-area">
              <div class="dock-floor"></div>
              <div class="cargo-storage" ref="cargoContainer">
                <div
                  v-for="(cargo, index) in gameStore.cargos"
                  :key="cargo.id"
                  class="cargo-item"
                  :class="{
                    'dragging': currentDraggedCargo?.id === cargo.id
                  }"
                  :style="{
                    backgroundColor: cargo.color,
                    gridRow: getCargoPosition(index).row + 1,
                    gridColumn: getCargoPosition(index).col + 1
                  }"
                  @mousedown="(e) => handleMouseDown(e, cargo)"
                >
                  <div class="cargo-label">{{ cargo.name }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="gameStore.gameState === 'ended'" class="game-over-modal">
      <div class="modal-content">
        <h2>游戏结束</h2>
        <div class="final-stats">
          <div class="stat-item">
            <span class="stat-label">最终得分</span>
            <span class="stat-value">{{ gameStore.score }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">完成订单</span>
            <span class="stat-value">{{ gameStore.completedOrders }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">失败订单</span>
            <span class="stat-value error">{{ gameStore.failedOrders }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">最高等级</span>
            <span class="stat-value">{{ gameStore.currentLevel }}</span>
          </div>
        </div>
        <div class="modal-buttons">
          <button class="btn-primary" @click="startGame">再玩一次</button>
          <button class="btn-secondary" @click="handleBackToStart">返回主页</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  overflow: hidden;
}

.game-header {
  flex-shrink: 0;
  padding: 10px 20px;
  background: rgba(0, 0, 0, 0.3);
  border-bottom: 2px solid rgba(52, 152, 219, 0.3);
}

.game-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 300px;
  flex-shrink: 0;
  background: rgba(0, 0, 0, 0.2);
  border-right: 2px solid rgba(52, 152, 219, 0.2);
  overflow-y: auto;
  padding: 20px;
}

.game-area {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow: hidden;
}

.canvas-container {
  width: 100%;
  height: 100%;
  max-width: 900px;
  max-height: 600px;
  position: relative;
}

.port-scene {
  width: 100%;
  height: 100%;
  position: relative;
  background: linear-gradient(180deg, #1abc9c 0%, #16a085 50%, #2980b9 100%);
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.water-area {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 55%;
  background: linear-gradient(180deg, #2980b9 0%, #3498db 50%, #5dade2 100%);
  overflow: hidden;
}

.water-area::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(
    90deg,
    transparent,
    transparent 50px,
    rgba(255, 255, 255, 0.05) 50px,
    rgba(255, 255, 255, 0.05) 100px
  );
  animation: waterFlow 20s linear infinite;
}

@keyframes waterFlow {
  0% { transform: translateX(0); }
  100% { transform: translateX(100px); }
}

.ships-container {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  height: 100%;
  padding: 20px;
}

.ship-drop-zone {
  padding: 15px;
  border-radius: 15px;
  transition: all 0.3s ease;
  position: relative;
  border: 3px solid transparent;
  cursor: pointer;
}

.ship-drop-zone.has-order {
  animation: pulse 1.5s ease-in-out infinite;
}

.ship-drop-zone.is-hovered {
  background: rgba(46, 204, 113, 0.2);
}

@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(46, 204, 113, 0.4); }
  50% { box-shadow: 0 0 20px 10px rgba(46, 204, 113, 0.2); }
}

.ship {
  position: relative;
  width: 120px;
  height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.ship:hover {
  transform: scale(1.05);
}

.ship-body {
  position: relative;
  width: 100px;
  height: 50px;
}

.ship-deck {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 35px;
  background: inherit;
  border-radius: 0 0 50px 50px;
  border: 2px solid rgba(0, 0, 0, 0.3);
}

.ship-cabin {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40px;
  height: 25px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 5px 5px 0 0;
  border: 2px solid rgba(0, 0, 0, 0.2);
}

.ship-cabin::after {
  content: '';
  position: absolute;
  top: -15px;
  left: 50%;
  transform: translateX(-50%);
  width: 3px;
  height: 15px;
  background: #95a5a6;
}

.ship-name {
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: #fff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
  white-space: nowrap;
}

.dock-area {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 45%;
  background: linear-gradient(180deg, #7f8c8d 0%, #95a5a6 100%);
}

.dock-floor {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 15px;
  background: #5d6d7e;
  border-top: 3px solid #34495e;
}

.cargo-storage {
  display: grid;
  grid-template-columns: repeat(5, 60px);
  grid-template-rows: repeat(3, 60px);
  gap: 15px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 20px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 10px;
}

.cargo-item {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: all 0.2s ease;
  border: 3px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  position: relative;
}

.cargo-item:hover {
  transform: scale(1.08);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
}

.cargo-item:active {
  cursor: grabbing;
  transform: scale(0.95);
}

.cargo-item.dragging {
  opacity: 0.3;
  transform: scale(0.95);
}

.cargo-label {
  font-size: 10px;
  color: white;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  text-align: center;
  font-weight: bold;
  pointer-events: none;
}

.game-over-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
}

.modal-content {
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(52, 152, 219, 0.3);
}

.modal-content h2 {
  font-size: 2.5rem;
  margin-bottom: 30px;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.final-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-item {
  background: rgba(0, 0, 0, 0.3);
  padding: 15px;
  border-radius: 10px;
  border: 1px solid rgba(52, 152, 219, 0.2);
}

.stat-label {
  display: block;
  font-size: 0.9rem;
  color: #95a5a6;
  margin-bottom: 5px;
}

.stat-value {
  display: block;
  font-size: 1.8rem;
  font-weight: bold;
  color: #3498db;
}

.stat-value.error {
  color: #e74c3c;
}

.modal-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.btn-primary, .btn-secondary {
  padding: 12px 30px;
  border-radius: 25px;
  font-size: 1rem;
  font-weight: bold;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(90deg, #3498db, #2980b9);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(52, 152, 219, 0.4);
}

.btn-secondary {
  background: transparent;
  color: #95a5a6;
  border: 2px solid #95a5a6;
}

.btn-secondary:hover {
  background: rgba(149, 165, 166, 0.1);
  color: #ecf0f1;
}

@media (max-width: 1200px) {
  .sidebar {
    width: 250px;
  }
}

@media (max-width: 900px) {
  .game-main {
    flex-direction: column;
  }

  .sidebar {
    width: 100%;
    height: 30%;
    border-right: none;
    border-bottom: 2px solid rgba(52, 152, 219, 0.2);
    order: 2;
  }

  .game-area {
    order: 1;
    height: 70%;
  }

  .cargo-storage {
    grid-template-columns: repeat(5, 50px);
    grid-template-rows: repeat(3, 50px);
    gap: 10px;
  }

  .cargo-item {
    width: 50px;
    height: 50px;
  }

  .ship {
    width: 100px;
    height: 60px;
  }

  .ship-body {
    width: 80px;
    height: 40px;
  }
}
</style>
