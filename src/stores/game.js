import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useNpcStore } from './npc'

export const useGameStore = defineStore('game', () => {
  const npcStore = useNpcStore()

  // --- State ---
  const coins = ref(100)
  const water = ref(20)
  const maxWater = ref(50)
  const level = ref(1)
  const exp = ref(0)
  
  // Level Up Notification State
  const showLevelUpModal = ref(false)
  const levelUpRewards = ref([])

  // Inventory: { itemId: count }
  const inventory = ref({
    // Initial Seeds
    'seed_turnip': 5,
    'seed_potato': 2,
    
    // Initial Crops
    'crop_turnip': 0,
    'crop_potato': 0,
    'crop_tomato': 0,
    'crop_corn': 0,
    'crop_pumpkin': 0,
    
    // Furniture
    'furniture_chair': 0,
    'furniture_lamp': 0,
    'furniture_bookshelf': 0,
    'furniture_rug': 0,
    'furniture_potted_plant': 0,
    'furniture_sofa': 0,
    'furniture_table_lamp': 0,
    'furniture_wooden_desk': 0,
    'furniture_hanging_painting': 0,
    'furniture_fireplace': 0,
    'furniture_clock': 0,
    'furniture_full_length_mirror': 0,
    'furniture_retro_tv': 0,
    'furniture_cozy_bed': 0
  })

  // Plots: Array of objects
  const plots = ref([
    { id: 1, status: 'empty', plantId: null, startTime: 0, duration: 0 },
    { id: 2, status: 'empty', plantId: null, startTime: 0, duration: 0 },
    { id: 3, status: 'locked', plantId: null, startTime: 0, duration: 0 },
    { id: 4, status: 'locked', plantId: null, startTime: 0, duration: 0 },
  ])

  // Orders
  const orders = ref([])
  const orderRefreshInterval = ref(null)

  // Home Layout (Placed Furniture)
  const homeLayout = ref([])

  // Story Progress
  const story = ref({
    unlockedChapters: [1], 
    currentChapter: 1,
    readChapters: []
  })

  // Definitions
  const itemDefs = {
    // Seeds & Vegetables
    'seed_turnip': { name: '白萝卜种子', type: 'seed', growTime: 10, output: 'crop_turnip', cost: 10, img: '/assets/seed_bag.png', unlockLevel: 1 },
    'seed_potato': { name: '金土豆种子', type: 'seed', growTime: 20, output: 'crop_potato', cost: 15, img: '/assets/seed_bag.png', unlockLevel: 1 },
    'seed_tomato': { name: '红番茄种子', type: 'seed', growTime: 30, output: 'crop_tomato', cost: 20, img: '/assets/seed_bag.png', unlockLevel: 2 },
    'seed_corn': { name: '甜玉米种子', type: 'seed', growTime: 40, output: 'crop_corn', cost: 25, img: '/assets/seed_bag.png', unlockLevel: 5 },
    'seed_pumpkin': { name: '大南瓜种子', type: 'seed', growTime: 60, output: 'crop_pumpkin', cost: 40, img: '/assets/seed_bag.png', unlockLevel: 7 },
    
    'crop_turnip': { name: '白萝卜', type: 'crop', sellPrice: 20, img: '/assets/crop_turnip_transparent.png' },
    'crop_potato': { name: '金土豆', type: 'crop', sellPrice: 35, img: '/assets/crop_potato_transparent.png' },
    'crop_tomato': { name: '红番茄', type: 'crop', sellPrice: 50, img: '/assets/crop_tomato_transparent_transparent.png' },
    'crop_corn': { name: '甜玉米', type: 'crop', sellPrice: 65, img: '/assets/crop_corn_transparent.png' },
    'crop_pumpkin': { name: '大南瓜', type: 'crop', sellPrice: 100, img: '/assets/crop_pumpkin_transparent.png' },
    
    // Furniture
    'furniture_chair': { name: '木制花园椅', type: 'furniture', cost: 100, score: 10, img: '/assets/furniture_chair.png', unlockLevel: 1 },
    'furniture_lamp': { name: '复古路灯', type: 'furniture', cost: 150, score: 15, img: '/assets/furniture_lamp.png', unlockLevel: 1 },
    'furniture_bookshelf': { name: '木质书架', type: 'furniture', cost: 300, score: 30, img: '/assets/furniture_bookshelf_transparent_transparent.png', unlockLevel: 3 },
    'furniture_rug': { name: '圆形地毯', type: 'furniture', cost: 200, score: 20, img: '/assets/furniture_rug_transparent_transparent.png', unlockLevel: 3 },
    'furniture_potted_plant': { name: '大型绿植', type: 'furniture', cost: 350, score: 35, img: '/assets/furniture_plant_new_transparent.png', unlockLevel: 4 },
    'furniture_sofa': { name: '舒适沙发', type: 'furniture', cost: 500, score: 50, img: '/assets/furniture_sofa_v15_final_transparent.png', unlockLevel: 5 },
    'furniture_table_lamp': { name: '复古台灯', type: 'furniture', cost: 400, score: 40, img: '/assets/furniture_table_lamp_new_transparent.png', unlockLevel: 6 },
    'furniture_wooden_desk': { name: '木质书桌', type: 'furniture', cost: 600, score: 60, img: '/assets/furniture_wooden_desk_new_transparent.png', unlockLevel: 5 },
    'furniture_hanging_painting': { name: '风景挂画', type: 'furniture', cost: 250, score: 25, img: '/assets/furniture_painting_v13_final.png', unlockLevel: 6 },
    'furniture_fireplace': { name: '复古壁炉', type: 'furniture', cost: 800, score: 80, img: '/assets/furniture_fireplace_transparent_transparent.png', unlockLevel: 7 },
    'furniture_retro_tv': { name: '电视机', type: 'furniture', cost: 1200, score: 85, img: '/assets/furniture_tv_painting_v16_transparent.png', unlockLevel: 8 },
    'furniture_clock': { name: '落地摆钟', type: 'furniture', cost: 900, score: 90, img: '/assets/furniture_clock_transparent_transparent.png', unlockLevel: 8 },
    'furniture_full_length_mirror': { name: '穿衣镜', type: 'furniture', cost: 1000, score: 100, img: '/assets/furniture_full_length_mirror_transparent_transparent.png', unlockLevel: 9 },
    'furniture_cozy_bed': { name: '舒适大床', type: 'furniture', cost: 1500, score: 120, img: '/assets/furniture_cozy_bed_transparent.png', unlockLevel: 10 }
  }

  // Story Content - Updated with "Time Capsule" Coherent Storyline (Lv 10/20/30)
  const storyChapters = [
    {
      id: 1,
      title: "辞职信",
      unlockLevel: 1,
      content: [
        { speaker: "我", text: "终于递交了辞职信...再见，996的生活。", mood: "normal" },
        { speaker: "我", text: "听说老家的房子还在，是时候回去看看了。", mood: "happy" },
        { speaker: "我", text: "希望儿时的那些朋友们，还记得我。", mood: "normal" }
      ]
    },
    {
      id: 2,
      title: "重逢",
      unlockLevel: 2,
      content: [
        { speaker: "小白", text: "哇！你真的回来啦？我还以为你把我们忘了呢！", mood: "happy" },
        { speaker: "我", text: "怎么会呢，我还记得我们以前经常去河边的大树下玩。", mood: "happy" },
        { speaker: "小光", text: "太好了！以后又可以一起踢球了！", mood: "happy" },
        { speaker: "小影", text: "......欢迎回家。", mood: "normal" }
      ]
    },
    {
      id: 3,
      title: "旧地重游",
      unlockLevel: 4, 
      content: [
        { speaker: "我", text: "这里...变化真大啊。以前这里明明是个小山坡。", mood: "normal" },
        { speaker: "小绿", text: "是啊，不过只要用心耕种，土地会重新焕发生机的。", mood: "happy" },
        { speaker: "小光", text: "别感伤啦！我们一起努力，把村子建设得比以前更好！", mood: "happy" }
      ]
    },
    {
      id: 4,
      title: "重逢的契机",
      unlockLevel: 10,
      content: [
          { speaker: "小白", text: "呐呐，我最近做梦，梦到了我们小时候一起埋下的“宝物”！", mood: "happy" },
          { speaker: "我", text: "宝物？你是说时光胶囊吗？", mood: "normal" },
          { speaker: "小白", text: "对！但是...我记不清埋在哪里了。呜呜...", mood: "sad" },
          { speaker: "小光", text: "我记得好像是在河边？那时候我们还在那里抓鱼来着。", mood: "normal" },
          { speaker: "小影", text: "不...我觉得是在那棵老树下。那天傍晚夕阳很红。", mood: "normal" },
          { speaker: "小绿", text: "既然大家都有印象，不如我们一起去找找吧？", mood: "happy" }
      ]
    },
    {
      id: 5,
      title: "寻找回忆",
      unlockLevel: 20,
      content: [
          { speaker: "旁白", text: "（大家来到了河边的大树下，一起挖掘着...）", mood: "normal" },
          { speaker: "小光", text: "挖到了！真的是个铁盒子！", mood: "happy" },
          { speaker: "小白", text: "快打开快打开！", mood: "happy" },
          { speaker: "我", text: "（打开盒子，里面躺着小时候的画、几颗弹珠，还有一封泛黄的信）", mood: "normal" },
          { speaker: "小影", text: "“给未来的我们”...这字写得好丑啊，一定是小光写的。", mood: "happy" },
          { speaker: "小光", text: "喂！那时候大家明明都说写得很有气势！", mood: "sad" },
          { speaker: "小绿", text: "呵呵，看着这些稚嫩的笔迹，感觉一切都像在昨天。", mood: "happy" }
      ]
    },
    {
      id: 6,
      title: "新的约定",
      unlockLevel: 30,
      content: [
          { speaker: "我", text: "“长大后我们要一起举办最棒的庆典”...信里最后是这么写的。", mood: "normal" },
          { speaker: "小白", text: "庆典！好怀念啊，以前村子里的庆典最热闹了！", mood: "happy" },
          { speaker: "小绿", text: "既然大家又聚在了一起，不如真的着手准备村庄的庆典吧？", mood: "happy" },
          { speaker: "小光", text: "好主意！这次我们要办得比以前更大！", mood: "happy" },
          { speaker: "我", text: "那我来负责提供最好的农产品！一定会让大家大吃一惊的。", mood: "happy" },
          { speaker: "小影", text: "那我就来记录这一切吧。作为我们新的回忆。", mood: "normal" }
      ]
    }
  ]

  // --- Actions ---
  function initGame() {
    npcStore.initNpc() // Init NPC Store

    const saved = localStorage.getItem('fairy-tale-weaver-save')
    if (saved) {
      const data = JSON.parse(saved)
      coins.value = data.coins || 100
      water.value = data.water || 20
      level.value = data.level || 1
      exp.value = data.exp || 0
      
      // Merge inventory to keep new items if added
      inventory.value = { ...inventory.value, ...(data.inventory || {}) }
      
      plots.value = data.plots || plots.value
      homeLayout.value = data.homeLayout || []
      story.value = data.story || { unlockedChapters: [1], currentChapter: 1, readChapters: [] }
    }
    
    // Auto refresh orders every 1 minute (60 seconds)
    if (orderRefreshInterval.value) clearInterval(orderRefreshInterval.value)
    orderRefreshInterval.value = setInterval(() => {
        refreshOrders()
    }, 60 * 1000)

    // Ensure initial orders
    if (orders.value.length === 0) {
      generateOrders()
    }
    
    // Check for unlocks on init too, in case rules changed
    checkUnlocks()
  }

  function saveGame() {
    localStorage.setItem('fairy-tale-weaver-save', JSON.stringify({
      coins: coins.value,
      water: water.value,
      level: level.value,
      exp: exp.value,
      inventory: inventory.value,
      plots: plots.value,
      homeLayout: homeLayout.value,
      story: story.value
    }))
  }

  function plant(plotId, seedId) {
    const plot = plots.value.find(p => p.id === plotId)
    if (plot && plot.status === 'empty' && inventory.value[seedId] > 0) {
      inventory.value[seedId]--
      plot.status = 'growing'
      plot.plantId = seedId
      plot.startTime = Date.now()
      plot.duration = itemDefs[seedId].growTime
      saveGame()
    }
  }

  function waterPlot(plotId) {
    const plot = plots.value.find(p => p.id === plotId)
    if (plot && plot.status === 'growing' && water.value > 0) {
      water.value--
      plot.duration = Math.max(0, plot.duration - 5) 
      saveGame()
    }
  }

  function harvest(plotId) {
    const plot = plots.value.find(p => p.id === plotId)
    if (plot && plot.status === 'ready') {
      const seedId = plot.plantId
      const outputId = itemDefs[seedId].output
      
      inventory.value[outputId] = (inventory.value[outputId] || 0) + 1
      
      plot.status = 'empty'
      plot.plantId = null
      plot.startTime = 0
      plot.duration = 0
      
      addExp(10) 
      saveGame()
    }
  }

  function checkUnlocks() {
    // Level Up Unlocks logic
    if (level.value >= 2) {
        if (plots.value[2].status === 'locked') plots.value[2].status = 'empty'
    }
    if (level.value >= 3) {
        if (plots.value[3].status === 'locked') plots.value[3].status = 'empty'
    }
    
    // Check for story unlocks
    storyChapters.forEach(chapter => {
        if (level.value >= chapter.unlockLevel && !story.value.unlockedChapters.includes(chapter.id)) {
            story.value.unlockedChapters.push(chapter.id)
            // Optional: Auto-show story logic could be handled by UI watching this
        }
    })
    saveGame()
  }

  function addExp(amount) {
    if (level.value >= 30) return 

    exp.value += amount
    const nextLevelExp = level.value * 100 
    
    if (exp.value >= nextLevelExp) {
      level.value++
      exp.value -= nextLevelExp
      
      showLevelUpModal.value = true
      levelUpRewards.value = [] 

      checkUnlocks()
    }
  }

  function closeLevelUpModal() {
    showLevelUpModal.value = false
  }

  function tick() {
    if (Date.now() % 10000 < 1000 && water.value < maxWater.value) {
      water.value++
    }

    plots.value.forEach(plot => {
      if (plot.status === 'growing') {
        const elapsed = (Date.now() - plot.startTime) / 1000
        if (elapsed >= plot.duration) {
          plot.status = 'ready'
        }
      }
    })
  }

  function refreshOrders() {
      // Periodic refresh... limit max 3
      if (orders.value.length < 3) {
          generateOrders()
      } else {
          // If full, remove oldest
          orders.value.shift()
          generateOrders()
      }
      saveGame()
  }

  function generateOrders() {
    if (orders.value.length >= 3) return

    const availableSeeds = Object.keys(itemDefs)
      .filter(k => itemDefs[k].type === 'seed' && (itemDefs[k].unlockLevel || 1) <= level.value)
    
    const availableCrops = availableSeeds.map(s => itemDefs[s].output)
    
    if (availableCrops.length === 0) return 

    const needs = availableCrops[Math.floor(Math.random() * availableCrops.length)]
    const count = Math.floor(Math.random() * 3) + 1
    
    // Assign Random NPC
    const npcIds = ['xiaobai', 'xiaolv', 'xiaoguang', 'xiaoying']
    const npcId = npcIds[Math.floor(Math.random() * npcIds.length)]

    orders.value.push({
      id: Date.now() + Math.random(),
      req: needs,
      count: count,
      npcId: npcId,
      reward: itemDefs[needs].sellPrice * count * 1.2
    })
  }

  function fulfillOrder(orderId) {
    const idx = orders.value.findIndex(o => o.id === orderId)
    if (idx === -1) return

    const order = orders.value[idx]
    if ((inventory.value[order.req] || 0) >= order.count) {
      inventory.value[order.req] -= order.count
      coins.value += Math.floor(order.reward)
      
      // Exp logic
      const xpGain = Math.min(200, Math.max(50, Math.floor(order.reward / 2)))
      addExp(xpGain)
      
      // NPC Heart Reward (+5)
      if (order.npcId) {
        npcStore.increaseHeart(order.npcId, 5)
      }

      orders.value.splice(idx, 1)
      setTimeout(generateOrders, 2000)
      saveGame()
    }
  }

  function buyItem(itemId) {
    const def = itemDefs[itemId]
    if ((def.unlockLevel || 1) > level.value) return

    if (coins.value >= def.cost) {
      coins.value -= def.cost
      inventory.value[itemId] = (inventory.value[itemId] || 0) + 1
      saveGame()
    }
  }

  function placeFurniture(itemId, x, y, scale = 1.0) {
    if (inventory.value[itemId] > 0) {
      inventory.value[itemId]--
      homeLayout.value.push({
        id: Date.now() + Math.random(),
        itemId: itemId,
        x: x,
        y: y,
        scale: scale
      })
      saveGame()
    }
  }

  function moveFurniture(id, x, y, scale) {
    const item = homeLayout.value.find(i => i.id === id)
    if (item) {
      item.x = x
      item.y = y
      if (scale !== undefined) item.scale = scale
      saveGame()
    }
  }

  function removeFurniture(id) {
    const idx = homeLayout.value.findIndex(i => i.id === id)
    if (idx !== -1) {
      const item = homeLayout.value[idx]
      inventory.value[item.itemId] = (inventory.value[item.itemId] || 0) + 1
      homeLayout.value.splice(idx, 1)
      saveGame()
    }
  }
  
  function markChapterRead(chapterId) {
    if (!story.value.readChapters.includes(chapterId)) {
        story.value.readChapters.push(chapterId)
        saveGame()
    }
  }

  return {
    coins, water, maxWater, level, exp, inventory, plots, orders, itemDefs, homeLayout, story, storyChapters,
    showLevelUpModal, levelUpRewards, closeLevelUpModal,
    initGame, plant, waterPlot, harvest, tick, fulfillOrder, buyItem,
    placeFurniture, moveFurniture, removeFurniture, markChapterRead, addExp, checkUnlocks
  }
})
