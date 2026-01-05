export class AudioService {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private sfxGain: GainNode | null = null;
    private musicGain: GainNode | null = null;
    
    private isMuted: boolean = false;
    private isPlayingTheme: boolean = false;
    
    // Sequencer
    private nextNoteTime: number = 0;
    private currentNote: number = 0;
    private timerID: number | null = null;

    // Simple platformer theme (freqs)
    private melody = [
        330, 330, 0, 330, 0, 262, 330, 0, 392, 0, 0, 0, 196, 0, 0, 0,
        262, 0, 0, 196, 0, 0, 175, 0, 220, 0, 247, 0, 233, 220, 0,
        0, 196, 330, 392, 440, 0, 349, 392, 0, 330, 0, 262, 294, 247, 0
    ];

    constructor() {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            this.ctx = new AudioContext();
            
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.ctx.destination);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.value = 0.8;
            this.sfxGain.connect(this.masterGain);

            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.value = 0.4;
            this.musicGain.connect(this.masterGain);
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    public async resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    public toggleMute(): boolean {
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.3, this.ctx.currentTime);
        }
        return this.isMuted;
    }

    // --- SFX ---

    public playJump() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(300, t + 0.1);
        
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.15);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start(t);
        osc.stop(t + 0.15);
    }

    public playCoin() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(988, t); // B5
        osc.frequency.setValueAtTime(1319, t + 0.08); // E6
        
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.setValueAtTime(0.1, t + 0.3);
        gain.gain.linearRampToValueAtTime(0, t + 0.4);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start(t);
        osc.stop(t + 0.4);
    }

    public playStomp() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.1);
        
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.1);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start(t);
        osc.stop(t + 0.1);
    }

    public playBump() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(100, t + 0.05);
        
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.05);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start(t);
        osc.stop(t + 0.05);
    }
    
    public playBreak() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        // Approximation of noise/crunch
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(50, t);
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.1);
    }

    public playDie() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.linearRampToValueAtTime(100, t + 1.5);
        
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.linearRampToValueAtTime(0, t + 1.5);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        
        osc.start(t);
        osc.stop(t + 1.5);
    }

    public playWin() {
        if (!this.ctx || !this.sfxGain || this.isMuted) return;
        const t = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major Arp
        
        notes.forEach((freq, i) => {
            const osc = this.ctx!.createOscillator();
            const gain = this.ctx!.createGain();
            const start = t + (i * 0.1);
            
            osc.type = 'square';
            osc.frequency.value = freq;
            
            gain.gain.setValueAtTime(0.1, start);
            gain.gain.linearRampToValueAtTime(0, start + 0.4);
            
            osc.connect(gain);
            gain.connect(this.sfxGain!);
            
            osc.start(start);
            osc.stop(start + 0.4);
        });
    }

    // --- Music ---

    public startTheme() {
        if(this.isPlayingTheme || !this.ctx) return;
        this.isPlayingTheme = true;
        this.nextNoteTime = this.ctx.currentTime + 0.1;
        this.scheduler();
    }

    public stopTheme() {
        this.isPlayingTheme = false;
        if (this.timerID !== null) {
            window.clearTimeout(this.timerID);
            this.timerID = null;
        }
    }

    private scheduler() {
        if (!this.isPlayingTheme || !this.ctx || !this.musicGain) return;

        // Schedule notes up to 100ms ahead
        while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
            this.scheduleNote(this.currentNote, this.nextNoteTime);
            this.nextNoteTime += 0.15; // Speed of 16th notes roughly
            this.currentNote++;
            if (this.currentNote >= this.melody.length) {
                this.currentNote = 0;
            }
        }
        
        this.timerID = window.setTimeout(() => this.scheduler(), 25);
    }

    private scheduleNote(index: number, time: number) {
        if (this.isMuted) return;
        const freq = this.melody[index];
        if (freq > 0) {
            const osc = this.ctx!.createOscillator();
            const gain = this.ctx!.createGain();
            
            osc.type = 'square';
            osc.frequency.value = freq;
            
            // Short staccato notes
            gain.gain.setValueAtTime(0.05, time);
            gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);
            
            osc.connect(gain);
            gain.connect(this.musicGain!);
            
            osc.start(time);
            osc.stop(time + 0.12);
        }
    }
}
