// -*- coding: utf-8 -*-
/**
 * 赛博消消乐 - 音频管理系统
 * 使用 Web Audio API 生成合成音效
 */

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.isMuted = false;
        this.bgmEnabled = true;
        this.sfxEnabled = true;
        this.bgmGain = null;
        this.sfxGain = null;
        this.bgmOscillators = [];
        this.isPlaying = false;
    }
    
    // 初始化音频上下文
    init() {
        if (this.audioContext) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 主音量控制
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.5;
            
            // BGM 音量控制
            this.bgmGain = this.audioContext.createGain();
            this.bgmGain.connect(this.masterGain);
            this.bgmGain.gain.value = 0.3;
            
            // SFX 音量控制
            this.sfxGain = this.audioContext.createGain();
            this.sfxGain.connect(this.masterGain);
            this.sfxGain.gain.value = 0.6;
            
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }
    
    // 恢复音频上下文（需要用户交互后调用）
    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    // 创建赛博风格合成器音色
    createCyberSynth(frequency, duration, type = 'sawtooth') {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        // 滤波器设置 - 赛博感
        filter.type = 'lowpass';
        filter.frequency.value = 2000;
        filter.Q.value = 5;
        
        osc.type = type;
        osc.frequency.value = frequency;
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        
        const now = this.audioContext.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc.start(now);
        osc.stop(now + duration);
    }
    
    // 播放方块交换音效
    playSwap() {
        this.createCyberSynth(440, 0.1, 'square');
        setTimeout(() => this.createCyberSynth(550, 0.1, 'square'), 50);
    }
    
    // 播放消除音效
    playMatch(combo = 1) {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        const baseFreq = 330 + (combo * 50);
        
        // 消除音效 - 上升音阶
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.createCyberSynth(baseFreq + (i * 100), 0.15, 'sawtooth');
            }, i * 50);
        }
    }
    
    // 播放连击音效
    playCombo(comboLevel) {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        const frequencies = [262, 330, 392, 523, 659, 784];
        const freq = frequencies[Math.min(comboLevel - 1, frequencies.length - 1)];
        
        // 琶音效果
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                this.createCyberSynth(freq * (1 + i * 0.25), 0.2, 'square');
            }, i * 60);
        }
    }
    
    // 播放特效方块音效
    playSpecial(type) {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        switch (type) {
            case SpecialType.LINE_H:
            case SpecialType.LINE_V:
                // 电流扫描音效
                for (let i = 0; i < 8; i++) {
                    setTimeout(() => {
                        this.createCyberSynth(200 + i * 100, 0.1, 'sawtooth');
                    }, i * 30);
                }
                break;
                
            case SpecialType.EXPLOSION:
                // 爆炸音效
                this.playExplosion();
                break;
                
            case SpecialType.MAGIC_CORE:
                // 魔力核心音效 - 全屏闪光
                this.playMagicCore();
                break;
        }
    }
    
    // 爆炸音效
    playExplosion() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        // 噪音爆炸
        const bufferSize = this.audioContext.sampleRate * 0.3;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize / 3));
        }
        
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        const gain = this.audioContext.createGain();
        gain.gain.value = 0.4;
        
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        
        source.start();
    }
    
    // 魔力核心音效
    playMagicCore() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        // 上升音阶 + 和弦
        const chord = [262, 330, 392, 523];
        
        chord.forEach((freq, i) => {
            setTimeout(() => {
                this.createCyberSynth(freq, 0.5, 'sine');
                this.createCyberSynth(freq * 2, 0.3, 'triangle');
            }, i * 100);
        });
    }
    
    // 播放道具使用音效
    playItemUse() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        this.createCyberSynth(800, 0.1, 'square');
        setTimeout(() => this.createCyberSynth(1000, 0.15, 'square'), 80);
        setTimeout(() => this.createCyberSynth(1200, 0.2, 'sine'), 160);
    }
    
    // 播放关卡胜利音效
    playWin() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        const melody = [523, 659, 784, 1047];
        melody.forEach((freq, i) => {
            setTimeout(() => {
                this.createCyberSynth(freq, 0.3, 'sine');
                this.createCyberSynth(freq / 2, 0.3, 'triangle');
            }, i * 150);
        });
    }
    
    // 播放关卡失败音效
    playFail() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        const melody = [392, 349, 330, 262];
        melody.forEach((freq, i) => {
            setTimeout(() => {
                this.createCyberSynth(freq, 0.25, 'sawtooth');
            }, i * 200);
        });
    }
    
    // 播放按钮点击音效
    playClick() {
        this.createCyberSynth(600, 0.05, 'square');
    }
    
    // 播放错误音效（无效交换）
    playError() {
        if (!this.audioContext || !this.sfxEnabled) return;
        
        this.createCyberSynth(200, 0.1, 'sawtooth');
        setTimeout(() => this.createCyberSynth(150, 0.15, 'sawtooth'), 100);
    }
    
    // 开始背景音乐
    startBGM() {
        if (!this.audioContext || !this.bgmEnabled || this.isPlaying) return;
        
        this.isPlaying = true;
        this.playBGMLoop();
    }
    
    // BGM 循环
    playBGMLoop() {
        if (!this.isPlaying || !this.bgmEnabled) return;
        
        // 简单的赛博风格背景音
        const bassLine = [65, 73, 82, 73]; // 低音 bass
        const arpeggio = [262, 330, 392, 523, 392, 330]; // 琶音
        
        let step = 0;
        
        const playStep = () => {
            if (!this.isPlaying || !this.bgmEnabled) return;
            
            // 低音
            this.playBGMNote(bassLine[step % bassLine.length], 0.4, 'sawtooth', 0.15);
            
            // 琶音
            this.playBGMNote(arpeggio[step % arpeggio.length], 0.2, 'triangle', 0.08);
            
            step++;
            
            setTimeout(playStep, 250);
        };
        
        playStep();
    }
    
    // 播放 BGM 音符
    playBGMNote(frequency, duration, type, volume) {
        if (!this.audioContext || !this.bgmEnabled) return;
        
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        const filter = this.audioContext.createBiquadFilter();
        
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        
        osc.type = type;
        osc.frequency.value = frequency;
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bgmGain);
        
        const now = this.audioContext.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        osc.start(now);
        osc.stop(now + duration);
    }
    
    // 停止背景音乐
    stopBGM() {
        this.isPlaying = false;
    }
    
    // 切换 BGM
    toggleBGM() {
        this.bgmEnabled = !this.bgmEnabled;
        if (this.bgmEnabled) {
            this.startBGM();
        } else {
            this.stopBGM();
        }
        return this.bgmEnabled;
    }
    
    // 切换音效
    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
        return this.sfxEnabled;
    }
    
    // 切换全部静音
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : 0.5;
        }
        return this.isMuted;
    }
}

// 创建全局音频管理器实例
const audioManager = new AudioManager();
