export class MidnightSoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.mode = 'silent-night'; // 'silent-night' | 'winter-waltz' | 'wind-only'
    this.windSource = null;
    this.windLfo = null;
    this.timerId = null;
    this.noteIndex = 0;

    // 현실 Foley 사운드용 공용 노이즈 버퍼 캐시
    this.whiteNoiseBuffer = null;
    this.pinkNoiseBuffer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.createNoiseBuffers();
  }

  createNoiseBuffers() {
    if (!this.ctx || this.whiteNoiseBuffer) return;
    const length = this.ctx.sampleRate * 2;

    // 1. 화이트 노이즈 (종이, 눈 결정, 불꽃, 바람용)
    const wBuf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const wData = wBuf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.whiteNoiseBuffer = wBuf;

    // 2. 핑크 노이즈 (직물, 발걸음 저중역, 차분한 마찰음용)
    const pBuf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const pData = pBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuffer = pBuf;
  }

  async resumeIfNeeded() {
    if (!this.ctx) this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    return this.ctx.state === 'running';
  }

  // 필터링된 짧은 노이즈 버스트 재생 헬퍼 (Foley 핵심)
  playNoiseBurst({
    type = 'white',
    filterType = 'bandpass',
    freqStart = 2000,
    freqEnd = null,
    q = 1.8,
    duration = 0.12,
    attack = 0.008,
    volume = 0.08,
    delay = 0,
  }) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const buffer = type === 'pink' ? this.pinkNoiseBuffer : this.whiteNoiseBuffer;
    if (!buffer) return;

    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    // 매번 다른 지점에서 노이즈를 재생해 반복 기계음 느낌 제거
    const maxOffset = Math.max(0.1, buffer.duration - duration - 0.1);
    const offset = Math.random() * maxOffset;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    src.start(now, offset, duration + 0.02);
  }

  // 비정수배 금속/유리/타격 공명 헬퍼
  playPartialTone({
    freqStart,
    freqEnd = null,
    wave = 'sine',
    duration = 0.2,
    attack = 0.003,
    volume = 0.05,
    delay = 0,
  }) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  startWind() {
    if (!this.ctx || this.windSource) return;
    try {
      const bufferSize = this.ctx.sampleRate * 4;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let lastOut = 0.0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.5;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 290;
      filter.Q.value = 1.9;

      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 135;
      lfo.connect(filter.frequency);
      lfo.start();

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.036, this.ctx.currentTime + 2.0);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.windSource = noise;
      this.windLfo = lfo;
    } catch {
      // 오디오 제한 환경 무시
    }
  }

  stopWind() {
    if (this.windSource) {
      try {
        this.windSource.stop();
        this.windLfo?.stop();
      } catch {
        // 이미 정지된 노드 무시
      }
      this.windSource = null;
      this.windLfo = null;
    }
  }

  // 제5장 달빛 연못 별자리 하프 연주 및 배경 오르골 전용 선율음
  playMusicBoxNote(freq, duration = 2.4, volume = 0.048) {
    if (!this.ctx || !freq || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const oscMain = this.ctx.createOscillator();
      const oscOvertone = this.ctx.createOscillator();
      const gainMain = this.ctx.createGain();
      const gainOvertone = this.ctx.createGain();

      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(freq, now);

      oscOvertone.type = 'triangle';
      oscOvertone.frequency.setValueAtTime(freq * 2, now);

      gainMain.gain.setValueAtTime(0.0001, now);
      gainMain.gain.linearRampToValueAtTime(volume, now + 0.014);
      gainMain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      gainOvertone.gain.setValueAtTime(0.0001, now);
      gainOvertone.gain.linearRampToValueAtTime(volume * 0.12, now + 0.01);
      gainOvertone.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.3);

      oscMain.connect(gainMain);
      oscOvertone.connect(gainOvertone);
      gainMain.connect(this.ctx.destination);
      gainOvertone.connect(this.ctx.destination);

      oscMain.start(now);
      oscOvertone.start(now);
      oscMain.stop(now + duration + 0.05);
      oscOvertone.stop(now + duration + 0.05);
    } catch {
      // 재생 오류 무시
    }
  }

  /**
   * 현실 동작 기반 폴리(Foley) 효과음 재생기
   * - step: 눈길 밟는 '뽀드득' 이중 압착 마찰음
   * - page: 스토리 대화 / 책장 넘기는 '사락~' 종이 마찰음
   * - paper: 우체통 편지 꺼내는 '바스락' 종이 구김음
   * - clock: 시계탑 태엽 감는 '드르륵-찰칵' 기계식 라쳇음
   * - stamp: 편지 소인 찍는 '쿵, 탁!' 도장 타격음
   * - cloth: 눈사람 목도리/모자 입히는 '스윽' 직물 마찰음
   * - glass / ornament: 유리구슬이 닿는 '챙-' 짧은 비정수배 유리 공명
   * - lantern: 풍등 불꽃 점화 및 상승 바람 '화르륵' 소리
   * - cocoa: 따뜻한 코코아 잔에 찻숟가락 닿는 '달그락' 소리
   * - telescope: 황동 망원경 다이얼 돌리는 '스르륵' 금속 마찰음
   * - lamp-tick: 해질녘 가로등 스위치 '딸깍' 릴레이 접점음
   * - click / pop: UI 열기 / 말풍선 전송 '톡' 나무·물방울 타격음
   * - bell / star: 챕터 완료 / 트리 점등 시 멀리서 울리는 자정의 시계탑 종소리
   * - santa: 순록 썰매 은방울 '짤랑짤랑' 고주파 방울 클러스터
   */
  playChime(type = 'click') {
    this.resumeIfNeeded().then((ready) => {
      if (!ready) return;

      if (type === 'step') {
        // 현실 눈길 '뽀드득' (뒤꿈치 닿는 소리 + 앞꿈치 눌리는 고주파 결정 크런치)
        const pitchJitter = 0.92 + Math.random() * 0.16;
        this.playNoiseBurst({
          type: 'pink',
          filterType: 'bandpass',
          freqStart: 1450 * pitchJitter,
          freqEnd: 980 * pitchJitter,
          q: 2.6,
          duration: 0.075,
          attack: 0.006,
          volume: 0.11,
          delay: 0,
        });
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 3100 * pitchJitter,
          freqEnd: 2400 * pitchJitter,
          q: 3.4,
          duration: 0.065,
          attack: 0.005,
          volume: 0.045,
          delay: 0.055,
        });
      } else if (type === 'page') {
        // 스토리 대화 넘기기: 종이 책장을 손끝으로 '사락~' 넘기는 소리
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 1750,
          freqEnd: 4300,
          q: 2.1,
          duration: 0.14,
          attack: 0.018,
          volume: 0.075,
          delay: 0,
        });
      } else if (type === 'paper') {
        // 우체통 편지 꺼내기 / 봉투 펼치기: '바스락-사락'
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 2600,
          freqEnd: 3800,
          q: 1.9,
          duration: 0.08,
          attack: 0.008,
          volume: 0.075,
          delay: 0,
        });
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 3400,
          freqEnd: 2200,
          q: 2.2,
          duration: 0.11,
          attack: 0.012,
          volume: 0.065,
          delay: 0.07,
        });
      } else if (type === 'clock') {
        // 제1장 시계탑 태엽 감기: '드르륵-찰칵' 톱니 라쳇음
        [0, 0.032, 0.064, 0.096].forEach((d, idx) => {
          this.playNoiseBurst({
            type: 'white',
            filterType: 'highpass',
            freqStart: 2200 + idx * 140,
            q: 2.0,
            duration: 0.022,
            attack: 0.002,
            volume: 0.065,
            delay: d,
          });
        });
        // 마지막 걸림쇠 '찰칵'
        this.playPartialTone({
          freqStart: 1380,
          freqEnd: 620,
          wave: 'triangle',
          duration: 0.045,
          attack: 0.002,
          volume: 0.07,
          delay: 0.135,
        });
      } else if (type === 'stamp') {
        // 제2장 편지 소인 찍기: 도장이 종이 위에 '쿵, 탁!' 찍히는 소리
        this.playPartialTone({
          freqStart: 145,
          freqEnd: 46,
          wave: 'sine',
          duration: 0.095,
          attack: 0.003,
          volume: 0.16,
          delay: 0,
        });
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 2300,
          freqEnd: 1500,
          q: 2.4,
          duration: 0.038,
          attack: 0.002,
          volume: 0.095,
          delay: 0.005,
        });
      } else if (type === 'cloth') {
        // 제3장 눈사람 목도리·모자 입히기: 두꺼운 털실/천이 '스윽' 스치는 소리
        this.playNoiseBurst({
          type: 'pink',
          filterType: 'bandpass',
          freqStart: 680,
          freqEnd: 1150,
          q: 1.4,
          duration: 0.22,
          attack: 0.03,
          volume: 0.14,
          delay: 0,
        });
      } else if (type === 'glass' || type === 'ornament') {
        // 유리 오너먼트 달기/부딪힘: 얇은 유리구슬의 짧은 비정수배 '챙-' 공명
        const jitter = 0.96 + Math.random() * 0.08;
        this.playPartialTone({
          freqStart: 2410 * jitter,
          wave: 'sine',
          duration: 0.19,
          attack: 0.002,
          volume: 0.045,
          delay: 0,
        });
        this.playPartialTone({
          freqStart: 3890 * jitter,
          wave: 'sine',
          duration: 0.11,
          attack: 0.002,
          volume: 0.028,
          delay: 0,
        });
      } else if (type === 'lantern') {
        // 제8장 풍등 띄우기: 심지 불꽃이 '화르륵' 붙으며 따뜻한 공기가 차오르는 소리
        this.playNoiseBurst({
          type: 'pink',
          filterType: 'lowpass',
          freqStart: 360,
          freqEnd: 920,
          q: 1.2,
          duration: 0.58,
          attack: 0.08,
          volume: 0.18,
          delay: 0,
        });
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 2800,
          freqEnd: 1600,
          q: 3.0,
          duration: 0.14,
          attack: 0.01,
          volume: 0.04,
          delay: 0.04,
        });
      } else if (type === 'cocoa') {
        // 제7장 코코아 재료 넣기 & 도자기 잔 찻숟가락 '달그락'
        this.playNoiseBurst({
          type: 'pink',
          filterType: 'bandpass',
          freqStart: 950,
          freqEnd: 1450,
          q: 1.6,
          duration: 0.16,
          attack: 0.015,
          volume: 0.11,
          delay: 0,
        });
        this.playPartialTone({
          freqStart: 2150,
          wave: 'sine',
          duration: 0.09,
          attack: 0.002,
          volume: 0.032,
          delay: 0.08,
        });
      } else if (type === 'telescope') {
        // 제6장 황동 망원경 다이얼 돌리기: '스르륵-틱'
        this.playNoiseBurst({
          type: 'pink',
          filterType: 'bandpass',
          freqStart: 1300,
          freqEnd: 1850,
          q: 2.8,
          duration: 0.13,
          attack: 0.015,
          volume: 0.09,
          delay: 0,
        });
      } else if (type === 'lamp-tick') {
        // 해질녘 가로등 스위치 켜짐: 기계식 릴레이 접점 '딸깍'
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 1850,
          q: 2.5,
          duration: 0.022,
          attack: 0.001,
          volume: 0.075,
          delay: 0,
        });
        this.playNoiseBurst({
          type: 'white',
          filterType: 'bandpass',
          freqStart: 3250,
          q: 3.0,
          duration: 0.026,
          attack: 0.001,
          volume: 0.065,
          delay: 0.028,
        });
      } else if (type === 'pop' || type === 'click') {
        // 채팅 전송 / 메뉴 열기: 과하지 않고 담백한 '톡' 소리
        this.playPartialTone({
          freqStart: 310,
          freqEnd: 490,
          wave: 'sine',
          duration: 0.048,
          attack: 0.003,
          volume: 0.045,
          delay: 0,
        });
      } else if (type === 'bell' || type === 'star') {
        // 챕터 완료 / 트리 점등식: 멀리서 울리는 깊고 잔잔한 자정의 시계탑 종소리
        const partials = [
          { f: 293.66, d: 3.1, v: 0.065 }, // D4 기본음
          { f: 352.0, d: 2.5, v: 0.035 },  // 단3도 험(Hum)
          { f: 587.33, d: 2.1, v: 0.032 }, // 옥타브 배음
          { f: 880.0, d: 1.2, v: 0.016 },  // 5도 상배음
        ];
        partials.forEach((p) => {
          this.playPartialTone({
            freqStart: p.f,
            wave: 'sine',
            duration: p.d,
            attack: 0.012,
            volume: p.v,
            delay: 0,
          });
        });
      } else if (type === 'santa') {
        // 산타 썰매 지나갈 때: 실제 순록 은방울 '짤랑짤랑' 클러스터
        const jingleTimes = [0, 0.07, 0.13, 0.24, 0.31, 0.38];
        jingleTimes.forEach((t, idx) => {
          const base = 3150 + (idx % 3) * 480;
          this.playPartialTone({
            freqStart: base,
            wave: 'sine',
            duration: 0.14,
            attack: 0.002,
            volume: 0.026,
            delay: t,
          });
          this.playPartialTone({
            freqStart: base * 1.43,
            wave: 'sine',
            duration: 0.09,
            attack: 0.002,
            volume: 0.018,
            delay: t,
          });
        });
      }
    });
  }

  scheduleLoop() {
    clearTimeout(this.timerId);
    if (!this.isPlaying || !this.ctx) return;

    const silentNightSeq = [
      { f: [392.0, 196.0], d: 1100 },
      { f: [440.0], d: 450 },
      { f: [392.0], d: 900 },
      { f: [329.63, 130.81], d: 1900 },
      { f: [392.0, 196.0], d: 1100 },
      { f: [440.0], d: 450 },
      { f: [392.0], d: 900 },
      { f: [329.63, 164.81], d: 1950 },
      { f: [587.33, 196.0], d: 1350 },
      { f: [587.33], d: 750 },
      { f: [493.88, 185.0], d: 1900 },
      { f: [523.25, 130.81], d: 1350 },
      { f: [523.25], d: 750 },
      { f: [392.0, 164.81], d: 2100 },
      { f: [440.0, 174.61], d: 1300 },
      { f: [440.0], d: 700 },
      { f: [523.25], d: 1050 },
      { f: [493.88], d: 480 },
      { f: [440.0], d: 900 },
      { f: [392.0, 130.81], d: 1150 },
      { f: [440.0], d: 480 },
      { f: [392.0], d: 900 },
      { f: [329.63, 164.81], d: 2400 },
      { f: [], d: 1300 },
    ];

    const winterWaltzSeq = [
      { f: [220.0, 659.25], d: 720 },
      { f: [329.63], d: 680 },
      { f: [523.25], d: 720 },
      { f: [220.0, 493.88], d: 720 },
      { f: [329.63], d: 680 },
      { f: [440.0], d: 760 },
      { f: [174.61, 523.25], d: 720 },
      { f: [261.63], d: 680 },
      { f: [440.0], d: 720 },
      { f: [146.83, 587.33], d: 720 },
      { f: [293.66], d: 680 },
      { f: [493.88], d: 760 },
      { f: [164.81, 493.88], d: 750 },
      { f: [329.63], d: 700 },
      { f: [415.3], d: 850 },
      { f: [220.0, 440.0], d: 1850 },
      { f: [], d: 950 },
    ];

    if (this.mode === 'wind-only') {
      this.timerId = setTimeout(() => this.scheduleLoop(), 1500);
      return;
    }

    const seq = this.mode === 'silent-night' ? silentNightSeq : winterWaltzSeq;
    const step = seq[this.noteIndex % seq.length];

    if (this.ctx.state === 'running') {
      step.f.forEach((freq, i) => {
        this.playMusicBoxNote(freq, 2.7, i === 0 ? 0.044 : 0.025);
      });
      this.noteIndex = (this.noteIndex + 1) % seq.length;
    }

    this.timerId = setTimeout(() => this.scheduleLoop(), step.d);
  }

  async start(mode = this.mode) {
    this.init();
    if (!this.ctx) return false;
    this.mode = mode;
    this.isPlaying = true;
    const running = await this.resumeIfNeeded();
    this.startWind();
    this.scheduleLoop();
    return running;
  }

  setMode(newMode) {
    this.mode = newMode;
    this.noteIndex = 0;
    if (this.isPlaying) {
      this.scheduleLoop();
    }
  }

  stop() {
    this.isPlaying = false;
    clearTimeout(this.timerId);
    this.stopWind();
  }
}