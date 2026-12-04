import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Moon,
  Sun,
  Sunset,
  Sparkles,
  Compass,
  BookOpen,
  Plus,
  Award,
  Code2,
  Gamepad2,
  Users,
  ChevronRight,
  Snowflake,
  Mail,
  Wind,
  Eye,
  Feather,
  RotateCcw,
  User,
  Video,
  Navigation,
} from 'lucide-react';
import {
  INITIAL_SEED_LOGS,
  STORY_CHAPTERS,
  TITLE_CATALOG,
  LANDMARK_DEFINITIONS,
  OBSERVATORY_CONSTELLATIONS,
} from './data/christmasContent';
import { MidnightSoundEngine } from './audio/MidnightSoundEngine';
import ChristmasScene3D from './components/ChristmasScene3D';
import MobileControls from './components/MobileControls';
import StoryQuestModal from './components/StoryQuestModal';
import VillageModals from './components/VillageModals';
import ChatOverlay from './components/ChatOverlay';
import TelescopeOverlay from './components/TelescopeOverlay';

const STORAGE_KEYS = {
  PROFILE: 'mca3d_profile_v2',
  CHATS: 'mca3d_chats_v1',
  LOGS: 'mca3d_logs_v1',
};

const CHAT_TTL_MS = 5 * 60 * 1000; // 5분 유지
const LANTERN_ASCENT_MS = 10 * 1000; // 10초 상승
const LANTERN_HOVER_MS = 10 * 1000; // 10초 상공 체공
const LANTERN_FADE_MS = 2500; // 2.5초 서서히 소멸
const LANTERN_TTL_MS = LANTERN_ASCENT_MS + LANTERN_HOVER_MS + LANTERN_FADE_MS;

const SANTA_CYCLE_MS = 90 * 1000; // 90초 주기 산타 비행
const SANTA_DURATION_MS = 18 * 1000; // 18초 비행 연출

const DAY_NIGHT_CYCLE_MS = 120 * 1000; // 2분(120초) 낮/밤 순환 주기
const NIGHT_START_PROGRESS = 0.4206; // 별자리가 드러나는 밤 시작 비율

function generatePlayerId() {
  return `walker-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadSavedProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function loadSavedChats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHATS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    const now = Date.now();
    return Array.isArray(parsed) ? parsed.filter((c) => (c.expiresAt || 0) > now) : [];
  } catch {
    return [];
  }
}

function loadSavedLogs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  // 저장된 로컬 프로필 복원
  const savedProfile = useMemo(() => loadSavedProfile(), []);

  const [playerId] = useState(() => savedProfile?.playerId || generatePlayerId());
  const [playerNickname, setPlayerNickname] = useState(
    () => savedProfile?.playerNickname || '자정의 산책자'
  );
  const [unlockedTitles, setUnlockedTitles] = useState(
    () => savedProfile?.unlockedTitles || ['walker']
  );
  const [activeTitle, setActiveTitle] = useState(
    () => savedProfile?.activeTitle || TITLE_CATALOG.walker.label
  );

  // 플레이 모드: 'story' (10장 장편 스토리 모드) | 'free' (자유 즐기기 모드)
  const [gameMode, setGameMode] = useState(() => savedProfile?.gameMode || 'story');

  // 카메라 시점 모드: 'third' (3인칭 팔로우) | 'first' (1인칭 눈높이)
  const [cameraMode, setCameraMode] = useState(() => savedProfile?.cameraMode || 'third');

  // 10장 장편 힐링 스토리 진행 상태 (로컬 저장)
  const [currentChapterIdx, setCurrentChapterIdx] = useState(() => {
    const idx = savedProfile?.currentChapterIdx ?? 0;
    return Math.max(0, Math.min(STORY_CHAPTERS.length, idx));
  });
  const [litLanterns, setLitLanterns] = useState(() =>
    Array.isArray(savedProfile?.litLanterns) &&
    savedProfile.litLanterns.length === STORY_CHAPTERS.length
      ? savedProfile.litLanterns
      : Array(STORY_CHAPTERS.length).fill(false)
  );
  const [auroraActive, setAuroraActive] = useState(
    () => savedProfile?.auroraActive ?? false
  );
  const [snowmanGear, setSnowmanGear] = useState(
    () =>
      savedProfile?.snowmanGear || {
        scarf: true,
        hat: false,
        bird: false,
        lantern: false,
      }
  );
  const [likedIds, setLikedIds] = useState(() => savedProfile?.likedIds || {});

  // 밤하늘 황동 망원경 관측 상태
  const [discoveredConstellations, setDiscoveredConstellations] = useState(() =>
    Array.isArray(savedProfile?.discoveredConstellations)
      ? savedProfile.discoveredConstellations
      : []
  );
  const [telescopeActive, setTelescopeActive] = useState(false);
  const [isTelescopeMission, setIsTelescopeMission] = useState(false);
  const [telescopeZoom, setTelescopeZoom] = useState(2.0);
  const [aimedConstellationId, setAimedConstellationId] = useState(null);
  const [skyGuideHint, setSkyGuideHint] = useState(null);
  const [isNightTime, setIsNightTime] = useState(true);

  // 플레이 통계 기록 (엔딩 요약 카드 표시용)
  const [playStats, setPlayStats] = useState(
    () =>
      savedProfile?.playStats || {
        startedAt: Date.now(),
        completedAt: null,
        ornamentsHung: 0,
        chatsSent: 0,
        snowmanInteractions: 0,
      }
  );

  // 오르골 자동 재생 및 낮/밤 시간대 상태
  const [audioPlaying, setAudioPlaying] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [audioMode, setAudioMode] = useState('silent-night');
  const [timePhase, setTimePhase] = useState('자정의 밤');
  const soundEngineRef = useRef(null);

  // 시계 및 모바일 기기 감지 상태
  const [nowTime, setNowTime] = useState(() => new Date());
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [forceJoystick, setForceJoystick] = useState(false);

  // 모달 & UI 상태
  const [activeStoryModal, setActiveStoryModal] = useState(null);
  const [showEndingCard, setShowEndingCard] = useState(false);
  const [activePopup, setActivePopup] = useState(null);
  const [nearestTarget, setNearestTarget] = useState(null);
  const [whisperToast, setWhisperToast] = useState(null);
  const toastTimerRef = useRef(null);

  // 로컬 및 서버 동기화 채팅 / 오너먼트 / 풍등 / 동시 접속자 / 산타 이벤트 상태
  const [localChats, setLocalChats] = useState(() => loadSavedChats());
  const [serverChats, setServerChats] = useState([]);
  const [localLogs, setLocalLogs] = useState(() => loadSavedLogs());
  const [serverOrnaments, setServerOrnaments] = useState([]);
  const [localLanterns, setLocalLanterns] = useState([]);
  const [serverLanterns, setServerLanterns] = useState([]);
  const [otherPlayers, setOtherPlayers] = useState([]);
  const [serverTimeOffset, setServerTimeOffset] = useState(0);
  const [serverReachable, setServerReachable] = useState(false);
  const [santaEvent, setSantaEvent] = useState(null);

  // 내 캐릭터 머리 위 말풍선 상태
  const [playerBubble, setPlayerBubble] = useState(null);

  // 3D 입력 및 물리 Refs
  const chatInputRef = useRef(null);
  const sceneApiRef = useRef(null);
  const inputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jumpPressed: false,
    joyX: 0,
    joyY: 0,
  });

  // 확장된 마을의 남쪽 자정의 시계탑 정문 입구(z: 26.5)에서 제1장 시계탑을 마주보며 시작
  const playerPhysicsRef = useRef({
    x: 0,
    y: 0,
    z: 26.5,
    vy: 0,
    yaw: Math.PI,
    grounded: true,
    walkCycle: 0,
    isSprinting: false,
    camYaw: 0,
    camPitch: 0.32,
    camDist: 7.6,
    cinematicTimer: 0,
    alignTimer: 0,
    scopeAzimuth: -0.22,
    scopeElevation: 0.48,
  });

  // 최신 동기화 값을 heartbeat 폴링에서 읽기 위한 Ref
  const syncPayloadRef = useRef({});
  syncPayloadRef.current = {
    playerId,
    playerNickname,
    activeTitle,
    playerBubble,
    serverTimeOffset,
    serverReachable,
    unlockedTitles,
  };

  // 속삭임 토스트 출력 헬퍼
  const triggerWhisper = useCallback((msg) => {
    setWhisperToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setWhisperToast(null);
    }, 5200);
  }, []);

  // 칭호 해금 헬퍼
  const unlockTitle = useCallback(
    (titleKey, customNotice) => {
      const meta = TITLE_CATALOG[titleKey];
      if (!meta) return;
      setUnlockedTitles((prev) => {
        if (prev.includes(titleKey)) return prev;
        if (customNotice) {
          triggerWhisper(customNotice);
        }
        return [...prev, titleKey];
      });
    },
    [triggerWhisper]
  );

  // 1인칭 / 3인칭 시점 모드 전환 핸들러
  const toggleCameraMode = useCallback(() => {
    if (telescopeActive) return;
    soundEngineRef.current?.playChime('click');
    setCameraMode((prev) => {
      const next = prev === 'third' ? 'first' : 'third';
      triggerWhisper(
        next === 'first'
          ? '1인칭 시점으로 전환했습니다. 눈높이에서 겨울 골목을 직접 둘러보세요.'
          : '3인칭 시점으로 전환했습니다. 조이스틱 이동 시 캐릭터 시점 방향으로 카메라가 따라옵니다.'
      );
      return next;
    });
  }, [telescopeActive, triggerWhisper]);

  // 캐릭터가 바라보는 정면 시점 방향으로 카메라 즉시 정렬
  const handleAlignCamera = useCallback(() => {
    if (telescopeActive) return;
    soundEngineRef.current?.playChime('click');
    sceneApiRef.current?.alignToCharacter?.();
  }, [telescopeActive]);

  // 프로필 & 진행 상태 localStorage 자동 저장
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PROFILE,
        JSON.stringify({
          playerId,
          playerNickname,
          activeTitle,
          unlockedTitles,
          gameMode,
          cameraMode,
          currentChapterIdx,
          litLanterns,
          auroraActive,
          snowmanGear,
          likedIds,
          discoveredConstellations,
          playStats,
        })
      );
    } catch {
      // 스토리지 용량 제한 무시
    }
  }, [
    playerId,
    playerNickname,
    activeTitle,
    unlockedTitles,
    gameMode,
    cameraMode,
    currentChapterIdx,
    litLanterns,
    auroraActive,
    snowmanGear,
    likedIds,
    discoveredConstellations,
    playStats,
  ]);

  // 로컬 5분 채팅 캐시 저장
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(localChats));
    } catch {
      // 무시
    }
  }, [localChats]);

  // 로컬 오너먼트 기록 저장
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(localLogs));
    } catch {
      // 무시
    }
  }, [localLogs]);

  // 1. 오르골 자동 재생 & 모바일 기기 감지 & 시계/만료 캐시 정리 초기화
  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 768;
      setIsTouchDevice(hasTouch);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);

    const engine = new MidnightSoundEngine();
    soundEngineRef.current = engine;

    engine.start('silent-night').then((running) => {
      if (!running) {
        setAudioBlocked(true);
      }
    });

    const unlockAudio = async () => {
      if (soundEngineRef.current?.isPlaying) {
        const ok = await soundEngineRef.current.resumeIfNeeded();
        if (ok) setAudioBlocked(false);
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    const clockInterval = setInterval(() => {
      setNowTime(new Date());
      const syncedNow = Date.now() + syncPayloadRef.current.serverTimeOffset;
      setLocalChats((prev) => prev.filter((c) => (c.expiresAt || 0) > syncedNow));
      setLocalLanterns((prev) => prev.filter((l) => (l.expiresAt || 0) > syncedNow));
    }, 1000);

    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      clearInterval(clockInterval);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      engine.stop();
    };
  }, []);

  // 2. Vercel 서버리스(/api/world) 동기화 루프 + 오프라인 폴백 산타 주기 계산
  const applyServerSnapshot = useCallback((data) => {
    if (!data || typeof data.serverNow !== 'number') return;
    setServerReachable(true);
    setServerTimeOffset(data.serverNow - Date.now());

    if (Array.isArray(data.chats)) {
      setServerChats(data.chats);
    }
    if (Array.isArray(data.ornaments)) {
      setServerOrnaments(data.ornaments);
    }
    if (Array.isArray(data.lanterns)) {
      setServerLanterns(data.lanterns);
    }
    if (Array.isArray(data.players)) {
      const myId = syncPayloadRef.current.playerId;
      setOtherPlayers(data.players.filter((p) => p.id !== myId));
    }
    if (data.santaEvent) {
      setSantaEvent(data.santaEvent);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const sendHeartbeat = async () => {
      const p = playerPhysicsRef.current;
      const info = syncPayloadRef.current;
      const syncedNow = Date.now() + info.serverTimeOffset;
      const bubbleValid =
        info.playerBubble && syncedNow < info.playerBubble.expiresAt;

      try {
        const res = await fetch('/api/world', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'heartbeat',
            player: {
              id: info.playerId,
              nickname: info.playerNickname,
              title: info.activeTitle,
              x: +p.x.toFixed(2),
              y: +p.y.toFixed(2),
              z: +p.z.toFixed(2),
              yaw: +p.yaw.toFixed(2),
              isSprinting: Boolean(p.isSprinting),
              bubbleText: bubbleValid ? info.playerBubble.text : '',
              bubbleExpiresAt: bubbleValid ? info.playerBubble.expiresAt : 0,
            },
          }),
        });

        if (res.ok && active) {
          const data = await res.json();
          applyServerSnapshot(data);
        }
      } catch {
        if (active) {
          const now = Date.now();
          const cycleId = Math.floor(now / SANTA_CYCLE_MS);
          const cycleStart = cycleId * SANTA_CYCLE_MS;
          setSantaEvent({
            cycleId,
            startedAt: cycleStart,
            endsAt: cycleStart + SANTA_DURATION_MS,
            winnerId: info.playerId,
            winnerNickname: info.playerNickname,
            blessingTitle: '산타의 축복을 받은자',
          });
        }
      }
    };

    sendHeartbeat();
    const hbInterval = setInterval(sendHeartbeat, 2200);
    return () => {
      active = false;
      clearInterval(hbInterval);
    };
  }, [applyServerSnapshot]);

  // 산타할아버지가 밤하늘을 날아갈 때 호출되는 축복 판정 핸들러 (순록 은방울 소리)
  const handleSantaFlyStart = useCallback(
    (ev) => {
      if (!ev) return;
      soundEngineRef.current?.playChime('santa');
      if (ev.winnerId === playerId) {
        unlockTitle('santa');
        setActiveTitle(TITLE_CATALOG.santa.label);
        triggerWhisper(
          `🎅 밤하늘의 산타할아버지가 당신을 선택해 「${TITLE_CATALOG.santa.label}」 칭호를 선물했습니다!`
        );
      } else if (ev.winnerNickname) {
        triggerWhisper(
          `🎅 산타할아버지가 밤하늘을 가르며 '${ev.winnerNickname}'님에게 축복의 칭호를 건넸습니다!`
        );
      } else {
        triggerWhisper('🎅 밤하늘 저편으로 은빛 방울 소리와 함께 산타의 썰매가 지나갑니다!');
      }
    },
    [playerId, unlockTitle, triggerWhisper]
  );

  // 10장 장편 스토리 챕터 클리어 처리 (멀리서 울리는 자정의 종소리 'bell')
  const handleCompleteChapter = useCallback(
    ({ chapterId }) => {
      const chap = STORY_CHAPTERS.find((c) => c.id === chapterId);
      if (!chap) return;

      soundEngineRef.current?.playChime('bell');
      setLitLanterns((prev) => {
        const next = [...prev];
        next[chap.lanternIndex] = true;
        return next;
      });

      // 제5장: 달빛 연못 별자리 악보 완성 시 밤하늘 오로라 출현
      if (chap.id === 5) {
        setAuroraActive(true);
      }

      setCurrentChapterIdx((prev) => Math.min(STORY_CHAPTERS.length, prev + 1));
      setActiveStoryModal(null);

      // 제10장 피날레 완주 시 '클리어' 칭호 수여 및 엔딩 결과 카드 표시
      if (chap.id === 10) {
        const completedTime = Date.now();
        const updatedTitles = unlockedTitles.includes('clear')
          ? unlockedTitles
          : [...unlockedTitles, 'clear'];

        setUnlockedTitles(updatedTitles);
        setActiveTitle(TITLE_CATALOG.clear.label);
        setPlayStats((prev) => ({
          ...prev,
          completedAt: prev.completedAt || completedTime,
        }));
        sceneApiRef.current?.triggerFinale();
        setShowEndingCard(true);
      }

      triggerWhisper(chap.completionText);
    },
    [unlockedTitles, triggerWhisper]
  );

  // 제6장 망원경 관측 미션 진입 핸들러
  const handleStartTelescopeMission = useCallback(() => {
    if (!isNightTime) {
      triggerWhisper('별자리는 어두운 밤하늘이 열렸을 때만 망원경으로 관측할 수 있습니다.');
      return;
    }
    setActiveStoryModal(null);
    setIsTelescopeMission(true);
    setTelescopeZoom(2.0);
    setTelescopeActive(true);
  }, [isNightTime, triggerWhisper]);

  // 망원경 조준 대상 변경 콜백
  const handleTelescopeAimChange = useCallback((aimedId, guideHint) => {
    setAimedConstellationId(aimedId);
    setSkyGuideHint(guideHint);
  }, []);

  // 망원경 접안렌즈에서 별자리 관측 기록 핸들러
  const handleRecordConstellation = useCallback(
    (constellationId) => {
      const meta = OBSERVATORY_CONSTELLATIONS.find((c) => c.id === constellationId);
      if (!meta) return;

      setDiscoveredConstellations((prev) => {
        if (prev.includes(constellationId)) return prev;
        const next = [...prev, constellationId];
        const total = OBSERVATORY_CONSTELLATIONS.length;
        triggerWhisper(
          `✦ 「${meta.name}」 관측 기록 완료! (${next.length} / ${total})`
        );

        // 제6장 스토리 미션 중 세 별자리를 모두 관측하면 자동으로 망원경을 닫고 6장 클리어 처리
        if (
          next.length >= total &&
          isTelescopeMission &&
          gameMode === 'story' &&
          currentChapterIdx === 5
        ) {
          setTimeout(() => {
            setTelescopeActive(false);
            setIsTelescopeMission(false);
            handleCompleteChapter({ chapterId: 6 });
          }, 950);
        }
        return next;
      });
    },
    [isTelescopeMission, gameMode, currentChapterIdx, handleCompleteChapter, triggerWhisper]
  );

  // 망원경에서 눈 떼기
  const handleCloseTelescope = useCallback(() => {
    setTelescopeActive(false);
    setIsTelescopeMission(false);
  }, []);

  // 3. 근접 사물 / NPC 상호작용 실행 핸들러 (대상별 현실 Foley 사운드 재생)
  const handleInteractTarget = useCallback(
    (targetId) => {
      if (!targetId) return;

      // 스토리 모드일 때는 현재 챕터 목표 오브젝트 상호작용 시 스토리 창 실행
      if (gameMode === 'story') {
        const activeChap = STORY_CHAPTERS[currentChapterIdx];
        if (activeChap && activeChap.targetId === targetId) {
          soundEngineRef.current?.playChime('page');
          setActiveStoryModal({ chapter: activeChap });
          return;
        }
      }

      // 자유 즐기기 모드 또는 비퀘스트 오브젝트 상호작용
      if (targetId === 'clocktower') {
        soundEngineRef.current?.playChime('clock');
        triggerWhisper(
          '자정의 시계탑 정문: 밤 12시를 가리키는 황동 시계바늘이 고요한 골목을 지키고 있습니다.'
        );
      } else if (targetId === 'snowman') {
        soundEngineRef.current?.playChime('cloth');
        setActivePopup('snowman');
      } else if (targetId === 'postbox') {
        soundEngineRef.current?.playChime('paper');
        setActivePopup('postbox');
      } else if (targetId === 'creek') {
        soundEngineRef.current?.playChime('paper');
        triggerWhisper(
          '얼어붙은 개울의 나무 다리: 투명한 얼음 아래 겨울의 기억들이 잔잔히 반짝입니다.'
        );
      } else if (targetId === 'musician') {
        soundEngineRef.current?.playChime('click');
        setAuroraActive((prev) => !prev);
        triggerWhisper('악사 유성의 바이올린 선율이 얼어붙은 달빛 연못 위로 울려 퍼집니다.');
      } else if (targetId === 'observatory') {
        // 자유 모드에서는 언제든 황동 망원경을 직접 들여다볼 수 있음 (별자리는 밤에만 출현)
        soundEngineRef.current?.playChime('telescope');
        setIsTelescopeMission(false);
        setTelescopeZoom(2.0);
        setTelescopeActive(true);
      } else if (targetId === 'cafe') {
        soundEngineRef.current?.playChime('cocoa');
        triggerWhisper(
          '겨울 골목 야외 카페: 따뜻한 코코아와 시나몬 향기가 눈 내리는 골목을 포근히 감쌉니다.'
        );
      } else if (targetId === 'pavilion') {
        soundEngineRef.current?.playChime('lantern');
        setActivePopup('lantern');
      } else if (targetId === 'bench') {
        soundEngineRef.current?.playChime('page');
        triggerWhisper(
          '중앙 광장의 나무 벤치: 잠시 발걸음을 멈추고 눈 내리는 트리를 바라보며 쉬어가세요.'
        );
      } else if (targetId === 'tree') {
        soundEngineRef.current?.playChime('glass');
        setActivePopup('guestbook');
      }
    },
    [gameMode, currentChapterIdx, triggerWhisper]
  );

  // 4. 키보드 조작 (WASD 이동, Shift+WASD 달리기, Spacebar 점프, E 상호작용, V 1·3인칭, C 시점정렬, Enter 채팅, ESC 종료)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const code = e.code;

      if (e.shiftKey || code === 'ShiftLeft' || code === 'ShiftRight') {
        inputRef.current.sprint = true;
      }

      if (code === 'KeyW' || code === 'ArrowUp') inputRef.current.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') inputRef.current.backward = true;
      if (code === 'KeyA' || code === 'ArrowLeft') inputRef.current.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') inputRef.current.right = true;

      if (code === 'Space' && !telescopeActive) {
        e.preventDefault();
        inputRef.current.jumpPressed = true;
      }

      if ((code === 'KeyE' || code === 'KeyF') && !telescopeActive) {
        if (nearestTarget) {
          handleInteractTarget(nearestTarget);
        }
      }

      if (code === 'KeyV' && !telescopeActive) {
        toggleCameraMode();
      }

      if (code === 'KeyC' && !telescopeActive) {
        handleAlignCamera();
      }

      if (code === 'Enter') {
        if (!activeStoryModal && !showEndingCard && !activePopup && !telescopeActive) {
          e.preventDefault();
          chatInputRef.current?.focus();
        }
      }

      if (code === 'Escape') {
        if (telescopeActive) {
          handleCloseTelescope();
        }
        setActivePopup(null);
        setActiveStoryModal(null);
        setShowEndingCard(false);
      }
    };

    const onKeyUp = (e) => {
      const code = e.code;
      if (code === 'ShiftLeft' || code === 'ShiftRight' || !e.shiftKey) {
        inputRef.current.sprint = false;
      }
      if (code === 'KeyW' || code === 'ArrowUp') inputRef.current.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') inputRef.current.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') inputRef.current.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') inputRef.current.right = false;
    };

    const onBlur = () => {
      inputRef.current.forward = false;
      inputRef.current.backward = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.sprint = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [
    nearestTarget,
    handleInteractTarget,
    toggleCameraMode,
    handleAlignCamera,
    handleCloseTelescope,
    activeStoryModal,
    showEndingCard,
    activePopup,
    telescopeActive,
  ]);

  // 5. 채팅 전송 핸들러 (담백한 말풍선 '톡' 효과음)
  const handleSendChatMessage = async (text) => {
    const clean = text.trim();
    if (!clean) return;

    const syncedNow = Date.now() + serverTimeOffset;
    const msgObj = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderId: playerId,
      sender: playerNickname,
      title: activeTitle,
      text: clean,
      createdAt: syncedNow,
      expiresAt: syncedNow + CHAT_TTL_MS,
    };

    setLocalChats((prev) => [...prev.slice(-35), msgObj]);
    setPlayerBubble({
      text: clean,
      expiresAt: syncedNow + 7000,
    });
    setPlayStats((prev) => ({
      ...prev,
      chatsSent: (prev.chatsSent || 0) + 1,
    }));
    soundEngineRef.current?.playChime('pop');

    try {
      const res = await fetch('/api/world', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'chat',
          senderId: playerId,
          sender: playerNickname,
          title: activeTitle,
          text: clean,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applyServerSnapshot(data);
      }
    } catch {
      // 오프라인 상태에서도 로컬 5분 캐시 및 말풍선은 정상 동작
    }
  };

  // 6. 모든 접속자와 공유되는 3D 풍등 띄우기 핸들러
  const handleSpawnLantern = useCallback(
    async ({ text = '', x, y, z } = {}) => {
      const p = playerPhysicsRef.current;
      const syncedNow = Date.now() + serverTimeOffset;
      const launchX = Number.isFinite(x) ? x : +p.x.toFixed(2);
      const launchY = Number.isFinite(y) ? y : +p.y.toFixed(2);
      const launchZ = Number.isFinite(z) ? z : +p.z.toFixed(2);
      const cleanText = String(text || '').trim().slice(0, 36);

      const localItem = {
        id: `lantern-local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: playerNickname,
        text: cleanText,
        x: launchX,
        y: launchY,
        z: launchZ,
        targetY: 16.5 + Math.random() * 3.5,
        createdAt: syncedNow,
        ascentMs: LANTERN_ASCENT_MS,
        hoverMs: LANTERN_HOVER_MS,
        fadeMs: LANTERN_FADE_MS,
        expiresAt: syncedNow + LANTERN_TTL_MS,
      };

      setLocalLanterns((prev) => [...prev.slice(-25), localItem]);
      sceneApiRef.current?.lookAtSky?.();

      try {
        const res = await fetch('/api/world', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'lantern',
            lantern: {
              sender: playerNickname,
              text: cleanText,
              x: launchX,
              y: launchY,
              z: launchZ,
            },
          }),
        });
        if (res.ok) {
          const data = await res.json();
          applyServerSnapshot(data);
        }
      } catch {
        // 오프라인 단독 실행에서도 로컬 풍등 상승 및 10초 체공 정상 작동
      }
    },
    [playerNickname, serverTimeOffset, applyServerSnapshot]
  );

  // 7. 트리 오너먼트 작성 핸들러 (유리구슬 공명음 'glass')
  const handleCreateOrnament = async ({ nickname, type, mood, content }) => {
    const cleanContent = (content || '').trim();
    if (!cleanContent) return;

    const author = (nickname || '').trim() || playerNickname;
    const newItem = {
      id: `orn-local-${Date.now()}`,
      nickname: author,
      title: activeTitle,
      type: type || 'crimson',
      mood: mood || '#혼자보는눈',
      content: cleanContent,
      createdAt: Date.now() + serverTimeOffset,
      warmth: 1,
    };

    setLocalLogs((prev) => [newItem, ...prev]);
    setPlayStats((prev) => ({
      ...prev,
      ornamentsHung: (prev.ornamentsHung || 0) + 1,
    }));
    unlockTitle('ornament');
    soundEngineRef.current?.playChime('glass');
    triggerWhisper(`'${author}'님의 유리구슬이 0시의 크리스마스 트리에 걸렸습니다.`);

    try {
      const res = await fetch('/api/world', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ornament',
          ornament: {
            nickname: author,
            title: activeTitle,
            type: newItem.type,
            mood: newItem.mood,
            content: cleanContent,
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        applyServerSnapshot(data);
      }
    } catch {
      // 로컬 저장 완료
    }
  };

  // 오너먼트 온기(공감) 보내기
  const handleSendWarmth = async (ornamentId) => {
    if (likedIds[ornamentId]) return;
    soundEngineRef.current?.playChime('pop');
    setLikedIds((prev) => ({ ...prev, [ornamentId]: true }));

    setLocalLogs((prev) =>
      prev.map((item) =>
        item.id === ornamentId ? { ...item, warmth: (item.warmth || 1) + 1 } : item
      )
    );
    setServerOrnaments((prev) =>
      prev.map((item) =>
        item.id === ornamentId ? { ...item, warmth: (item.warmth || 1) + 1 } : item
      )
    );

    try {
      const res = await fetch('/api/world', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'warmth', ornamentId }),
      });
      if (res.ok) {
        const data = await res.json();
        applyServerSnapshot(data);
      }
    } catch {
      // 무시
    }
  };

  // 눈사람 옷 입히기 토글 (털실·천 마찰 소리 'cloth')
  const handleToggleSnowmanGear = (gearKey) => {
    soundEngineRef.current?.playChime('cloth');
    setSnowmanGear((prev) => ({ ...prev, [gearKey]: !prev[gearKey] }));
    setPlayStats((prev) => ({
      ...prev,
      snowmanInteractions: (prev.snowmanInteractions || 0) + 1,
    }));
    unlockTitle(
      'snowmanFriend',
      `❄️ 새 칭호 획득: [${TITLE_CATALOG.snowmanFriend.label}]`
    );
  };

  // 10장 스토리 처음부터 다시 걷기
  const handleRestartStory = () => {
    soundEngineRef.current?.playChime('page');
    setCurrentChapterIdx(0);
    setLitLanterns(Array(STORY_CHAPTERS.length).fill(false));
    setDiscoveredConstellations([]);
    setPlayStats((prev) => ({
      ...prev,
      startedAt: Date.now(),
      completedAt: null,
    }));
    triggerWhisper('제1장 「멈춰 선 0시의 시계탑」부터 이야기를 다시 시작합니다.');
  };

  // 오르골 제어
  const toggleAudio = async () => {
    if (!soundEngineRef.current) return;
    if (audioPlaying) {
      soundEngineRef.current.stop();
      setAudioPlaying(false);
    } else {
      const ok = await soundEngineRef.current.start(audioMode);
      setAudioPlaying(true);
      setAudioBlocked(!ok);
    }
  };

  const changeAudioMode = async (mode) => {
    setAudioMode(mode);
    if (!soundEngineRef.current) return;
    if (!audioPlaying) {
      const ok = await soundEngineRef.current.start(mode);
      setAudioPlaying(true);
      setAudioBlocked(!ok);
    } else {
      soundEngineRef.current.setMode(mode);
    }
  };

  // 서버 + 로컬 채팅 중복 제거 병합 (5분 TTL 기준)
  const mergedChats = useMemo(() => {
    const map = new Map();
    [...serverChats, ...localChats].forEach((msg) => {
      const key = `${msg.senderId}-${msg.text}-${Math.floor((msg.createdAt || 0) / 2000)}`;
      if (!map.has(key)) {
        map.set(key, msg);
      }
    });
    return Array.from(map.values()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }, [serverChats, localChats]);

  // 서버 + 로컬 + 초기 시드 오너먼트 병합
  const mergedLogs = useMemo(() => {
    const map = new Map();
    [...serverOrnaments, ...localLogs, ...INITIAL_SEED_LOGS].forEach((item) => {
      const key = `${item.nickname}-${item.content}`;
      if (!map.has(key)) {
        map.set(key, item);
      }
    });
    return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [serverOrnaments, localLogs]);

  // 서버 + 로컬 풍등 중복 제거 병합
  const mergedLanterns = useMemo(() => {
    const map = new Map();
    [...serverLanterns, ...localLanterns].forEach((item) => {
      const key = `${item.sender}-${item.text}-${Math.floor((item.createdAt || 0) / 3000)}`;
      if (!map.has(key)) {
        map.set(key, item);
      }
    });
    return Array.from(map.values());
  }, [serverLanterns, localLanterns]);

  const isMobileUI = isTouchDevice || forceJoystick;
  const activeChapter =
    STORY_CHAPTERS[Math.min(currentChapterIdx, STORY_CHAPTERS.length - 1)];
  const isStoryCompleted = currentChapterIdx >= STORY_CHAPTERS.length;
  const nearLandmarkMeta = LANDMARK_DEFINITIONS.find((lm) => lm.id === nearestTarget);

  // 낮 시간일 때 밤하늘 개방까지 남은 초 계산
  const secondsUntilNight = useMemo(() => {
    if (isNightTime) return 0;
    const syncedNow = nowTime.getTime() + serverTimeOffset;
    const cycleProgress = (syncedNow % DAY_NIGHT_CYCLE_MS) / DAY_NIGHT_CYCLE_MS;
    const remainProgress =
      cycleProgress < NIGHT_START_PROGRESS
        ? NIGHT_START_PROGRESS - cycleProgress
        : 1 - cycleProgress + NIGHT_START_PROGRESS;
    return Math.max(1, Math.ceil((remainProgress * DAY_NIGHT_CYCLE_MS) / 1000));
  }, [isNightTime, nowTime, serverTimeOffset]);

  const endingModalStats = useMemo(
    () => ({
      ...playStats,
      unlockedTitles,
      activeTitle,
    }),
    [playStats, unlockedTitles, activeTitle]
  );

  // 현재 시간대 아이콘 렌더링
  const renderTimePhaseIcon = () => {
    if (timePhase === '겨울 낮') {
      return <Sun className="w-3.5 h-3.5 text-amber-300" />;
    }
    if (timePhase === '해질녘 노을') {
      return <Sunset className="w-3.5 h-3.5 text-orange-400" />;
    }
    if (timePhase === '새벽 여명') {
      return <Sunset className="w-3.5 h-3.5 text-sky-300" />;
    }
    return <Moon className="w-3.5 h-3.5 text-amber-300" />;
  };

  // 모달·엔딩 카드·망원경 시점 활성 시 일반 UI 오버레이 숨김
  const isModalOverlayOpen = Boolean(
    activeStoryModal || showEndingCard || activePopup || telescopeActive
  );

  return (
    <div className="relative w-full h-screen overflow-hidden select-none bg-[#030712] text-slate-100 font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Noto+Sans+KR:wght@300;400;500;700&display=swap');
        .font-serif-kr {
          font-family: 'Gowun Batang', serif;
        }
      `}</style>

      {/* ========================================== */}
      {/* 1. 3D 확장 겨울 마을 월드 (전체 화면 배경) */}
      {/* ========================================== */}
      <ChristmasScene3D
        inputRef={inputRef}
        playerPhysicsRef={playerPhysicsRef}
        sceneApiRef={sceneApiRef}
        playerNickname={playerNickname}
        playerTitle={activeTitle}
        playerBubble={playerBubble}
        otherPlayers={otherPlayers}
        logs={mergedLogs}
        lanterns={mergedLanterns}
        gameMode={gameMode}
        cameraMode={cameraMode}
        telescopeActive={telescopeActive}
        telescopeZoom={telescopeZoom}
        discoveredConstellations={discoveredConstellations}
        litLanterns={litLanterns}
        auroraActive={auroraActive}
        snowmanGear={snowmanGear}
        currentChapterIdx={currentChapterIdx}
        santaEvent={santaEvent}
        serverTimeOffset={serverTimeOffset}
        isMobileUI={isMobileUI}
        onNearestTargetChange={setNearestTarget}
        onInteractTarget={handleInteractTarget}
        onTelescopeAimChange={handleTelescopeAimChange}
        onNightStateChange={setIsNightTime}
        onStepSound={() => soundEngineRef.current?.playChime('step')}
        onLampIgnite={() => soundEngineRef.current?.playChime('lamp-tick')}
        onTimePhaseChange={setTimePhase}
        onSantaFlyStart={handleSantaFlyStart}
      />

      {/* ========================================== */}
      {/* 1-2. 실제 3D 밤하늘 황동 망원경 접안렌즈 오버레이 */}
      {/* ========================================== */}
      <TelescopeOverlay
        visible={telescopeActive}
        isMissionMode={isTelescopeMission}
        isNightTime={isNightTime}
        aimedConstellationId={aimedConstellationId}
        discoveredIds={discoveredConstellations}
        skyGuideHint={skyGuideHint}
        zoomLevel={telescopeZoom}
        onChangeZoom={setTelescopeZoom}
        onRecordConstellation={handleRecordConstellation}
        onClose={handleCloseTelescope}
        onPlayChime={(type) => soundEngineRef.current?.playChime(type)}
      />

      {/* ========================================== */}
      {/* 2. 상단 HUD: 모드 전환 & 10장 스토리 내비게이터 & 시점/오르골 제어 */}
      {/* ========================================== */}
      {!telescopeActive && (
        <header className="relative z-20 flex flex-col lg:flex-row lg:items-start justify-between gap-2.5 px-3.5 pt-3.5 sm:px-6 sm:pt-5 pointer-events-none">
          {/* 좌측: 0시의 골목 타이틀 & 스토리/자유 모드 전환 & 퀘스트 카드 */}
          <div className="pointer-events-auto flex flex-col gap-2 max-w-md">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-slate-700/65 backdrop-blur-md text-xs text-amber-200">
                {renderTimePhaseIcon()}
                <span className="font-serif-kr font-bold">0시의 크리스마스 골목 3D</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800/90 text-slate-200 border border-slate-700/70">
                  {timePhase}
                </span>
              </div>

              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300">
                <Users className="w-3 h-3 text-sky-300" />
                <span>{otherPlayers.length + 1}명 산책 중</span>
              </div>

              <span className="text-[11px] font-mono text-slate-400 bg-slate-950/65 px-2.5 py-1 rounded-full border border-slate-800">
                {nowTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* 스토리 모드 / 자유 즐기기 모드 전환 세그먼트 */}
            <div className="inline-flex self-start items-center rounded-2xl bg-slate-950/85 border border-slate-700/70 backdrop-blur-md p-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  soundEngineRef.current?.playChime('click');
                  setGameMode('story');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  gameMode === 'story'
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-amber-300" />
                <span>스토리 모드</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngineRef.current?.playChime('click');
                  setGameMode('free');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  gameMode === 'free'
                    ? 'bg-sky-500/25 text-sky-200 border border-sky-400/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Feather className="w-3.5 h-3.5 text-sky-300" />
                <span>자유 즐기기</span>
              </button>
            </div>

            {/* 모드별 상단 가이드 카드 */}
            {gameMode === 'story' ? (
              <div className="rounded-2xl bg-slate-950/82 border border-amber-400/35 backdrop-blur-md p-3 shadow-xl">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200 font-serif-kr">
                    <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>
                      {isStoryCompleted
                        ? '0시의 종지기 · 10장 여정 완주'
                        : `${activeChapter.code} · ${activeChapter.title}`}
                    </span>
                  </div>

                  {/* 10개 등불 점등 인디케이터 */}
                  <div className="flex items-center gap-1 shrink-0">
                    {litLanterns.map((lit, i) => (
                      <span
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all ${
                          lit
                            ? 'bg-amber-400 shadow-[0_0_7px_rgba(251,191,36,0.95)]'
                            : 'bg-slate-800 border border-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-[11px] sm:text-xs text-slate-300/95 font-serif-kr leading-relaxed">
                  {isStoryCompleted
                    ? '열 개의 경로 등불과 0시의 종소리가 모두 깨어났습니다. 클리어 칭호를 달거나 이야기를 다시 걸을 수 있습니다.'
                    : activeChapter.summary}
                </p>

                {!isStoryCompleted && (
                  <div className="mt-1.5 text-[11px] text-amber-300/90 font-serif-kr">
                    {activeChapter.miniGameType === 'telescope-stars' && !isNightTime ? (
                      <span>
                        밤 시간 전용 미션 · 밤하늘 개방까지 약{' '}
                        <strong className="font-mono">{secondsUntilNight}초</strong> 남음
                      </span>
                    ) : (
                      <span>
                        황금 별빛 셰브론 방향 →{' '}
                        <strong className="font-semibold">{activeChapter.landmarkName}</strong>
                      </span>
                    )}
                  </div>
                )}

                {isStoryCompleted && (
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngineRef.current?.playChime('page');
                        setShowEndingCard(true);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-amber-300 hover:text-amber-200 font-semibold"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>클리어 칭호 & 기록 보기</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>

                    <button
                      type="button"
                      onClick={handleRestartStory}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>1장부터 다시 걷기</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-950/78 border border-slate-700/65 backdrop-blur-md p-3 shadow-xl">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-200 font-serif-kr mb-1">
                  <Feather className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  <span>자유 산책 모드 · 길잡이 표시 숨김</span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-300/90 font-serif-kr leading-relaxed">
                  눈사람 꾸미기, 위로 편지, 풍등 띄우기와 더불어 밤하늘이 열리면 북서쪽 별빛
                  전망대 망원경으로 별자리를 관측할 수 있습니다.
                </p>
              </div>
            )}
          </div>

          {/* 우측: 오르골 제어 + 1인칭/3인칭 전환 + 캐릭터 시점 정렬 + 하늘 보기 + 조이스틱 토글 */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* 오르골 제어 */}
            <div className="flex items-center rounded-2xl bg-slate-950/80 border border-slate-700/65 backdrop-blur-md p-1 shadow-lg">
              <button
                type="button"
                onClick={toggleAudio}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                  audioPlaying
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                    : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                {audioPlaying ? (
                  <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>{audioBlocked ? '소리 깨우기' : audioPlaying ? '오르골 ON' : '오르골 OFF'}</span>
              </button>

              <div className="h-4 w-px bg-slate-800 mx-1" />

              {[
                { id: 'silent-night', label: '고요한 밤' },
                { id: 'winter-waltz', label: '겨울 왈츠' },
                { id: 'wind-only', label: '바람만' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => changeAudioMode(m.id)}
                  className={`px-2 py-1 rounded-lg text-[11px] transition ${
                    audioMode === m.id && audioPlaying
                      ? 'bg-slate-800 text-amber-200 font-medium'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* 1인칭 / 3인칭 시점 전환 버튼 */}
            <button
              type="button"
              onClick={toggleCameraMode}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border backdrop-blur-md text-xs font-medium transition shadow-lg ${
                cameraMode === 'first'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-slate-950/80 border-slate-700/65 text-slate-200 hover:bg-slate-900'
              }`}
            >
              {cameraMode === 'first' ? (
                <>
                  <User className="w-3.5 h-3.5 text-emerald-300" />
                  <span>1인칭 시점</span>
                </>
              ) : (
                <>
                  <Video className="w-3.5 h-3.5 text-sky-300" />
                  <span>3인칭 시점</span>
                </>
              )}
            </button>

            {/* 캐릭터가 바라보는 시점 방향으로 카메라 즉시 정렬 버튼 */}
            <button
              type="button"
              onClick={handleAlignCamera}
              title="캐릭터 정면 시점 방향으로 카메라 정렬 [C]"
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-700/65 backdrop-blur-md text-xs text-slate-200 transition shadow-lg"
            >
              <Navigation className="w-3.5 h-3.5 text-amber-300" />
              <span>시점 정렬</span>
            </button>

            {/* 한 번의 클릭/터치로 밤하늘의 풍등과 산타를 올려다보는 빠른 시점 버튼 */}
            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('click');
                sceneApiRef.current?.lookAtSky?.();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-950/80 hover:bg-slate-900 border border-slate-700/65 backdrop-blur-md text-xs text-amber-200 transition shadow-lg"
            >
              <Eye className="w-3.5 h-3.5 text-amber-300" />
              <span>하늘 보기</span>
            </button>

            {/* PC에서도 모바일 가상 조이스틱을 켜고 끌 수 있는 동적 UI 토글 */}
            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('click');
                setForceJoystick((v) => !v);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border backdrop-blur-md text-xs transition shadow-lg ${
                isMobileUI
                  ? 'bg-sky-500/20 border-sky-400/45 text-sky-200'
                  : 'bg-slate-950/80 border-slate-700/65 text-slate-300 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">조이스틱</span>
            </button>
          </div>
        </header>
      )}

      {/* ========================================== */}
      {/* 3. 중앙 상단 속삭임 알림 & 근접 상호작용 안내 배너 */}
      {/* ========================================== */}
      <div className="pointer-events-none fixed top-28 sm:top-24 inset-x-0 z-30 flex flex-col items-center gap-2 px-4">
        {whisperToast && !activeStoryModal && !showEndingCard && !activePopup && (
          <div className="max-w-lg px-4 py-2.5 rounded-2xl bg-slate-950/90 border border-amber-400/45 backdrop-blur-md text-xs sm:text-sm text-amber-100 font-serif-kr text-center shadow-2xl">
            {whisperToast}
          </div>
        )}

        {nearLandmarkMeta && !isModalOverlayOpen && (
          <button
            type="button"
            onClick={() => handleInteractTarget(nearLandmarkMeta.id)}
            className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-full bg-amber-950/90 border border-amber-400/70 backdrop-blur-md text-xs text-amber-100 shadow-xl hover:bg-amber-900/90 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="font-bold font-serif-kr">{nearLandmarkMeta.title}</span>
            <span className="text-amber-300/90">
              {isMobileUI ? '· 터치하여 실행' : '· [E] 키 또는 클릭'}
            </span>
          </button>
        )}
      </div>

      {/* ========================================== */}
      {/* 4. 동적 모핑 롤링 채팅 (모달/엔딩/망원경 시 자동 숨김) */}
      {/* ========================================== */}
      <ChatOverlay
        messages={mergedChats}
        serverTimeOffset={serverTimeOffset}
        playerId={playerId}
        onSendMessage={handleSendChatMessage}
        chatInputRef={chatInputRef}
        isMobileUI={isMobileUI}
        hidden={isModalOverlayOpen}
      />

      {/* ========================================== */}
      {/* 5. 모바일 / 태블릿 동적 가상 조이스틱 & 액션 버튼 */}
      {/* ========================================== */}
      <MobileControls
        visible={isMobileUI && !isModalOverlayOpen}
        inputRef={inputRef}
        nearestTarget={nearestTarget}
        onInteractTarget={handleInteractTarget}
      />

      {/* ========================================== */}
      {/* 6. 하단 통합 플로팅 툴바 & PC 조작 키 안내 */}
      {/* ========================================== */}
      {!telescopeActive && (
        <footer className="fixed bottom-3.5 sm:bottom-5 inset-x-0 z-30 flex flex-col items-center gap-2 px-3 pointer-events-none">
          {/* PC 키보드 단축키 안내 바 */}
          {!isMobileUI && !isModalOverlayOpen && (
            <div className="hidden md:flex items-center gap-3 px-3.5 py-1 rounded-full bg-slate-950/70 border border-slate-800/80 backdrop-blur-md text-[11px] text-slate-400">
              <span>
                <strong className="text-slate-200 font-mono">WASD</strong> 이동
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">Shift</strong> 달리기
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">Space</strong> 점프
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">E</strong> 상호작용
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">V</strong> 1·3인칭
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">C</strong> 시점정렬
              </span>
              <span>·</span>
              <span>
                <strong className="text-slate-200 font-mono">Enter</strong> 채팅
              </span>
            </div>
          )}

          {/* 하단 주요 메뉴 독 */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-3xl bg-slate-950/85 border border-slate-700/70 backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.8)] overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('glass');
                setActivePopup('write-ornament');
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-red-600/90 to-rose-700/90 hover:from-red-500 hover:to-rose-600 text-white text-xs font-semibold shadow-md shrink-0 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>오너먼트 달기</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('page');
                setActivePopup('guestbook');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-xs shrink-0 transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>방명록 ({mergedLogs.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('click');
                setActivePopup('titles');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-amber-200 border border-amber-500/35 text-xs shrink-0 transition"
            >
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>칭호 · 프로필</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('cloth');
                setActivePopup('snowman');
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-xs shrink-0 transition"
            >
              <Snowflake className="w-3.5 h-3.5 text-sky-300" />
              <span>눈사람</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('paper');
                setActivePopup('postbox');
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/60 text-xs shrink-0 transition"
            >
              <Mail className="w-3.5 h-3.5 text-rose-300" />
              <span>위로 편지</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('click');
                setActivePopup('lantern');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-amber-200 border border-amber-400/35 text-xs shrink-0 transition"
            >
              <Wind className="w-3.5 h-3.5 text-amber-300" />
              <span>풍등 띄우기</span>
            </button>

            {/* 개발자 정보 버튼: JH's SW Lab(Dev_Lee06) */}
            <button
              type="button"
              onClick={() => {
                soundEngineRef.current?.playChime('click');
                setActivePopup('developer');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700/60 text-xs shrink-0 transition"
            >
              <Code2 className="w-3.5 h-3.5 text-amber-300" />
              <span>개발자 정보</span>
            </button>
          </div>
        </footer>
      )}

      {/* ========================================== */}
      {/* 7. 10장 장편 애니메이션 스토리텔링 & 엔딩 칭호 모달 */}
      {/* ========================================== */}
      <StoryQuestModal
        activeStoryModal={activeStoryModal}
        onCloseStory={() => setActiveStoryModal(null)}
        onCompleteChapter={handleCompleteChapter}
        onPlayChime={(type) => soundEngineRef.current?.playChime(type)}
        onPlayNote={(freq) => {
          soundEngineRef.current?.resumeIfNeeded().then(() => {
            soundEngineRef.current?.playMusicBoxNote(freq, 2.4, 0.065);
          });
        }}
        onSpawnLantern={handleSpawnLantern}
        onCreateOrnament={handleCreateOrnament}
        snowmanGear={snowmanGear}
        onToggleSnowmanGear={handleToggleSnowmanGear}
        isNightTime={isNightTime}
        secondsUntilNight={secondsUntilNight}
        discoveredConstellations={discoveredConstellations}
        onStartTelescopeMission={handleStartTelescopeMission}
        playerNickname={playerNickname}
        showEndingCard={showEndingCard}
        onCloseEnding={() => setShowEndingCard(false)}
        playStats={endingModalStats}
        onSelectTitle={(titleLabel) => setActiveTitle(titleLabel)}
      />

      {/* ========================================== */}
      {/* 8. 마을 오브젝트·칭호·개발자 정보 통합 모달 */}
      {/* ========================================== */}
      <VillageModals
        activePopup={activePopup}
        onClose={() => setActivePopup(null)}
        onOpenPopup={(popup) => setActivePopup(popup)}
        onPlayChime={(type) => soundEngineRef.current?.playChime(type)}
        onTriggerWhisper={triggerWhisper}
        snowmanGear={snowmanGear}
        onToggleSnowmanGear={handleToggleSnowmanGear}
        logs={mergedLogs}
        likedIds={likedIds}
        onSendWarmth={handleSendWarmth}
        onCreateOrnament={handleCreateOrnament}
        onSpawnLantern={handleSpawnLantern}
        playerNickname={playerNickname}
        onChangeNickname={(name) => setPlayerNickname(name)}
        activeTitle={activeTitle}
        unlockedTitles={unlockedTitles}
        onSelectTitle={(titleLabel) => setActiveTitle(titleLabel)}
      />
    </div>
  );
}