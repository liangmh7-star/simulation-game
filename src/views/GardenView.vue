<script setup>
import { ref } from 'vue'
import { useGameStore } from '../stores/game'
import HelpModal from '../components/HelpModal.vue'

const store = useGameStore()
const showSeedMenu = ref(false)
const showHelp = ref(false)
const selectedPlotId = ref(null)

const handlePlotClick = (plot) => {
  if (plot.status === 'locked') return
  
  if (plot.status === 'empty') {
    selectedPlotId.value = plot.id
    showSeedMenu.value = true
  } else if (plot.status === 'growing') {
    store.waterPlot(plot.id)
  } else if (plot.status === 'ready') {
    store.harvest(plot.id)
  }
}

const selectSeed = (seedId) => {
  store.plant(selectedPlotId.value, seedId)
  showSeedMenu.value = false
  selectedPlotId.value = null
}

const getImgPath = (imgName) => {
  if (!imgName) return ''
  if (imgName.startsWith('/assets/')) return imgName
  return `/assets/${imgName}`
}

const getPlantImage = (plantId) => {
  if (!plantId) return ''
  const seedDef = store.itemDefs[plantId]
  if (!seedDef) return ''
  
  const outputId = seedDef.output
  const outputDef = store.itemDefs[outputId]
  
  return outputDef ? getImgPath(outputDef.img) : getImgPath(seedDef.img)
}
</script>

<template>
  <div class="garden-view" :style="{ backgroundImage: `url(/assets/hometown_bg.png)` }">
    <!-- Help Button -->
    <button class="help-btn" @click="showHelp = true">❓ 玩法</button>

    <div class="plot-grid">
      <div 
        v-for="plot in store.plots" 
        :key="plot.id"
        class="plot"
        :class="plot.status"
        @click="handlePlotClick(plot)"
      >
        <div v-if="plot.status === 'empty'" class="indicator pulse">➕</div>
        
        <div v-if="plot.status === 'growing'" class="plant-container">
          <img src="/assets/seed_bag.png" class="plant-icon small" />
          <div class="timer-bar">
            <div 
              class="timer-fill" 
              :style="{ width: (1 - (Date.now() - plot.startTime)/1000/plot.duration) * 100 + '%' }"
            ></div>
          </div>
          <div v-if="store.water > 0" class="water-hint">
            <img src="/assets/water_drop.png" width="20" />
          </div>
        </div>

        <div v-if="plot.status === 'ready'" class="plant-container ready">
          <img :src="getPlantImage(plot.plantId)" class="plant-icon bounce" />
        </div>

        <div v-if="plot.status === 'locked'" class="locked">🔒</div>
      </div>
    </div>

    <!-- Seed Selection Modal -->
    <div v-if="showSeedMenu" class="modal-overlay" @click.self="showSeedMenu = false">
      <div class="modal-content">
        <h3>选择种子</h3>
        <div class="seed-list">
          <div 
            v-for="(count, id) in store.inventory" 
            :key="id"
          >
            <!-- Check if it is a seed and has count > 0 -->
            <div v-if="store.itemDefs[id]?.type === 'seed' && count > 0" class="seed-item" @click="selectSeed(id)">
              <img src="/assets/seed_bag.png" width="40" />
              <span>{{ store.itemDefs[id].name }}</span>
              <span class="count">x{{ count }}</span>
            </div>
          </div>
        </div>
        <button class="close-btn" @click="showSeedMenu = false">取消</button>
      </div>
    </div>

    <!-- Help Modal -->
    <HelpModal v-if="showHelp" @close="showHelp = false" />
  </div>
</template>

<style scoped>
.garden-view {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.help-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid #ccc;
  border-radius: 20px;
  padding: 5px 10px;
  cursor: pointer;
  z-index: 10;
}

.plot-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 80%;
  margin-top: 20%; 
}

.plot {
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.3);
  border: 2px dashed rgba(139, 69, 19, 0.5);
  border-radius: 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  cursor: pointer;
  backdrop-filter: blur(2px);
  transition: transform 0.1s;
}

.plot:active { transform: scale(0.95); }
.plot.locked { background: rgba(0, 0, 0, 0.2); border: none; }

.indicator { font-size: 30px; color: #fff; text-shadow: 0 0 5px rgba(0,0,0,0.5); }

.plant-icon { width: 70%; height: 70%; object-fit: contain; }
.plant-icon.small { width: 50%; height: 50%; }

.timer-bar {
  position: absolute;
  bottom: 10px;
  left: 10%;
  width: 80%;
  height: 6px;
  background: rgba(0,0,0,0.3);
  border-radius: 3px;
  overflow: hidden;
}

.timer-fill {
  height: 100%;
  background: #76c7c0;
  transition: width 0.2s linear;
}

.water-hint {
  position: absolute;
  top: -10px;
  right: -10px;
  background: #fff;
  border-radius: 50%;
  padding: 4px;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
  animation: float 1s infinite alternate;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.modal-content {
  background: #fff;
  padding: 20px;
  border-radius: 16px;
  width: 80%;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
}

.seed-list { display: flex; flex-direction: column; gap: 10px; margin: 15px 0; }

.seed-item {
  display: flex;
  align-items: center;
  background: #f9f9f9;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #eee;
  cursor: pointer;
}

.seed-item img { margin-right: 10px; }
.seed-item .count { margin-left: auto; font-weight: bold; color: #666; }

.close-btn {
  background: #e6d5b8;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  color: #5a4a42;
  font-weight: bold;
  cursor: pointer;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(1); opacity: 0.8; }
}
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}
@keyframes float {
  from { transform: translateY(0); }
  to { transform: translateY(-5px); }
}
.pulse { animation: pulse 2s infinite; }
.bounce { animation: bounce 1s infinite; }
</style>
