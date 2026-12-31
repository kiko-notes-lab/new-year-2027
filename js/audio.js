// Studio 9-Track Real MP3 Audio Engine (zero external CDN, WeChat-safe gesture unlock)
export function createAudioEngine() {
  let ctx = null, master = null, soundOn = true, loaded = false;
  const bufs = {};
  let bgmNodes = [];

  const TRACKS = {
    bgm1: './audio/bgm_p1.mp3',
    bgm2: './audio/bgm_p2.mp3',
    riser: './audio/riser.mp3',
    impact: './audio/impact.mp3',
    whoosh: './audio/whoosh_hit.mp3',
    multi: './audio/fw_multi.mp3',
    boom: './audio/fw_boom.mp3',
    bursts: './audio/fw_bursts.mp3',
    whistle: './audio/fw_whistle.mp3'
  };

  // Exact musical beat cues aligned with the 25s cinematic timeline
  const CUES = [
    { t: 6.75, key: 'riser',  vol: 0.62, done: false },
    { t: 8.58, key: 'impact', vol: 0.80, done: false },
    { t: 14.38, key: 'whoosh', vol: 0.66, done: false },
    { t: 14.65, key: 'multi',  vol: 0.48, done: false },
    { t: 19.38, key: 'whoosh', vol: 0.66, done: false },
    { t: 19.70, key: 'multi',  vol: 0.44, done: false }
  ];

  async function unlockAndLoad() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) {
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10; comp.ratio.value = 4;
        master = ctx.createGain(); master.gain.value = 0.88;
        master.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') await ctx.resume();
      if (!loaded) {
        loaded = true;
        await Promise.all(Object.entries(TRACKS).map(async ([k, url]) => {
          try {
            const res = await fetch(url);
            if (!res.ok) return;
            bufs[k] = await ctx.decodeAudioData(await res.arrayBuffer());
          } catch (e) {}
        }));
      }
    } catch (e) {}
  }

  function stopBGM() {
    for (const n of bgmNodes) { try { n.stop(); } catch (e) {} }
    bgmNodes = [];
  }

  function startShowMusic(fromT = 0) {
    stopBGM();
    if (!soundOn || !ctx) return;
    const now = ctx.currentTime;
    if (bufs.bgm1 && fromT < 21.8) {
      const s1 = ctx.createBufferSource(); s1.buffer = bufs.bgm1;
      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(fromT < 0.3 ? 0.01 : 0.68, now);
      if (fromT < 0.3) g1.gain.linearRampToValueAtTime(0.68, now + 0.8);
      g1.gain.setValueAtTime(0.68, now + Math.max(0, 20.0 - fromT));
      g1.gain.linearRampToValueAtTime(0.001, now + Math.max(0.1, 22.0 - fromT));
      s1.connect(g1); g1.connect(master);
      s1.start(now, Math.max(0, fromT));
      bgmNodes.push(s1);
    }
    if (bufs.bgm2) {
      const s2 = ctx.createBufferSource(); s2.buffer = bufs.bgm2;
      s2.loop = true; // Gentle piano continues seamlessly into the 3D interactive phase!
      const g2 = ctx.createGain();
      const startAt = 20.0;
      if (fromT < startAt) {
        const d = startAt - fromT;
        g2.gain.setValueAtTime(0.001, now + d);
        g2.gain.linearRampToValueAtTime(0.64, now + d + 2.0);
        s2.connect(g2); g2.connect(master);
        s2.start(now + d, 0);
      } else {
        g2.gain.setValueAtTime(0.64, now);
        s2.connect(g2); g2.connect(master);
        s2.start(now, (fromT - startAt) % bufs.bgm2.duration);
      }
      bgmNodes.push(s2);
    }
  }

  function playSfx(key, vol = 0.48) {
    if (!soundOn || !ctx || !bufs[key]) return;
    try {
      const s = ctx.createBufferSource();
      s.buffer = bufs[key];
      s.playbackRate.value = 0.93 + Math.random() * 0.14;
      const g = ctx.createGain(); g.gain.value = vol;
      s.connect(g); g.connect(master);
      s.start(ctx.currentTime);
    } catch (e) {}
  }

  function resetCues(t = 0) {
    for (const c of CUES) c.done = c.t < t - 0.1;
  }

  function updateCues(t) {
    if (!soundOn || !ctx) return;
    for (const c of CUES) {
      if (!c.done && t >= c.t && t < c.t + 0.35) {
        c.done = true; playSfx(c.key, c.vol);
      }
    }
  }

  return {
    unlockAndLoad,
    startShowMusic,
    stopBGM,
    playSfx,
    resetCues,
    updateCues,
    isSoundOn: () => soundOn,
    setSoundOn(v) {
      soundOn = v;
      if (!v) stopBGM();
    }
  };
}
