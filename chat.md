# 新增60秒限时挑战模式

> **Workspace:** d:\code\trae\gsb\20260507_pr\label-00838-main-代码生成-1\TestM_2

---

## User
在游戏中新增60秒限时挑战模式，倒计时结束显示得分排名，要复用现有的Canvas渲染，计时器模块通过事件总线解耦，新增函数需要添加详细的注释。

## Assistant
我现在已经对代码库有了全面的了解。让我来规划实现方案。

现在，我来将限时挑战相关的导出添加到 `constants.js` 文件中：

现在我来修改 `game.js` 以添加限时挑战模式。我需要将 `gameMode` 属性添加到构造函数中，添加 `startTimedChallenge()` 方法，并修改 `pauseGame()`/`resumeGame()` 以与 `timer` 协调工作：

现在我需要将 `startTimedChallenge()` 方法添加到 `GameEngine` 中。我会在 `restartLevel()` 方法之后添加它：

现在修改 `pauseGame()` 和 `resumeGame()`，使其与计时器协调工作：

现在我需要修改 `checkGameState()`，这样在限时模式下，我们就不会检查步数；并修改 `levelFailed()` 来处理限时模式。还需要修改 `levelComplete()` 来处理限时模式：

现在修改 `trySwap()` ——在限时模式下，我们不应该减少 `movesLeft`（它已经是 `Infinity`，但 `movesLeft--` 仍然是安全的，因为 `Infinity - 1 === Infinity`）。实际上，`Infinity - 1` 在 JS 中确实是 `Infinity`，所以没问题。但为了明确起见，我还是添加一个条件判断：

另外还需要修复特殊组合移动减少的逻辑：

现在我需要在 `game.js` 文件的末尾添加计时器事件订阅。我来在游戏引擎实例化之后添加它：

现在我需要修改 `ui.js` 来处理限时挑战的UI。我需要：
1. 添加倒计时显示元素引用
2. 在 `subscribeEvents()` 中订阅计时器事件
3. 添加挑战按钮绑定
4. 修改 `updateGameUI` 来处理挑战模式
5. 添加显示/隐藏排名模态框的方法

现在更新 `subscribeEvents()` 以监听计时器事件和挑战事件：

现在将挑战按钮绑定添加到 `bindEvents()` 中：

现在，修改 `updateGameUI()` 来处理挑战模式（显示计时器而不是移动步数）：

现在在 `UIManager` 类的末尾添加新方法。我需要在类的闭合大括号之前添加 `updateTimerDisplay`、`startTimedChallenge` 和 `showRankingModal` 方法：

现在我需要修改 `showGameScreen()`，以便在游戏不是挑战模式时重置计时器显示：

现在更新 `index.html` - 添加挑战按钮、计时器显示、排名模态框和 `timer.js` 脚本引用：

现在在游戏头部添加计时器显示：

现在在确认模态框之后添加排名模态框：

现在在 `event-bus.js` 之后添加 `timer.js` 脚本引用：

现在我需要在 `ui.js` 的 `bindEvents()` 中添加排名模态框按钮的绑定：

还需要处理当用户处于计时模式时，退出游戏（返回主菜单）的情况——我们需要停止计时器。让我检查一下 `confirmExit`：

同时修改暂停模态框的“退出”按钮 (btn-quit)，以便在挑战模式下停止计时器：

还需要更新结果弹窗的重试按钮，以便在计时模式下重置模式：

现在我需要修复 `updateGameUI` 中移动显示的隐藏/显示逻辑。我注意到我使用了 `this.elements.movesValue.parentElement`，但正确的容器是 `.stat-box`。让我重新阅读一下 HTML 结构以确认。查看 HTML，`moves-value` 被包裹在一个 `.stat-box` div 中。父元素方法应该可行。但我也需要处理 `timer-display-container` 的显示。让我重新阅读一下我添加的 HTML：

计时器显示容器是一个 `.stat-box`，其样式为 `display: none;`。在 `updateGameUI` 中，我需要切换此容器的显示，而不仅仅是计时器元素本身。让我修正这个问题：

还需要修复 `showGameScreen`，以正确隐藏计时器容器：

现在我还需要处理 `visibilitychange` 事件在 `main.js` 中，以应对挑战模式：

可见性变化处理程序已经调用了 `gameEngine.pauseGame()`，它现在内部处理计时器暂停。这是正确的。

现在我来验证所有文件是否一致。我来检查 `main.js` 中挑战模式的重启处理程序：

R 键重启调用了 `gameEngine.restartLevel()`，这在挑战模式下会重定向到 `startTimedChallenge()`，因此这是正确的。

现在，让我对所有修改过的文件进行一次最终诊断检查：

没有诊断问题。我再快速验证一下 `index.html` 和 `timer.js` 文件的最终状态：

一切看起来都很好。现在我还想检查一个潜在的边缘情况——在挑战模式下，`processMatches` 函数有一个 `levelFailed()` 调用，当没有更多可行操作时。在挑战模式中，我们应该洗牌而不是失败，因为计时器仍在运行：

所有 7 项任务已完成。让我做一个最终的总结性回顾，确保逻辑链条完整：

**架构概览：**

1. **`timer.js`**（新建）— 两个核心类，完全通过事件总线解耦：
   - `ChallengeTimer`：倒计时管理器，发布 `TICK`/`WARNING`/`TIME_UP`/`PAUSED`/`RESUMED` 事件
   - `ChallengeRanking`：排名管理器，负责分数记录与 localStorage 持久化

2. **`constants.js`** — 新增 `GameMode` 和 `TimedChallengeConfig` 常量

3. **`event-bus.js`** — 新增 `CHALLENGE_START`/`CHALLENGE_END`/`CHALLENGE_RANKING_UPDATE` 事件

4. **`game.js`** — 关键修改：
   - 新增 `gameMode` 属性，区分经典/限时模式
   - `startTimedChallenge()`：初始化 8×8 无障碍棋盘，不限步数，启动计时器
   - `challengeEnd()`：停止计时器，保存排名，发布 `CHALLENGE_END` 事件
   - 暂停/恢复时同步暂停/恢复计时器
   - 限时模式不扣减步数
   - 无可行移动时自动重排而非结束
   - 监听 `TIME_UP` 事件自动触发 `challengeEnd()`

5. **`ui.js`** — UI 层事件订阅与渲染：
   - 订阅 `TICK` → 更新倒计时显示
   - 订阅 `WARNING` → 红色闪烁警告
   - 订阅 `CHALLENGE_END` → 弹出排名弹窗
   - 限时模式隐藏步数、显示倒计时
   - `showRankingModal()`：渲染得分、排名、历史排行榜

6. **`index.html`** — 新增 DOM 元素：
   - 主菜单"限时挑战"按钮
   - 游戏顶栏倒计时显示
   - 排名弹窗（再来一局/返回主菜单）

7. **`style.css`** — 赛博风格样式：
   - 挑战按钮脉冲发光动画
   - 倒计时 ≤10 秒红色闪烁
   - 排名弹窗列表样式（当前记录高亮、第一名金色）

**事件解耦链路：**
```
ChallengeTimer.start() → emit(TICK/WARNING/TIME_UP)
    ↓ TICK/WARNING → uiManager.updateTimerDisplay() → DOM更新
    ↓ TIME_UP → gameEngine.challengeEnd() → emit(CHALLENGE_END)
        ↓ CHALLENGE_END → uiManager.showRankingModal() → DOM渲染排名
```

## User
限时挑战不会在缩放窗口时重新算棋盘尺寸了，修复这个问题，让限时挑战在窗口大小变化后也能把棋盘重新排好，再把顶部那块改成只看这局的时间和分数，不能混着关卡目标。

## Assistant
现在我需要重构顶部栏。在限时挑战模式下，应该隐藏中间的目标框（`target-box`），并且左侧应该只显示时间 + 分数。我来修改 `index.html`、`ui.js` 和 `style.css`。

首先，我来给目标框添加一个 `id`，这样我们就可以轻松地控制它的显示/隐藏：

现在将 `targetBox` 元素引用添加到 `ui.js` 中：

现在更新 `updateGameUI()`，以便在挑战模式下也隐藏 `target-box`：

还需要更新 `showGameScreen()`，以确保在进入普通关卡时，`target-box` 总是恢复可见：

第三项任务已在 `main.js` 的 `resize` 处理程序中完成，那里同步了 `effects-canvas` 的尺寸。让我来验证一下 `game.js` 中的 `startTimedChallenge` 是否也已经处理了 `effects-canvas` 的问题：

是的，`startTimedChallenge` 已经同步了 `effects-canvas` 的大小。resize 处理器现在也能同步它了。我还要检查一下 `startLevel`（经典模式），以确保 `resize` 处理器也能为经典模式更新 `effects-canvas`。

我注意到 `classic mode` 的调整大小也没有同步 `effects-canvas`。我也来修复这个问题：

两个问题都已修复，无诊断错误。总结如下：

---

**修复 1：窗口缩放时限时挑战棋盘重排**

`main.js:73-111` — `resize` 事件处理器原先只处理经典模式（通过 `getLevelData` 获取关卡数据），限时挑战 `currentLevel = -1`，`getLevelData(-1)` 返回 `undefined`，直接跳过了棋盘重排。

现在改为：
- 先判断 `gameEngine.gameMode`，限时挑战走 `TimedChallengeConfig.GRID_SIZE` 分支
- 两种模式都同步更新 `game-canvas` + `game-effects-canvas` 尺寸
- 同时扩大了状态判断范围（`PLAYING || PAUSED`），暂停时缩放也能正确响应

**修复 2：限时挑战顶栏只显示时间+分数，隐藏关卡目标**

改动涉及 3 处：
- `index.html:76` — 给 `target-box` 加了 `id="target-box"` 方便 JS 操作
- `ui.js:35` — 初始化时缓存 `targetBox` 元素引用
- `ui.js:381-412` — `updateGameUI()` 中，限时模式下隐藏步数（`movesBox`）和目标区域（`targetBox`），只显示分数 + 倒计时；经典模式恢复全部显示
- `ui.js:290-312` — `showGameScreen()` 重置顶栏时，确保步数和目标区域恢复可见

