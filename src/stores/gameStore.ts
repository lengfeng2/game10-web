import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Cargo, Order, Ship, CargoType, GameState, GameConfig } from '../types'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('start')
  const score = ref(0)
  const timeLeft = ref(0)
  const currentLevel = ref(1)
  const orders = ref<Order[]>([])
  const ships = ref<Ship[]>([])
  const cargos = ref<Cargo[]>([])
  const selectedCargo = ref<Cargo | null>(null)
  const draggedCargo = ref<Cargo | null>(null)
  const draggedCargoPosition = ref({ x: 0, y: 0 })

  const gameConfig: GameConfig = {
    gameDuration: 180,
    orderInterval: 15000,
    maxOrders: 3,
    penaltyPoints: 50,
    bonusPoints: 100
  }

  const cargoTypes: { type: CargoType; name: string; color: string }[] = [
    { type: 'coal', name: '煤炭', color: '#2c3e50' },
    { type: 'steel', name: '钢材', color: '#95a5a6' },
    { type: 'grain', name: '粮食', color: '#f39c12' },
    { type: 'wood', name: '木材', color: '#8b4513' },
    { type: 'container', name: '集装箱', color: '#3498db' }
  ]

  const totalOrders = computed(() => orders.value.length)
  const completedOrders = computed(() => orders.value.filter(o => o.completed).length)
  const failedOrders = computed(() => orders.value.filter(o => o.failed).length)

  const initGame = () => {
    score.value = 0
    timeLeft.value = gameConfig.gameDuration
    currentLevel.value = 1
    orders.value = []
    selectedCargo.value = null
    draggedCargo.value = null
    gameState.value = 'playing'
    initShips()
    initCargos()
    generateOrder()
  }

  const initShips = () => {
    ships.value = [
      { id: 'ship1', name: '胜利号', x: 100, y: 500, width: 150, height: 100, color: '#e74c3c' },
      { id: 'ship2', name: '友谊号', x: 400, y: 500, width: 150, height: 100, color: '#3498db' },
      { id: 'ship3', name: '和谐号', x: 700, y: 500, width: 150, height: 100, color: '#2ecc71' }
    ]
  }

  const initCargos = () => {
    cargos.value = []
    cargoTypes.forEach((cargo, index) => {
      for (let i = 0; i < 3; i++) {
        cargos.value.push({
          id: `${cargo.type}-${i}-${Date.now()}`,
          name: cargo.name,
          type: cargo.type,
          color: cargo.color
        })
      }
    })
  }

  const generateOrder = () => {
    if (orders.value.length >= gameConfig.maxOrders) return

    const availableShips = ships.value.filter(
      ship => !orders.value.some(order => order.shipId === ship.id && !order.completed && !order.failed)
    )

    if (availableShips.length === 0) return

    const randomShip = availableShips[Math.floor(Math.random() * availableShips.length)]
    const cargoCount = Math.min(1 + Math.floor(currentLevel.value / 2), 3)
    const requiredCargos: CargoType[] = []

    for (let i = 0; i < cargoCount; i++) {
      const randomCargoType = cargoTypes[Math.floor(Math.random() * cargoTypes.length)]
      requiredCargos.push(randomCargoType.type)
    }

    const newOrder: Order = {
      id: `order-${Date.now()}`,
      shipId: randomShip.id,
      requiredCargos: [...requiredCargos],
      completed: false,
      failed: false
    }

    orders.value.push(newOrder)
  }

  const checkDelivery = (shipId: string, cargo: Cargo): boolean => {
    const order = orders.value.find(
      o => o.shipId === shipId && !o.completed && !o.failed
    )

    if (!order) return false

    const cargoIndex = order.requiredCargos.indexOf(cargo.type)

    if (cargoIndex === -1) {
      score.value = Math.max(0, score.value - gameConfig.penaltyPoints)
      order.failed = true
      return false
    }

    order.requiredCargos.splice(cargoIndex, 1)

    if (order.requiredCargos.length === 0) {
      order.completed = true
      score.value += gameConfig.bonusPoints
      currentLevel.value = Math.min(currentLevel.value + 1, 10)
      removeUsedCargo(cargo)
      setTimeout(generateOrder, 1000)
    } else {
      removeUsedCargo(cargo)
    }

    return true
  }

  const removeUsedCargo = (cargo: Cargo) => {
    const index = cargos.value.findIndex(c => c.id === cargo.id)
    if (index !== -1) {
      cargos.value.splice(index, 1)
      replenishCargo(cargo.type)
    }
  }

  const replenishCargo = (cargoType: CargoType) => {
    const cargoInfo = cargoTypes.find(c => c.type === cargoType)
    if (cargoInfo) {
      cargos.value.push({
        id: `${cargoType}-${Date.now()}`,
        name: cargoInfo.name,
        type: cargoType,
        color: cargoInfo.color
      })
    }
  }

  const setGameState = (state: GameState) => {
    gameState.value = state
  }

  const tickTime = () => {
    if (timeLeft.value > 0) {
      timeLeft.value--
      if (timeLeft.value === 0) {
        gameState.value = 'ended'
      }
    }
  }

  const setSelectedCargo = (cargo: Cargo | null) => {
    selectedCargo.value = cargo
  }

  const setDraggedCargo = (cargo: Cargo | null) => {
    draggedCargo.value = cargo
  }

  const setDraggedCargoPosition = (x: number, y: number) => {
    draggedCargoPosition.value = { x, y }
  }

  const getCargoName = (type: CargoType): string => {
    const cargo = cargoTypes.find(c => c.type === type)
    return cargo ? cargo.name : ''
  }

  const getShipById = (shipId: string): Ship | undefined => {
    return ships.value.find(ship => ship.id === shipId)
  }

  return {
    gameState,
    score,
    timeLeft,
    currentLevel,
    orders,
    ships,
    cargos,
    selectedCargo,
    draggedCargo,
    draggedCargoPosition,
    gameConfig,
    cargoTypes,
    totalOrders,
    completedOrders,
    failedOrders,
    initGame,
    generateOrder,
    checkDelivery,
    setGameState,
    tickTime,
    setSelectedCargo,
    setDraggedCargo,
    setDraggedCargoPosition,
    getCargoName,
    getShipById
  }
})
