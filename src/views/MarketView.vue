<template>
  <div class="market-view">
    <div class="tabs">
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'orders' }"
        @click="activeTab = 'orders'"
      >
        订单
      </button>
      <button 
        class="tab-btn" 
        :class="{ active: activeTab === 'shop' }"
        @click="activeTab = 'shop'"
      >
        商店
      </button>
    </div>

    <div class="board">
      <!-- ORDERS TAB -->
      <div v-if="activeTab === 'orders'" class="tab-content">
        <h2>📜 委托板</h2>
        <div class="order-list">
          <div v-for="order in store.orders" :key="order.id" class="order-card">
            
            <div class="npc-bubble" v-if="order.npcId">
               <!-- Updated to use getNpcImage and proper styling for cropping -->
               <div class="avatar-crop">
                  <img :src="getNpcImage(order.npcId)" class="npc-avatar-img"/>
               </div>
               <div class="bubble-text">
                  <span class="npc-name">{{ npcStore.npcs[order.npcId]?.name }}:</span>
                  需要{{ order.count }}个{{ store.itemDefs[order.req].name }}!
               </div>
            </div>

            <div class="order-body">
              <div class="order-req">
                <img :src="getImgPath(order.req)" class="req-icon" />
                <div class="progress">
                  <span class="item-name">{{ store.itemDefs[order.req].name }}</span>
                  <span 
                    :class="{ green: (store.inventory[order.req] || 0) >= order.count, red: (store.inventory[order.req] || 0) < order.count }"
                  >
                    {{ store.inventory[order.req] || 0 }} / {{ order.count }}
                  </span>
                </div>
              </div>
              <div class="order-reward">
                <span>💰 {{ Math.floor(order.reward) }}</span>
                <span class="exp-reward">✨ +{{ Math.min(200, Math.max(50, Math.floor(order.reward / 2))) }} Exp</span>
                <span class="heart-reward" v-if="order.npcId">❤️ +1</span>
                <button 
                  :disabled="(store.inventory[order.req] || 0) < order.count"
                  @click="store.fulfillOrder(order.id)"
                  class="deliver-btn"
                >
                  交付
                </button>
              </div>
            </div>
          </div>
          
          <div v-if="store.orders.length === 0" class="empty-state">
            暂时没有新委托，请稍候...
          </div>
        </div>
      </div>

      <!-- SHOP TAB -->
      <div v-if="activeTab === 'shop'" class="tab-content">
        <h2>🛍️ 皮埃尔杂货铺</h2>
        <div class="shop-grid">
          <div v-for="(def, id) in shopItems" :key="id" class="shop-item" :class="{ locked: (def.unlockLevel || 1) > store.level }">
            <div class="item-preview">
              <img :src="getImgPath(id)" />
              <div v-if="(def.unlockLevel || 1) > store.level" class="lock-overlay">
                🔒 <br>Lv.{{ def.unlockLevel }}
              </div>
            </div>
            <div class="item-info">
              <span class="name">{{ def.name }}</span>
              <div class="price-action">
                <span class="price">💰 {{ def.cost }}</span>
                <button 
                  class="buy-btn" 
                  :disabled="store.coins < def.cost || (def.unlockLevel || 1) > store.level"
                  @click="store.buyItem(id)"
                >
                  购买
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/game'
import { useNpcStore } from '../stores/npc'

const store = useGameStore()
const npcStore = useNpcStore()
const activeTab = ref('orders')

const shopItems = computed(() => {
  const items = {}
  for (const [id, def] of Object.entries(store.itemDefs)) {
    if (def.cost) { 
      items[id] = def
    }
  }
  return items
})

const getImgPath = (itemId) => {
  const def = store.itemDefs[itemId]
  if (!def) return ''
  let imgName = def.img || `${itemId}.png`
  if (imgName.startsWith('/assets/')) return imgName
  return `/assets/${imgName}`
}

const getNpcImage = (npcId) => {
  const npc = npcStore.npcs[npcId]
  if (npc) {
    // Prefer avatar if available, otherwise fallback to image
    const img = npc.avatar || npc.image
    if (img) {
       if (img.startsWith('/assets/')) return img
       return `/assets/${img}`
    }
  }
  return '/assets/icons.png'
}
</script>

<style scoped>
.market-view {
  width: 100%;
  height: 100%;
  background: #fdf6e3;
  padding: 20px;
  box-sizing: border-box;
  background-image: url('/assets/market_bg.png'); 
  background-size: cover;
  background-position: center;
  display: flex;
  flex-direction: column;
}

.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
}

.tab-btn {
  flex: 1;
  padding: 10px;
  background: rgba(255,255,255,0.7);
  border: none;
  border-radius: 10px;
  font-weight: bold;
  color: #8b5a2b;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn.active {
  background: #ff9d66;
  color: white;
  transform: scale(1.05);
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
}

.board {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 15px;
  flex: 1;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.tab-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

h2 {
  text-align: center;
  color: #8b5a2b;
  margin-top: 0;
  border-bottom: 2px dashed #e6d5b8;
  padding-bottom: 10px;
  flex-shrink: 0;
}

.order-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding-top: 10px;
}

.shop-grid {
  flex: 1;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  padding-top: 10px;
}

.order-card {
  background: #fff;
  border: 1px solid #e6d5b8;
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.npc-bubble {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f0f4c3;
  padding: 5px 10px;
  border-radius: 20px;
  align-self: flex-start;
  margin-bottom: 5px;
}

.avatar-crop {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid white;
  overflow: hidden;
  position: relative;
}

.npc-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Removed scaling as we now use proper avatar images */
}

.bubble-text {
  font-size: 12px;
  color: #558b2f;
  font-weight: bold;
}

.npc-name {
    color: #33691e;
    margin-right: 5px;
}

.order-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.shop-item {
  background: #fff;
  border: 1px solid #e6d5b8;
  border-radius: 12px;
  padding: 10px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  position: relative;
}

.shop-item.locked {
  opacity: 0.8;
  background: #eee;
}

.item-preview {
  width: 80px;
  height: 80px;
  background: #f8f8f8;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.item-preview img {
  max-width: 90%;
  max-height: 90%;
}

.lock-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.4);
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  text-align: center;
  font-weight: bold;
  font-size: 14px;
}

.item-info {
  width: 100%;
}

.name {
  font-size: 14px;
  font-weight: bold;
  color: #555;
  display: block;
  text-align: center;
  margin-bottom: 5px;
}

.price-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 13px;
  color: #f9a825;
  font-weight: bold;
}

.buy-btn, .deliver-btn {
  background: #76c7c0;
  color: white;
  border: none;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  cursor: pointer;
}

.buy-btn:disabled, .deliver-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.order-req {
  display: flex;
  align-items: center;
  gap: 10px;
}

.req-icon {
  width: 40px;
  height: 40px;
  object-fit: contain;
  background: #f0f0f0;
  border-radius: 8px;
  padding: 4px;
}

.progress {
  display: flex;
  flex-direction: column;
  font-size: 14px;
  color: #555;
}
.item-name {
    font-size: 12px;
    color: #888;
}

.progress .green { color: #4caf50; font-weight: bold; }
.progress .red { color: #f44336; }

.order-reward {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  font-weight: bold;
  color: #f9a825;
}

.exp-reward {
  font-size: 11px;
  color: #9c27b0;
}

.heart-reward {
  font-size: 11px;
  color: #e91e63;
}

.empty-state {
  text-align: center;
  color: #999;
  margin-top: 50px;
}
</style>
