const CHAT_TTL_MS = 5 * 60 * 1000; // 채팅 유지 시간: 5분
const ORNAMENT_TTL_MS = 60 * 60 * 1000; // 방문자 오너먼트 유지 시간: 60분
const LANTERN_ASCENT_MS = 10 * 1000; // 풍등 상승 시간: 10초
const LANTERN_HOVER_MS = 10 * 1000; // 하늘 일정 높이 체공 시간: 10초
const LANTERN_FADE_MS = 2500; // 서서히 사라지는 시간: 2.5초
const LANTERN_TTL_MS = LANTERN_ASCENT_MS + LANTERN_HOVER_MS + LANTERN_FADE_MS;

const PRESENCE_TTL_MS = 20 * 1000; // 동시 접속자 위치 유지 시간: 20초
const SANTA_CYCLE_MS = 90 * 1000; // 산타 비행 주기: 90초 (전 유저 공통 타임라인)
const SANTA_FLIGHT_DURATION_MS = 18 * 1000; // 산타 비행 연출 길이: 18초
const MAX_CHATS = 45;
const MAX_LANTERNS = 40;

function getWorldStore() {
  if (!globalThis.__MIDNIGHT_CHRISTMAS_STORE__) {
    globalThis.__MIDNIGHT_CHRISTMAS_STORE__ = {
      chats: [],
      ornaments: [],
      lanterns: [],
      players: new Map(),
      lastSantaCycleId: -1,
      santaEvent: null,
    };
  }
  if (!globalThis.__MIDNIGHT_CHRISTMAS_STORE__.lanterns) {
    globalThis.__MIDNIGHT_CHRISTMAS_STORE__.lanterns = [];
  }
  return globalThis.__MIDNIGHT_CHRISTMAS_STORE__;
}

function pruneExpired(store, now) {
  store.chats = store.chats.filter((c) => c.expiresAt > now);
  if (store.chats.length > MAX_CHATS) {
    store.chats = store.chats.slice(store.chats.length - MAX_CHATS);
  }

  store.ornaments = store.ornaments.filter((o) => o.expiresAt > now);

  store.lanterns = store.lanterns.filter((l) => l.expiresAt > now);
  if (store.lanterns.length > MAX_LANTERNS) {
    store.lanterns = store.lanterns.slice(store.lanterns.length - MAX_LANTERNS);
  }

  for (const [playerId, player] of store.players.entries()) {
    if (now - player.updatedAt > PRESENCE_TTL_MS) {
      store.players.delete(playerId);
    }
  }
}

function evaluateSantaEvent(store, now) {
  const cycleId = Math.floor(now / SANTA_CYCLE_MS);
  const cycleStart = cycleId * SANTA_CYCLE_MS;
  const elapsedInCycle = now - cycleStart;

  if (cycleId !== store.lastSantaCycleId) {
    store.lastSantaCycleId = cycleId;
    const activePlayers = Array.from(store.players.values());

    if (activePlayers.length > 0) {
      const winner = activePlayers[Math.floor(Math.random() * activePlayers.length)];
      store.santaEvent = {
        cycleId,
        startedAt: cycleStart,
        endsAt: cycleStart + SANTA_FLIGHT_DURATION_MS,
        winnerId: winner.id,
        winnerNickname: winner.nickname,
        blessingTitle: '산타의 축복을 받은자',
      };
    } else {
      store.santaEvent = {
        cycleId,
        startedAt: cycleStart,
        endsAt: cycleStart + SANTA_FLIGHT_DURATION_MS,
        winnerId: null,
        winnerNickname: null,
        blessingTitle: '산타의 축복을 받은자',
      };
    }
  }

  if (
    store.santaEvent &&
    !store.santaEvent.winnerId &&
    elapsedInCycle < SANTA_FLIGHT_DURATION_MS
  ) {
    const activePlayers = Array.from(store.players.values());
    if (activePlayers.length > 0) {
      const winner = activePlayers[0];
      store.santaEvent.winnerId = winner.id;
      store.santaEvent.winnerNickname = winner.nickname;
    }
  }

  return store.santaEvent;
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const now = Date.now();
  const store = getWorldStore();

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  body = body || {};

  if (req.method === 'POST') {
    const { action } = body;

    if (action === 'heartbeat' && body.player?.id) {
      const p = body.player;
      const prev = store.players.get(p.id);
      store.players.set(p.id, {
        id: String(p.id).slice(0, 48),
        nickname: String(p.nickname || '자정의 산책자').slice(0, 20),
        title: String(p.title || '겨울밤 산책자').slice(0, 24),
        x: Number(p.x) || 0,
        y: Number(p.y) || 0,
        z: Number(p.z) || 11.5,
        yaw: Number(p.yaw) || 0,
        isSprinting: Boolean(p.isSprinting),
        bubbleText: p.bubbleText ? String(p.bubbleText).slice(0, 80) : '',
        bubbleExpiresAt: Number(p.bubbleExpiresAt) || 0,
        updatedAt: now,
        joinedAt: prev?.joinedAt || now,
      });
    } else if (action === 'chat' && body.text) {
      const cleanText = String(body.text).trim().slice(0, 120);
      if (cleanText) {
        const senderId = String(body.senderId || 'anon').slice(0, 48);
        const sender = String(body.sender || '자정의 산책자').slice(0, 20);
        const title = String(body.title || '겨울밤 산책자').slice(0, 24);

        store.chats.push({
          id: `chat-${now}-${Math.random().toString(36).slice(2, 7)}`,
          senderId,
          sender,
          title,
          text: cleanText,
          createdAt: now,
          expiresAt: now + CHAT_TTL_MS,
        });

        const existingPlayer = store.players.get(senderId);
        if (existingPlayer) {
          existingPlayer.bubbleText = cleanText;
          existingPlayer.bubbleExpiresAt = now + 7000;
          existingPlayer.updatedAt = now;
        }
      }
    } else if (action === 'ornament' && body.ornament) {
      const o = body.ornament;
      const content = String(o.content || '').trim().slice(0, 220);
      if (content) {
        store.ornaments.unshift({
          id: `orn-${now}-${Math.random().toString(36).slice(2, 7)}`,
          nickname: String(o.nickname || '익명의 산책자').slice(0, 20),
          title: String(o.title || '').slice(0, 24),
          type: String(o.type || 'crimson'),
          mood: String(o.mood || '#혼자보는눈'),
          content,
          createdAt: now,
          expiresAt: now + ORNAMENT_TTL_MS,
          warmth: 1,
        });
      }
    } else if (action === 'warmth' && body.ornamentId) {
      const target = store.ornaments.find((item) => item.id === body.ornamentId);
      if (target) {
        target.warmth += 1;
      }
    } else if (action === 'lantern' && body.lantern) {
      const l = body.lantern;
      const text = String(l.text || '').trim().slice(0, 36);
      const sender = String(l.sender || '자정의 산책자').slice(0, 20);
      const startX = Number.isFinite(Number(l.x)) ? Number(l.x) : 14.5;
      const startY = Number.isFinite(Number(l.y)) ? Number(l.y) : 1.35;
      const startZ = Number.isFinite(Number(l.z)) ? Number(l.z) : -13.5;
      const targetY = 15.5 + Math.random() * 4.5;

      store.lanterns.push({
        id: `lantern-${now}-${Math.random().toString(36).slice(2, 7)}`,
        sender,
        text,
        x: startX,
        y: startY,
        z: startZ,
        targetY,
        createdAt: now,
        ascentMs: LANTERN_ASCENT_MS,
        hoverMs: LANTERN_HOVER_MS,
        fadeMs: LANTERN_FADE_MS,
        expiresAt: now + LANTERN_TTL_MS,
      });
    }
  }

  pruneExpired(store, now);
  const santaEvent = evaluateSantaEvent(store, now);

  return res.status(200).json({
    serverNow: now,
    chatTtlMs: CHAT_TTL_MS,
    chats: store.chats,
    ornaments: store.ornaments,
    lanterns: store.lanterns,
    players: Array.from(store.players.values()),
    santaEvent,
  });
}