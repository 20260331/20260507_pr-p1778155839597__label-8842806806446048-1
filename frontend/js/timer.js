// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 限时挑战计时器模块
 *
 * 通过事件总线 (eventBus) 与游戏引擎、UI 完全解耦。
 * 本模块仅负责倒计时的启动 / 暂停 / 恢复 / 停止，
 * 并在每秒或倒计时结束时发布相应事件，
 * 不直接操作 DOM 或调用 GameEngine 方法。
 *
 * 发布事件：
 *   TimerEvents.TICK        — 每秒触发，payload = { remaining }
 *   TimerEvents.WARNING     — 剩余 ≤10 秒时触发，payload = { remaining }
 *   TimerEvents.TIME_UP     — 倒计时归零触发，payload = { finalScore }
 *   TimerEvents.PAUSED      — 计时暂停，payload = { remaining }
 *   TimerEvents.RESUMED     — 计时恢复，payload = { remaining }
 */

class ChallengeTimer {
    constructor() {
        /** @type {number} 倒计时总时长（秒） */
        this.duration = 60;

        /** @type {number} 剩余秒数 */
        this.remaining = 0;

        /** @type {number|null} setInterval 返回的定时器 ID */
        this.intervalId = null;

        /** @type {boolean} 是否正在计时 */
        this.isRunning = false;

        /** @type {boolean} 是否处于暂停状态 */
        this.isPaused = false;

        /** @type {number} 上一次 tick 的时间戳，用于防止后台休眠导致的漂移 */
        this._lastTickTime = 0;
    }

    /**
     * 启动限时挑战倒计时
     *
     * 将剩余时间设为 duration，随后每秒递减并发布 TICK 事件；
     * 当剩余 ≤10 秒时额外发布 WARNING 事件；
     * 当剩余为 0 时发布 TIME_UP 事件并自动停止。
     *
     * @param {number} [duration=60] - 限时挑战的总时长（秒），默认 60 秒
     * @returns {void}
     */
    start(duration = 60) {
        this.stop();
        this.duration = duration;
        this.remaining = duration;
        this.isRunning = true;
        this.isPaused = false;
        this._lastTickTime = Date.now();

        eventBus.emit(TimerEvents.TICK, { remaining: this.remaining });

        this.intervalId = setInterval(() => {
            if (this.isPaused) return;

            const now = Date.now();
            const elapsed = Math.round((now - this._lastTickTime) / 1000);
            this._lastTickTime = now;

            if (elapsed <= 0) return;

            this.remaining = Math.max(0, this.remaining - elapsed);

            eventBus.emit(TimerEvents.TICK, { remaining: this.remaining });

            if (this.remaining <= 10 && this.remaining > 0) {
                eventBus.emit(TimerEvents.WARNING, { remaining: this.remaining });
            }

            if (this.remaining <= 0) {
                this.stop();
                eventBus.emit(TimerEvents.TIME_UP, {
                    finalScore: typeof gameEngine !== 'undefined' ? gameEngine.score : 0
                });
            }
        }, 1000);
    }

    /**
     * 暂停倒计时
     *
     * 暂停后 TICK 不再递减，直到调用 resume() 恢复。
     * 同时发布 PAUSED 事件，携带当前剩余时间。
     *
     * @returns {void}
     */
    pause() {
        if (!this.isRunning || this.isPaused) return;
        this.isPaused = true;
        eventBus.emit(TimerEvents.PAUSED, { remaining: this.remaining });
    }

    /**
     * 恢复倒计时
     *
     * 从暂停状态恢复，重新记录 _lastTickTime 以避免时间漂移，
     * 并发布 RESUMED 事件。
     *
     * @returns {void}
     */
    resume() {
        if (!this.isRunning || !this.isPaused) return;
        this.isPaused = false;
        this._lastTickTime = Date.now();
        eventBus.emit(TimerEvents.RESUMED, { remaining: this.remaining });
    }

    /**
     * 停止倒计时并重置状态
     *
     * 清除 interval 定时器，将 isRunning / isPaused 置为 false，
     * 不发布任何事件（由调用方自行处理结束逻辑）。
     *
     * @returns {void}
     */
    stop() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        this.isPaused = false;
    }

    /**
     * 获取当前剩余秒数
     *
     * @returns {number} 剩余秒数
     */
    getRemaining() {
        return this.remaining;
    }

    /**
     * 获取格式化的剩余时间字符串 (mm:ss)
     *
     * @param {number} [seconds] - 可选的秒数，不传则使用当前 remaining
     * @returns {string} 格式化后的时间字符串，如 "01:00"、"00:15"
     */
    formatTime(seconds) {
        const s = seconds !== undefined ? seconds : this.remaining;
        const min = Math.floor(s / 60);
        const sec = s % 60;
        return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    }
}

/** @type {string} 限时挑战历史记录在 localStorage 中的键名 */
const CHALLENGE_STORAGE_KEY = 'cyberMatch3ChallengeRanking';

/**
 * 限时挑战得分排名管理器
 *
 * 负责将每局限时挑战的得分写入 localStorage，
 * 并提供读取 / 排序 / 清空排名的方法。
 * 与 ChallengeTimer 解耦，由 UI 层在 TIME_UP 事件中调用 record() 保存分数。
 */
class ChallengeRanking {
    constructor() {
        /** @type {number} 排名列表最大保存条数 */
        this.maxRecords = 10;
    }

    /**
     * 将一局得分写入排名记录
     *
     * 每条记录包含 score（分数）、date（日期字符串）、
     * combo（最大连击，从 gameEngine.combo 读取）。
     * 写入后自动按分数降序排列，仅保留前 maxRecords 条。
     *
     * @param {number} score - 本局最终得分
     * @returns {{ rank: number, score: number, isNewBest: boolean }} 当前排名、分数、是否刷新最佳纪录
     */
    record(score) {
        const list = this._load();
        const prevBest = list.length > 0 ? list[0].score : 0;

        list.push({
            score,
            date: new Date().toLocaleString('zh-CN'),
            combo: typeof gameEngine !== 'undefined' ? gameEngine.combo : 0
        });

        list.sort((a, b) => b.score - a.score);
        const trimmed = list.slice(0, this.maxRecords);
        this._save(trimmed);

        const rank = trimmed.findIndex(r => r.score === score && r.date === list.find(l => l.score === score)?.date) + 1;
        return { rank: Math.max(rank, 1), score, isNewBest: score > prevBest };
    }

    /**
     * 获取排名列表
     *
     * @returns {Array<{ score: number, date: string, combo: number }>} 按分数降序排列的排名数组
     */
    getRanking() {
        return this._load();
    }

    /**
     * 清空所有排名记录
     *
     * @returns {void}
     */
    clear() {
        localStorage.removeItem(CHALLENGE_STORAGE_KEY);
    }

    /**
     * 从 localStorage 加载排名列表
     * @private
     * @returns {Array<{ score: number, date: string, combo: number }>}
     */
    _load() {
        try {
            const raw = localStorage.getItem(CHALLENGE_STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            console.warn('ChallengeRanking._load: Failed to parse ranking data', e);
            return [];
        }
    }

    /**
     * 将排名列表写入 localStorage
     * @private
     * @param {Array<{ score: number, date: string, combo: number }>} data
     * @returns {void}
     */
    _save(data) {
        localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(data));
    }
}

/** 计时器事件名称常量，供 eventBus 使用 */
const TimerEvents = {
    /** 每秒触发 — payload: { remaining: number } */
    TICK: 'timer:tick',
    /** 剩余 ≤10 秒时触发 — payload: { remaining: number } */
    WARNING: 'timer:warning',
    /** 倒计时归零触发 — payload: { finalScore: number } */
    TIME_UP: 'timer:timeup',
    /** 计时暂停 — payload: { remaining: number } */
    PAUSED: 'timer:paused',
    /** 计时恢复 — payload: { remaining: number } */
    RESUMED: 'timer:resumed'
};

/** 全局计时器实例 */
const challengeTimer = new ChallengeTimer();

/** 全局排名管理器实例 */
const challengeRanking = new ChallengeRanking();
