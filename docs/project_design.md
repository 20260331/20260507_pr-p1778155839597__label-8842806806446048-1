# 项目设计文档 - 赛博消消乐

## 1. 系统架构

```mermaid
flowchart TD
    subgraph Frontend["前端应用"]
        HTML[index.html] --> CSS[样式系统]
        HTML --> JS[JavaScript 引擎]
        
        CSS --> Tokens[Design Tokens]
        CSS --> Animations[动效系统]
        
        JS --> GameCore[游戏核心引擎]
        JS --> UIManager[UI 管理器]
        JS --> AudioSystem[音频系统]
        JS --> ParticleSystem[粒子系统]
        
        GameCore --> Board[棋盘管理]
        GameCore --> Levels[关卡系统]
        GameCore --> Items[道具系统]
        
        Board --> Blocks[方块类]
        Board --> Effects[特效方块]
        Board --> Obstacles[障碍物]
    end
    
    subgraph Storage["本地存储"]
        LocalStorage[localStorage]
    end
    
    JS --> LocalStorage
```

## 2. 数据模型

由于本项目为纯前端无数据库项目，数据模型以 JavaScript 对象/类结构呈现：

### 2.1 方块类型枚举
```javascript
const BlockType = {
    ENERGY_CORE: 'energy_core',      // 能量核心 - 霓虹蓝
    QUANTUM_CHIP: 'quantum_chip',    // 量子芯片 - 荧光紫
    PULSE_BATTERY: 'pulse_battery',  // 脉冲电池 - 科技红
    SUPER_CRYSTAL: 'super_crystal',  // 超导晶体 - 荧光绿
    HOLO_PROJECTOR: 'holo_projector',// 全息投影 - 橙色
    NEURAL_LINK: 'neural_link'       // 神经接口 - 粉色
};
```

### 2.2 特效方块枚举
```javascript
const SpecialType = {
    NONE: 'none',
    LINE_H: 'line_horizontal',   // 横向直线特效
    LINE_V: 'line_vertical',     // 纵向直线特效
    EXPLOSION: 'explosion',       // 爆炸特效 (3x3)
    MAGIC_CORE: 'magic_core'      // 魔力核心 (全屏同色)
};
```

### 2.3 障碍物类型
```javascript
const ObstacleType = {
    ICE: 'ice',           // 冰块 - 需消除一次解除
    QUANTUM_BARRIER: 'quantum_barrier', // 量子屏障 - 需消除两次
    VINE: 'vine'          // 藤蔓 - 每回合扩散
};
```

### 2.4 关卡数据结构
```javascript
class Level {
    id: number;              // 关卡ID
    gridSize: number;        // 棋盘大小 6/7/8
    targetType: string;      // 目标类型: score/collect/obstacle
    targetValue: object;     // 目标值
    maxMoves: number;        // 最大步数
    obstacles: array;        // 初始障碍物布局
    unlockStar: number;      // 解锁所需星数
}
```

### 2.5 游戏状态
```javascript
class GameState {
    currentLevel: number;
    score: number;
    movesLeft: number;
    targetProgress: object;
    board: Block[][];
    items: Item[];
    isPlaying: boolean;
    isPaused: boolean;
}
```

## 3. 接口清单

本项目为纯前端应用，无后端 API。以下为核心模块公开方法：

### 3.1 GameCore 模块
- `init()` - 初始化游戏引擎
- `startLevel(levelId)` - 开始指定关卡
- `restartLevel()` - 重新开始当前关卡
- `pauseGame()` - 暂停游戏
- `resumeGame()` - 继续游戏
- `useItem(itemType)` - 使用道具

### 3.2 Board 模块
- `generateBoard(size, level)` - 生成棋盘
- `swapBlocks(pos1, pos2)` - 交换方块
- `checkMatches()` - 检测匹配
- `removeMatches(matches)` - 移除匹配的方块
- `dropBlocks()` - 下落填充
- `checkPossibleMoves()` - 检查可行移动

### 3.3 UI 模块
- `showLevelSelect()` - 显示关卡选择
- `showGameUI()` - 显示游戏界面
- `showResultPopup(result)` - 显示结果弹窗
- `updateScore(score)` - 更新分数显示
- `updateMoves(moves)` - 更新步数显示

### 3.4 Audio 模块
- `playBGM()` - 播放背景音乐
- `stopBGM()` - 停止背景音乐
- `playEffect(effectName)` - 播放音效
- `toggleMute()` - 切换静音

## 4. 页面清单

| 页面/状态 | 功能描述 |
|----------|---------|
| 加载页 | 赛博风格进度条，量子加载动画 |
| 主菜单 | 游戏标题、开始游戏、设置按钮 |
| 关卡选择 | 10关网格布局，星级显示，锁定状态 |
| 游戏主界面 | 棋盘、分数、步数、目标、道具栏 |
| 暂停弹窗 | 继续、重新开始、返回主页 |
| 结算弹窗 | 分数、星级、解锁奖励、下一关/重玩 |
| 设置弹窗 | 音效开关、背景音乐开关 |

## 5. 示例数据规划

### 5.1 关卡配置数据
- 10个关卡配置，含目标、步数、障碍物布局
- 3个分数目标关卡、3个收集目标关卡、4个障碍清除关卡

### 5.2 Mock 数据位置
- `frontend/js/levels.js` - 关卡配置数据
- `frontend/js/data.js` - 游戏常量与配置

## 6. 前端设计规范（遵循 frontend-master 标准）

### 6.1 设计方向
- **美学风格**：赛博朋克 (Cyberpunk) + 霓虹灯效 + 暗黑科技感
- **设计关键词**：霓虹、发光、科技、深邃、电流、未来
- **情绪参考**：《赛博朋克2077》游戏界面、Blade Runner 霓虹都市

### 6.2 色彩体系

#### 主色调
- **深邃黑 (背景底色)**：`#0f1118` — 主背景
- **霓虹蓝 (Primary)**：`#00f0ff` — 主要强调色、能量核心
- **荧光紫 (Secondary)**：`#d000ff` — 次要强调色、量子芯片
- **科技红 (Accent)**：`#ff0080` — 警示/强调、脉冲电池

#### 方块色彩
| 方块类型 | 色值 | 形状 |
|---------|------|------|
| 能量核心 | `#00f0ff` | 圆形 |
| 量子芯片 | `#d000ff` | 方形 |
| 脉冲电池 | `#ff0080` | 三角形 |
| 超导晶体 | `#00ff88` | 菱形 |
| 全息投影 | `#ff8800` | 五边形 |
| 神经接口 | `#ff66b2` | 六边形 |

#### 中性色阶梯
```css
--gray-50: #f8fafc;
--gray-100: #e2e8f0;
--gray-200: #cbd5e1;
--gray-300: #94a3b8;
--gray-400: #64748b;
--gray-500: #475569;
--gray-600: #334155;
--gray-700: #1e293b;
--gray-800: #1a1f2e;
--gray-900: #0f1118;
```

#### 语义色
```css
--success: #00ff88;
--warning: #ffaa00;
--error: #ff3366;
--info: #00f0ff;
```

#### 60-30-10 法则
- 60% 深邃黑/深灰底色
- 30% 霓虹蓝/紫渐变
- 10% 科技红/荧光绿强调

### 6.3 字体体系

- **标题字体**：`Orbitron` (Google Fonts) — 未来科技风
- **正文字体**：`Rajdhani` (Google Fonts) — 几何感数字风
- **中文备用**：`"Noto Sans SC"` (Google Fonts)

#### 字号阶梯
```css
--text-xs: 12px;
--text-sm: 14px;
--text-base: 16px;
--text-lg: 18px;
--text-xl: 20px;
--text-2xl: 24px;
--text-3xl: 30px;
--text-4xl: 36px;
--text-5xl: 48px;
```

#### 行高与字重
- 正文行高：1.6
- 标题行高：1.2
- 字重：Regular(400) / Medium(500) / Semibold(600) / Bold(700)

### 6.4 间距与布局

#### 基准单位
- 4px 基准

#### 间距阶梯
```css
--spacing-1: 4px;
--spacing-2: 8px;
--spacing-3: 12px;
--spacing-4: 16px;
--spacing-6: 24px;
--spacing-8: 32px;
--spacing-12: 48px;
--spacing-16: 64px;
```

#### 响应式断点
- Mobile: < 640px (6×6 棋盘)
- Tablet: 640px - 1024px (7×7 棋盘)
- Desktop: > 1024px (8×8 棋盘)

### 6.5 组件规范

#### 圆角
```css
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;
--radius-2xl: 24px;
--radius-full: 9999px;
```

#### 阴影层级
```css
--shadow-sm: 0 2px 4px rgba(0, 240, 255, 0.1);
--shadow-md: 0 4px 8px rgba(0, 240, 255, 0.15);
--shadow-lg: 0 8px 16px rgba(0, 240, 255, 0.2);
--shadow-glow: 0 0 20px rgba(0, 240, 255, 0.5);
--shadow-neon: 0 0 10px currentColor, 0 0 20px currentColor, 0 0 40px currentColor;
```

#### 磨砂玻璃效果
```css
.glass {
    background: rgba(15, 17, 24, 0.7);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(0, 240, 255, 0.2);
}
```

### 6.6 动效规范

#### 过渡时长
```css
--duration-fast: 150ms;
--duration-normal: 250ms;
--duration-slow: 400ms;
--duration-slower: 600ms;
```

#### 缓动函数
```css
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-elastic: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

#### 三层动效架构

**页面级动效**
- 加载页：霓虹进度条脉冲 + 粒子流动
- 页面切换：淡入淡出 + 缩放
- 首屏：标题文字逐字闪烁入场

**区块级动效**
- 棋盘入场：方块从上方依次落下 (stagger 50ms)
- 关卡选择：卡片交错入场
- 弹窗：从中心放大 + 模糊背景

**元素级动效**
- 方块交换：位移 + 轻微弹跳
- 消除特效：破碎 + 粒子爆炸 + 发光闪烁
- 按钮 Hover：发光增强 + 微缩放
- 特效方块：持续脉冲发光

#### 特殊游戏动效
- **直线特效**：电流扫描光效
- **爆炸特效**：霓虹光环扩散 + 碎片
- **魔力核心**：全屏闪光 + 同色方块连线后消除
- **连锁消除**：节奏感震动 + 分数飞升

### 6.7 平台适配说明

#### Web 平台 (本项目目标)
- 主要交互：鼠标点击
- 支持触屏设备
- 响应式棋盘大小

#### 适配策略
- Mobile (< 640px)：6×6 棋盘，底部道具栏
- Tablet (640-1024px)：7×7 棋盘
- Desktop (> 1024px)：8×8 棋盘，侧边道具栏

### 6.8 图片与媒体资源清单

由于本项目使用 Canvas 绘制所有游戏元素，主要使用程序化图形：

| 资源类型 | 数量 | 描述 |
|---------|------|------|
| 背景网格 | 1 | Canvas 程序化绘制霓虹网格 |
| 方块图形 | 6 | Canvas 绘制几何图形 + 渐变 |
| 粒子效果 | 多种 | Canvas 粒子系统 |
| 道具图标 | 3 | SVG 图标 (内联) |
| UI 图标 | 5+ | SVG 图标 (暂停/音效/返回等) |
