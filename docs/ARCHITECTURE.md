# 架构说明 (Architecture)

## 目录结构
```
src/
├── assets/          # 静态资源 (图片等)
├── components/      # Vue 组件
│   └── HelpModal.vue # 玩法指引弹窗
├── stores/          # Pinia 状态管理
│   ├── game.js      # 核心游戏逻辑 (资源、库存、地块、家具)
│   └── npc.js       # NPC 数据与好感度事件
├── views/           # 页面视图
│   ├── HomeView.vue # 主菜单
│   ├── GardenView.vue # 核心种植与装修界面
│   ├── MarketView.vue # 商店与订单界面
│   ├── ProfileView.vue # NPC 档案与剧情界面
│   └── StoryView.vue   # 主线剧情播放界面
├── App.vue          # 根组件 (BGM 控制)
└── main.js          # 入口文件
```

## 核心设计
### 1. 数据流向
- **单一数据源**: 所有游戏数据（金币、库存、地块状态、NPC 好感度）均托管在 Pinia Store 中。
- **持久化**: `game.js` 和 `npc.js` 订阅 state 变更，自动同步到 `localStorage`。

### 2. 响应式系统
- **Vue 3 Composition API**: 逻辑复用更灵活。
- **Store 拆分**: 
    - `game.js`: 负责“物”的逻辑（作物生长、家具摆放、经济循环）。
    - `npc.js`: 负责“人”的逻辑（好感度、剧情触发）。

### 3. 组件通信
- **Props/Emits**: 仅用于通用 UI 组件（如弹窗）。
- **Store**: 业务组件（如 `GardenView`）直接读取/修改 Store，避免深层 Props 传递。

### 4. 适配策略
- **视口锁定**: CSS 强制 `max-width: 500px` 并在 PC 端居中。
- **资源管理**: 所有动态图片资源（NPC 立绘、作物图标、家具）均位于 `public/assets/`，通过文件名字符串在 Store 中引用。
    - **最新更新**: NPC 立绘迭代版本：
        - **小光**：**v23 更新**。橘发蓝眼少年，正面微笑立绘。
        - **小白**：**v18** 少女体型。
        - **小绿**：**v18** 白色吊带裙少女。
        - **小影**：保持 **v7** 经典版本。

### 5. 剧情系统
- **微小说架构**: 剧情数据结构化存储在 Store 中，支持多段对话、表情变化 (Mood) 和角色切换。
- **条件触发**: 监听 `level` 和 `heart` 变化自动解锁对应章节/事件。
