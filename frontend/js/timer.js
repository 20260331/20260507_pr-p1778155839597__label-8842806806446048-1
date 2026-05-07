// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 计时器模块
 * 用于限时挑战模式的倒计时管理，通过事件总线与其他模块解耦
 */

class GameTimer {
    constructor() {
        this.totalTime = 0;
        this.remainingTime = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.intervalId = null;
        this.lastTickTime = 0;
    }

    /**
     * 初始化计时器
     * @param {number} seconds - 倒计时总秒数
     */
    init(seconds) {
        this.totalTime = seconds;
        this.remainingTime = seconds;
        this.isRunning = false;
        this.isPaused = false;
        this._clearInterval();
    }

    /**
     * 开始计时
     * @param {number} seconds - 可选的倒计时秒数，如果未提供则使用之前初始化的值
     */
    start(seconds) {
        if (seconds !== undefined) {
            this.init(seconds);
        }

        if (this.remainingTime <= 0) {
            return;
        }

        this.isRunning = true;
        this.isPaused = false;
        this.lastTickTime = Date.now();

        eventBus.emit(GameEvents.TIMER_START, {
            totalTime: this.totalTime,
            remainingTime: this.remainingTime
        });

        this._startInterval();
    }

    /**
     * 暂停计时
     */
    pause() {
        if (!this.isRunning || this.isPaused) {
            return;
        }

        this.isPaused = true;
        this._clearInterval();

        eventBus.emit(GameEvents.TIMER_PAUSE, {
            remainingTime: this.remainingTime
        });
    }

    /**
     * 继续计时
     */
    resume() {
        if (!this.isRunning || !this.isPaused) {
            return;
        }

        this.isPaused = false;
        this.lastTickTime = Date.now();
        this._startInterval();

        eventBus.emit(GameEvents.TIMER_RESUME, {
            remainingTime: this.remainingTime
        });
    }

    /**
     * 停止计时
     */
    stop() {
        this.isRunning = false;
        this.isPaused = false;
        this._clearInterval();

        eventBus.emit(GameEvents.TIMER_STOP, {
            remainingTime: this.remainingTime
        });
    }

    /**
     * 重置计时器
     */
    reset() {
        this.stop();
        this.remainingTime = this.totalTime;
    }

    /**
     * 获取剩余时间（秒）
     * @returns {number} 剩余秒数
     */
    getRemainingTime() {
        return this.remainingTime;
    }

    /**
     * 格式化时间显示
     * @param {number} seconds - 秒数
     * @returns {string} 格式化后的时间字符串，如 "01:30"
     */
    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * 启动定时器
     * @private
     */
    _startInterval() {
        this._clearInterval();
        this.intervalId = setInterval(() => {
            this._tick();
        }, 100);
    }

    /**
     * 清除定时器
     * @private
     */
    _clearInterval() {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    /**
     * 定时器回调，处理时间流逝
     * @private
     */
    _tick() {
        if (!this.isRunning || this.isPaused) {
            return;
        }

        const now = Date.now();
        const delta = (now - this.lastTickTime) / 1000;
        this.lastTickTime = now;

        this.remainingTime = Math.max(0, this.remainingTime - delta);

        eventBus.emit(GameEvents.TIMER_TICK, {
            remainingTime: this.remainingTime,
            totalTime: this.totalTime,
            formattedTime: GameTimer.formatTime(this.remainingTime),
            percent: this.remainingTime / this.totalTime
        });

        if (this.remainingTime <= 0) {
            this._onTimeUp();
        }
    }

    /**
     * 时间耗尽时的处理
     * @private
     */
    _onTimeUp() {
        this.stop();
        this.remainingTime = 0;

        eventBus.emit(GameEvents.TIMER_END, {
            totalTime: this.totalTime
        });
    }

    /**
     * 销毁计时器
     */
    destroy() {
        this.stop();
        this.totalTime = 0;
        this.remainingTime = 0;
    }
}

const gameTimer = new GameTimer();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { GameTimer, gameTimer };
}
