export interface Cargo {
  id: string
  name: string
  type: CargoType
  color: string
}

export interface Order {
  id: string
  shipId: string
  requiredCargos: CargoType[]
  completed: boolean
  failed: boolean
}

export interface Ship {
  id: string
  name: string
  x: number
  y: number
  width: number
  height: number
  color: string
}

export type CargoType = 'coal' | 'steel' | 'grain' | 'wood' | 'container'

export type GameState = 'start' | 'playing' | 'paused' | 'ended'

export interface GameConfig {
  gameDuration: number
  orderInterval: number
  maxOrders: number
  penaltyPoints: number
  bonusPoints: number
}
