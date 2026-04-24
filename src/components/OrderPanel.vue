<script setup lang="ts">
import { computed } from 'vue'
import type { Order, Ship, CargoType } from '../types'

const props = defineProps<{
  orders: Order[]
  getShipById: (shipId: string) => Ship | undefined
  getCargoName: (type: CargoType) => string
}>()

const activeOrders = computed(() => 
  props.orders.filter(order => !order.completed && !order.failed)
)

const completedOrders = computed(() => 
  props.orders.filter(order => order.completed)
)

const failedOrders = computed(() => 
  props.orders.filter(order => order.failed)
)

const getShipInfo = (shipId: string) => {
  const ship = props.getShipById(shipId)
  return {
    name: ship?.name || '未知船只',
    color: ship?.color || '#95a5a6'
  }
}

const formatCargoList = (cargos: CargoType[]) => {
  return cargos.map(type => props.getCargoName(type)).join('、')
}
</script>

<template>
  <div class="order-panel">
    <div class="panel-header">
      <h3>订单面板</h3>
      <div class="order-stats">
        <span class="stat active">{{ activeOrders.length }} 进行中</span>
        <span class="stat completed">{{ completedOrders.length }} 已完成</span>
        <span class="stat failed">{{ failedOrders.length }} 已失败</span>
      </div>
    </div>

    <div class="orders-container">
      <div v-if="activeOrders.length === 0" class="empty-orders">
        <div class="empty-icon">📦</div>
        <p>暂无订单</p>
        <p class="empty-hint">请等待新的货轮订单</p>
      </div>

      <div
        v-for="order in activeOrders"
        :key="order.id"
        class="order-card active-order"
      >
        <div class="order-ship">
          <div 
            class="ship-indicator" 
            :style="{ backgroundColor: getShipInfo(order.shipId).color }"
          ></div>
          <span class="ship-name">{{ getShipInfo(order.shipId).name }}</span>
        </div>

        <div class="order-requirements">
          <div class="requirement-label">所需货物：</div>
          <div class="cargo-list">
            <span
              v-for="(cargo, index) in order.requiredCargos"
              :key="`${order.id}-${index}`"
              class="cargo-tag"
            >
              {{ getCargoName(cargo) }}
            </span>
          </div>
        </div>

        <div class="order-hint">
          <span>拖拽对应货物到船上</span>
          <span class="hint-arrow">→</span>
        </div>
      </div>
    </div>

    <div v-if="completedOrders.length > 0" class="history-section">
      <h4>已完成订单</h4>
      <div class="history-list">
        <div
          v-for="order in completedOrders.slice(-3).reverse()"
          :key="order.id"
          class="history-item success"
        >
          <span class="ship-name">{{ getShipInfo(order.shipId).name }}</span>
          <span class="order-status">✓ 已完成</span>
        </div>
      </div>
    </div>

    <div v-if="failedOrders.length > 0" class="history-section">
      <h4>失败订单</h4>
      <div class="history-list">
        <div
          v-for="order in failedOrders.slice(-2).reverse()"
          :key="order.id"
          class="history-item error"
        >
          <span class="ship-name">{{ getShipInfo(order.shipId).name }}</span>
          <span class="order-status">✗ 已失败</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.panel-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid rgba(52, 152, 219, 0.3);
}

.panel-header h3 {
  font-size: 1.3rem;
  color: #3498db;
  margin-bottom: 10px;
}

.order-stats {
  display: flex;
  gap: 15px;
  font-size: 0.85rem;
}

.order-stats .stat {
  padding: 4px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
}

.order-stats .stat.active {
  color: #f39c12;
  background: rgba(243, 156, 18, 0.1);
}

.order-stats .stat.completed {
  color: #2ecc71;
  background: rgba(46, 204, 113, 0.1);
}

.order-stats .stat.failed {
  color: #e74c3c;
  background: rgba(231, 76, 60, 0.1);
}

.orders-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 5px;
}

.empty-orders {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #7f8c8d;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-orders p {
  margin-bottom: 5px;
}

.empty-hint {
  font-size: 0.85rem;
  opacity: 0.7;
}

.order-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.active-order {
  border-left: 4px solid #f39c12;
  animation: orderPulse 2s ease-in-out infinite;
}

@keyframes orderPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(243, 156, 18, 0.2); }
  50% { box-shadow: 0 0 15px 5px rgba(243, 156, 18, 0.1); }
}

.order-ship {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
}

.ship-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 10px;
  box-shadow: 0 0 10px currentColor;
}

.ship-name {
  font-weight: bold;
  color: #ecf0f1;
  font-size: 1rem;
}

.order-requirements {
  margin-bottom: 10px;
}

.requirement-label {
  font-size: 0.85rem;
  color: #95a5a6;
  margin-bottom: 8px;
}

.cargo-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cargo-tag {
  background: rgba(52, 152, 219, 0.2);
  color: #3498db;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 0.85rem;
  border: 1px solid rgba(52, 152, 219, 0.3);
}

.order-hint {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8rem;
  color: #7f8c8d;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.hint-arrow {
  color: #f39c12;
  font-size: 1.2rem;
  animation: arrowBounce 1s ease-in-out infinite;
}

@keyframes arrowBounce {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(5px); }
}

.history-section {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.history-section h4 {
  font-size: 0.9rem;
  color: #95a5a6;
  margin-bottom: 10px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
}

.history-item.success {
  background: rgba(46, 204, 113, 0.1);
  border-left: 3px solid #2ecc71;
}

.history-item.error {
  background: rgba(231, 76, 60, 0.1);
  border-left: 3px solid #e74c3c;
}

.history-item .ship-name {
  color: #bdc3c7;
}

.history-item .order-status {
  font-weight: bold;
}

.history-item.success .order-status {
  color: #2ecc71;
}

.history-item.error .order-status {
  color: #e74c3c;
}

/* 滚动条样式 */
.orders-container::-webkit-scrollbar {
  width: 5px;
}

.orders-container::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

.orders-container::-webkit-scrollbar-thumb {
  background: rgba(52, 152, 219, 0.3);
  border-radius: 3px;
}

.orders-container::-webkit-scrollbar-thumb:hover {
  background: rgba(52, 152, 219, 0.5);
}
</style>
