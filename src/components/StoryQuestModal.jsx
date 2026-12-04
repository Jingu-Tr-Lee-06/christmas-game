import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  X,
  ChevronRight,
  Stamp,
  Music,
  Clock,
  Wind,
  TreePine,
  Award,
  Flame,
  Heart,
  CheckCircle2,
  Snowflake,
  BookOpen,
  Telescope,
  Coffee,
  KeyRound,
  Star,
  Sun,
  Eye,
} from 'lucide-react';
import {
  LETTER_SORT_PUZZLES,
  CREEK_BOTTLE_PUZZLES,
  CONSTELLATION_NOTES,
  OBSERVATORY_CONSTELLATIONS,
  COCOA_INGREDIENTS,
  MEMORY_WEAVE_QUESTIONS,
  ORNAMENT_TYPES,
  MOOD_TAGS,
  TITLE_CATALOG,
} from '../data/christmasContent';

// 10개 챕터별 감성 애니메이션 일러스트 무대 헤더
function ChapterAnimatedStage({ chapterId, progressRatio = 0 }) {
  return (
    <div className="relative w-full h-32 sm:h-36 rounded-2xl overflow-hidden border border-slate-700/70 bg-gradient-to-b from-[#04091a] via-[#0c1936] to-[#13254a] mb-4">
      <style>{`
        @keyframes stageSnow {
          0% { transform: translateY(-10px); opacity: 0.2; }
          50% { opacity: 0.9; }
          100% { transform: translateY(140px); opacity: 0.1; }
        }
        @keyframes stagePulse {
          0%, 100% { transform: scale(1); opacity: 0.78; }
          50% { transform: scale(1.1); opacity: 1; }
        }
        @keyframes lanternRise {
          0% { transform: translateY(20px) scale(0.92); opacity: 0.75; }
          50% { transform: translateY(-8px) scale(1.03); opacity: 1; }
          100% { transform: translateY(20px) scale(0.92); opacity: 0.75; }
        }
      `}</style>

      {/* 배경 별빛 */}
      {[
        { top: '16%', left: '14%' },
        { top: '24%', left: '34%' },
        { top: '14%', left: '68%' },
        { top: '28%', left: '84%' },
        { top: '42%', left: '22%' },
      ].map((pos, idx) => (
        <span
          key={idx}
          style={{ top: pos.top, left: pos.left, animationDelay: `${idx * 0.4}s` }}
          className="absolute w-1 h-1 rounded-full bg-amber-100 animate-pulse"
        />
      ))}

      {/* 내리는 눈 입자 */}
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 7.3) % 100}%`,
            animation: `stageSnow ${3.2 + (i % 4) * 0.7}s linear infinite`,
            animationDelay: `${(i % 5) * 0.55}s`,
          }}
          className="absolute top-0 w-1.5 h-1.5 rounded-full bg-slate-100/70"
        />
      ))}

      {/* 챕터별 감성 오브젝트 실루엣 */}
      <div className="absolute inset-0 flex items-center justify-center">
        {chapterId === 1 && (
          <div
            style={{ animation: 'stagePulse 3s infinite ease-in-out' }}
            className="w-14 h-14 rounded-full bg-amber-500/15 border border-amber-300/60 flex items-center justify-center shadow-[0_0_28px_rgba(251,191,36,0.45)]"
          >
            <Clock className="w-7 h-7 text-amber-200" />
          </div>
        )}

        {chapterId === 2 && (
          <div className="flex flex-col items-center">
            <div
              style={{ animation: 'stagePulse 3s infinite ease-in-out' }}
              className="w-12 h-14 rounded-t-full bg-gradient-to-b from-red-500 to-red-800 border border-red-300/40 flex items-center justify-center shadow-[0_0_25px_rgba(239,68,68,0.5)]"
            >
              <Stamp className="w-6 h-6 text-amber-100" />
            </div>
            <div className="w-3 h-5 bg-slate-800" />
          </div>
        )}

        {chapterId === 3 && (
          <div
            style={{ animation: 'stagePulse 2.8s infinite ease-in-out' }}
            className="w-14 h-14 rounded-full bg-sky-400/20 border border-sky-200/60 flex items-center justify-center shadow-[0_0_28px_rgba(125,211,252,0.45)]"
          >
            <Snowflake className="w-7 h-7 text-sky-100" />
          </div>
        )}

        {chapterId === 4 && (
          <div
            style={{ animation: 'stagePulse 3s infinite ease-in-out' }}
            className="w-14 h-14 rounded-2xl bg-cyan-500/15 border border-cyan-300/50 flex items-center justify-center shadow-[0_0_26px_rgba(34,211,238,0.4)]"
          >
            <BookOpen className="w-7 h-7 text-cyan-200" />
          </div>
        )}

        {chapterId === 5 && (
          <div className="w-full h-full flex items-center justify-center relative">
            <div
              style={{ opacity: 0.25 + progressRatio * 0.65 }}
              className="absolute inset-x-6 top-4 h-14 rounded-full bg-gradient-to-r from-emerald-400/40 via-amber-200/40 to-sky-400/40 blur-xl transition-opacity duration-300"
            />
            <div className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-300/50 flex items-center justify-center relative z-10">
              <Music className="w-7 h-7 text-amber-200" />
            </div>
          </div>
        )}

        {chapterId === 6 && (
          <div
            style={{ animation: 'stagePulse 3s infinite ease-in-out' }}
            className="w-14 h-14 rounded-full bg-indigo-500/20 border border-amber-300/50 flex items-center justify-center shadow-[0_0_28px_rgba(251,191,36,0.4)]"
          >
            <Telescope className="w-7 h-7 text-amber-200" />
          </div>
        )}

        {chapterId === 7 && (
          <div
            style={{ animation: 'stagePulse 2.8s infinite ease-in-out' }}
            className="w-14 h-14 rounded-full bg-orange-500/20 border border-amber-300/50 flex items-center justify-center shadow-[0_0_28px_rgba(249,115,22,0.45)]"
          >
            <Coffee className="w-7 h-7 text-amber-200" />
          </div>
        )}

        {chapterId === 8 && (
          <div
            style={{ animation: 'lanternRise 4s infinite ease-in-out' }}
            className="w-11 h-14 rounded-xl bg-gradient-to-b from-amber-300 via-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_32px_rgba(251,191,36,0.75)]"
          >
            <Flame className="w-5 h-5 text-white" />
          </div>
        )}

        {chapterId === 9 && (
          <div
            style={{ animation: 'stagePulse 2.8s infinite ease-in-out' }}
            className="w-14 h-14 rounded-full bg-amber-500/20 border border-amber-300/60 flex items-center justify-center shadow-[0_0_28px_rgba(251,191,36,0.45)]"
          >
            <KeyRound className="w-7 h-7 text-amber-200" />
          </div>
        )}

        {chapterId === 10 && (
          <div
            style={{ animation: 'stagePulse 2.6s infinite ease-in-out' }}
            className="w-16 h-16 rounded-full bg-amber-400/20 border border-amber-300/60 flex items-center justify-center shadow-[0_0_40px_rgba(253,224,71,0.65)]"
          >
            <TreePine className="w-8 h-8 text-emerald-300" />
          </div>
        )}
      </div>

      <div className="absolute bottom-0 inset-x-0 h-5 bg-gradient-to-t from-slate-200/25 to-transparent" />
    </div>
  );
}

export default function StoryQuestModal({
  activeStoryModal,
  onCloseStory,
  onCompleteChapter,
  onPlayChime,
  onPlayNote,
  onSpawnLantern,
  onCreateOrnament,
  snowmanGear,
  onToggleSnowmanGear,
  isNightTime = true,
  secondsUntilNight = 0,
  discoveredConstellations = [],
  onStartTelescopeMission,
  playerNickname = '자정의 산책자',
  showEndingCard = false,
  onCloseEnding,
  playStats = {},
  onSelectTitle,
}) {
  const [step, setStep] = useState('dialogue'); // 'dialogue' | 'minigame'
  const [dialogueIdx, setDialogueIdx] = useState(0);

  // 제1장: 시계탑 자정 태엽 감기 상태
  const [clockStep, setClockStep] = useState(0);

  // 제2장: 편지 소인 분류 퍼즐 상태
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [stampedWrong, setStampedWrong] = useState(false);

  // 제3장: 눈사람 하얀에게 온기 건네기 상태
  const [selectedGift, setSelectedGift] = useState('hat');
  const [snowmanNote, setSnowmanNote] = useState('');

  // 제4장: 얼어붙은 개울 유리병 시구 이어 붙이기 상태
  const [bottleIdx, setBottleIdx] = useState(0);
  const [bottleWrong, setBottleWrong] = useState(false);

  // 제5장: 달빛 연못 별자리 악보 연주 (감성 별자리 하프)
  const [playedNoteCount, setPlayedNoteCount] = useState(0);
  const [noteHintText, setNoteHintText] = useState('');

  // 제7장: 겨울 골목 카페 따뜻한 코코아 끓이기
  const [addedIngredients, setAddedIngredients] = useState([]);

  // 제8장: 소원 정자 풍등 띄우기
  const [lanternWish, setLanternWish] = useState('');
  const [lanternLaunched, setLanternLaunched] = useState(false);

  // 제9장: 광장 벤치 기억의 열쇠 엮기
  const [memoryIdx, setMemoryIdx] = useState(0);
  const [memoryWrong, setMemoryWrong] = useState(false);

  // 제10장: 트리 피날레 오너먼트 작성
  const [finalOrnType, setFinalOrnType] = useState('gold');
  const [finalMood, setFinalMood] = useState('#수고했어올해도');
  const [finalMessage, setFinalMessage] = useState('');

  const chapter = activeStoryModal?.chapter || null;

  // 모달이 열릴 때마다 미니게임 로컬 상태 초기화
  useEffect(() => {
    if (!chapter) return;
    setStep('dialogue');
    setDialogueIdx(0);
    setClockStep(0);
    setPuzzleIdx(0);
    setStampedWrong(false);
    setSelectedGift('hat');
    setSnowmanNote('');
    setBottleIdx(0);
    setBottleWrong(false);
    setPlayedNoteCount(0);
    setNoteHintText('');
    setAddedIngredients([]);
    setLanternWish('');
    setLanternLaunched(false);
    setMemoryIdx(0);
    setMemoryWrong(false);
    setFinalOrnType('gold');
    setFinalMood('#수고했어올해도');
    setFinalMessage('');
  }, [chapter]);

  // 플레이 소요 시간 포맷팅 (엔딩 카드용)
  const formattedDuration = useMemo(() => {
    const start = playStats.startedAt || Date.now();
    const end = playStats.completedAt || Date.now();
    const totalSec = Math.max(1, Math.floor((end - start) / 1000));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    if (mins === 0) return `${secs}초`;
    return `${mins}분 ${secs}초`;
  }, [playStats]);

  // ==========================================
  // 엔딩 결과 및 '클리어' 칭호 수여 카드 (z-[60] 최상단 고정)
  // ==========================================
  if (showEndingCard) {
    const unlockedList = playStats.unlockedTitles || ['walker', 'clear'];
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <div className="w-full max-w-lg rounded-3xl bg-gradient-to-b from-[#111c36] via-[#0b1326] to-[#070c18] border border-amber-400/55 p-6 sm:p-8 shadow-[0_0_70px_rgba(251,191,36,0.28)] max-h-[92vh] overflow-y-auto">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-300/60 flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(251,191,36,0.45)]">
              <Award className="w-8 h-8 text-amber-300" />
            </div>
            <span className="text-xs tracking-widest text-amber-300/90 font-serif-kr mb-1">
              MIDNIGHT ALLEY · 10 CHAPTERS COMPLETED
            </span>
            <h2 className="text-2xl font-bold text-amber-50 font-serif-kr">
              열 개의 등불과 0시의 종소리를 깨웠습니다
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 font-serif-kr leading-relaxed">
              시계탑 정문부터 별빛 전망대, 겨울 골목과 중앙 트리까지 긴 여정을 걸어준{' '}
              <span className="text-amber-200 font-semibold">{playerNickname}</span>님 덕분에
              마을 전체에 따뜻한 성탄절 자정이 찾아왔습니다.
            </p>
          </div>

          {/* 플레이 요약 통계 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 text-center">
              <Clock className="w-4 h-4 text-sky-300 mx-auto mb-1" />
              <div className="text-[11px] text-slate-400">산책 시간</div>
              <div className="text-sm font-bold text-slate-100 mt-0.5">{formattedDuration}</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 text-center">
              <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <div className="text-[11px] text-slate-400">밝힌 등불</div>
              <div className="text-sm font-bold text-amber-200 mt-0.5">10 / 10 개</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 text-center">
              <Sparkles className="w-4 h-4 text-rose-400 mx-auto mb-1" />
              <div className="text-[11px] text-slate-400">건 오너먼트</div>
              <div className="text-sm font-bold text-slate-100 mt-0.5">
                {playStats.ornamentsHung || 1} 개
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 text-center">
              <Heart className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <div className="text-[11px] text-slate-400">나눈 온기</div>
              <div className="text-sm font-bold text-slate-100 mt-0.5">
                {(playStats.chatsSent || 0) + (playStats.snowmanInteractions || 0) + 10} 회
              </div>
            </div>
          </div>

          {/* 획득 칭호 선택 (클리어 칭호 포함) */}
          <div className="mb-6">
            <div className="text-xs font-semibold text-amber-200 mb-2 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>획득한 칭호 (캐릭터 머리 위에 표시됩니다)</span>
            </div>
            <div className="space-y-2">
              {unlockedList.map((titleKey) => {
                const meta = TITLE_CATALOG[titleKey];
                if (!meta) return null;
                const isEquipped = playStats.activeTitle === meta.label;
                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => {
                      onPlayChime?.('click');
                      onSelectTitle?.(meta.label);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition ${
                      isEquipped
                        ? 'bg-amber-500/15 border-amber-400/70'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-amber-100 font-serif-kr">
                        [{meta.label}]
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{meta.desc}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
                        isEquipped
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isEquipped ? '착용 중' : '선택'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onPlayChime?.('page');
              onCloseEnding?.();
            }}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-lg transition"
          >
            칭호를 달고 0시의 광장으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (!chapter) return null;

  const currentDialogue = chapter.dialogues[dialogueIdx] || chapter.dialogues[0];
  const isLastDialogue = dialogueIdx >= chapter.dialogues.length - 1;

  // 제1장: 시계탑 태엽 돌리기 ('드르륵-찰칵' 라쳇 소리)
  const handleTurnClock = () => {
    onPlayChime?.('clock');
    const next = clockStep + 1;
    setClockStep(next);
    if (next >= 3) {
      setTimeout(() => {
        onCompleteChapter?.({ chapterId: chapter.id });
      }, 650);
    }
  };

  // 제2장: 편지 소인 선택 ('쿵, 탁!' 도장 찍는 소리)
  const handleSelectStamp = (optionId) => {
    const puzzle = LETTER_SORT_PUZZLES[puzzleIdx];
    if (!puzzle) return;

    if (optionId === puzzle.correctId) {
      onPlayChime?.('stamp');
      setStampedWrong(false);
      if (puzzleIdx + 1 >= LETTER_SORT_PUZZLES.length) {
        setTimeout(() => {
          onCompleteChapter?.({ chapterId: chapter.id });
        }, 450);
      } else {
        setPuzzleIdx((prev) => prev + 1);
      }
    } else {
      onPlayChime?.('paper');
      setStampedWrong(true);
    }
  };

  // 제3장: 눈사람 하얀에게 방한 소품과 다정한 인사 건네기 ('스윽' 털실·직물 마찰 소리)
  const handleWarmSnowman = (e) => {
    e.preventDefault();
    onPlayChime?.('cloth');
    if (snowmanGear && !snowmanGear[selectedGift]) {
      onToggleSnowmanGear?.(selectedGift);
    }
    onCompleteChapter?.({ chapterId: chapter.id });
  };

  // 제4장: 얼어붙은 개울 유리병 시구 이어 붙이기 ('바스락-사락' 종이 편지 소리)
  const handleSelectBottleVerse = (optionId) => {
    const puzzle = CREEK_BOTTLE_PUZZLES[bottleIdx];
    if (!puzzle) return;

    if (optionId === puzzle.correctId) {
      onPlayChime?.('paper');
      setBottleWrong(false);
      if (bottleIdx + 1 >= CREEK_BOTTLE_PUZZLES.length) {
        setTimeout(() => {
          onCompleteChapter?.({ chapterId: chapter.id });
        }, 450);
      } else {
        setBottleIdx((prev) => prev + 1);
      }
    } else {
      onPlayChime?.('paper');
      setBottleWrong(true);
    }
  };

  // 제5장: 달빛 연못 별자리 악보 음표 터치 (순서대로 0 -> 4, 별자리 하프 연주)
  const handleTouchStarNote = (note) => {
    if (note.id === playedNoteCount) {
      onPlayNote?.(note.freq);
      setNoteHintText('');
      const nextCount = playedNoteCount + 1;
      setPlayedNoteCount(nextCount);
      if (nextCount >= CONSTELLATION_NOTES.length) {
        setTimeout(() => {
          onCompleteChapter?.({ chapterId: chapter.id });
        }, 750);
      }
    } else if (note.id > playedNoteCount) {
      onPlayChime?.('click');
      setNoteHintText(
        `금빛 실선이 가리키는 '${CONSTELLATION_NOTES[playedNoteCount].name}' 별빛부터 먼저 어루만져 주세요.`
      );
    }
  };

  // 제7장: 겨울 골목 카페 따뜻한 코코아 끓이기 ('달그락' 찻숟가락 & 재료 소리)
  const handleAddCocoaIngredient = (ingId) => {
    if (addedIngredients.includes(ingId)) return;
    onPlayChime?.('cocoa');
    const next = [...addedIngredients, ingId];
    setAddedIngredients(next);
    if (next.length >= COCOA_INGREDIENTS.length) {
      setTimeout(() => {
        onCompleteChapter?.({ chapterId: chapter.id });
      }, 650);
    }
  };

  // 제8장: 소원 정자 풍등 띄우기 ('화르륵' 불꽃 점화 및 상승 바람 소리)
  const handleLaunchStoryLantern = (e) => {
    e.preventDefault();
    if (lanternLaunched) return;
    const cleanWish = lanternWish.trim();
    setLanternLaunched(true);
    onPlayChime?.('lantern');
    onSpawnLantern?.({
      text: cleanWish,
      x: 14.5,
      y: 1.35,
      z: -13.5,
    });
    setTimeout(() => {
      onCompleteChapter?.({ chapterId: chapter.id, wishText: cleanWish });
    }, 950);
  };

  // 제9장: 광장 벤치 기억의 열쇠 문장 완성 ('사락' 수첩 책장 넘기기)
  const handleAnswerMemory = (optionId) => {
    const q = MEMORY_WEAVE_QUESTIONS[memoryIdx];
    if (!q) return;
    if (optionId === q.correctId) {
      onPlayChime?.('page');
      setMemoryWrong(false);
      if (memoryIdx + 1 >= MEMORY_WEAVE_QUESTIONS.length) {
        setTimeout(() => {
          onCompleteChapter?.({ chapterId: chapter.id });
        }, 450);
      } else {
        setMemoryIdx((prev) => prev + 1);
      }
    } else {
      onPlayChime?.('click');
      setMemoryWrong(true);
    }
  };

  // 제10장: 트리 피날레 오너먼트 걸기 ('챙-' 유리구슬 공명 -> 0시의 종소리)
  const handleFinishFinale = (e) => {
    e.preventDefault();
    const content =
      finalMessage.trim() ||
      '열 개의 등불을 지나 0시의 트리에 조용한 빛 하나를 남깁니다. 메리 크리스마스.';
    onCreateOrnament?.({
      nickname: playerNickname,
      type: finalOrnType,
      mood: finalMood,
      content,
    });
    onCompleteChapter?.({ chapterId: chapter.id });
  };

  const clockMinuteLabels = ['11 : 58 PM', '11 : 59 PM', '12 : 00 AM · 자정'];
  const clockMinuteAngles = [-12, -6, 0];
  const allConstellationsObserved =
    discoveredConstellations.length >= OBSERVATORY_CONSTELLATIONS.length;

  return (
    <div
      onClick={onCloseStory}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0a1224]/95 border border-amber-400/40 p-5 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-200">
              {chapter.code}
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-100 font-serif-kr">
              {chapter.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCloseStory}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 감성 애니메이션 무대 */}
        <ChapterAnimatedStage
          chapterId={chapter.id}
          progressRatio={
            chapter.id === 5
              ? playedNoteCount / CONSTELLATION_NOTES.length
              : step === 'minigame'
              ? 0.85
              : 0.35
          }
        />

        {/* STEP 1: NPC 대화 컷신 (넘길 때마다 현실 종이 책장 '사락~' 소리) */}
        {step === 'dialogue' && (
          <div>
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 mb-4 min-h-[124px] flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-amber-300 mb-1.5 font-serif-kr">
                  {currentDialogue.speaker}
                </div>
                <p className="text-sm sm:text-base text-slate-100 font-serif-kr leading-relaxed">
                  “{currentDialogue.text}”
                </p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span>
                  이야기 {dialogueIdx + 1} / {chapter.dialogues.length}
                </span>
                <div className="flex gap-1">
                  {chapter.dialogues.map((_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-1.5 rounded-full ${
                        i <= dialogueIdx ? 'bg-amber-400' : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              {!isLastDialogue ? (
                <button
                  type="button"
                  onClick={() => {
                    onPlayChime?.('page');
                    setDialogueIdx((i) => i + 1);
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-100 text-xs sm:text-sm font-medium transition"
                >
                  <span>다음 이야기</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onPlayChime?.('page');
                    setStep('minigame');
                  }}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 text-xs sm:text-sm font-bold shadow-lg transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>등불 밝히기 체험 시작</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2-1: 제1장 - 멈춰 선 0시의 시계탑 태엽 감기 */}
        {step === 'minigame' && chapter.miniGameType === 'clocktower-tune' && (
          <div className="text-center">
            <p className="text-xs sm:text-sm text-slate-300 font-serif-kr mb-4">
              황동 태엽을 세 번 감아 얼어붙은 분침을 <span className="text-amber-300 font-semibold">12:00 자정</span>으로 이끌어 주세요.
            </p>

            <div className="w-32 h-32 mx-auto rounded-full bg-slate-900 border-4 border-amber-400/60 flex items-center justify-center relative shadow-[0_0_30px_rgba(251,191,36,0.2)] mb-3">
              <div className="absolute bottom-1/2 left-1/2 w-1.5 h-8 bg-amber-300 rounded-full -translate-x-1/2 origin-bottom" />
              <div
                style={{
                  transform: `translateX(-50%) rotate(${clockMinuteAngles[Math.min(clockStep, 2)]}deg)`,
                }}
                className="absolute bottom-1/2 left-1/2 w-1 h-11 bg-rose-400 rounded-full origin-bottom transition-transform duration-500"
              />
              <div className="w-3 h-3 rounded-full bg-amber-200 z-10" />
            </div>

            <div className="text-sm font-mono font-bold text-amber-200 mb-4">
              {clockMinuteLabels[Math.min(clockStep, 2)]}
            </div>

            <button
              type="button"
              disabled={clockStep >= 3}
              onClick={handleTurnClock}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-lg active:scale-95 transition"
            >
              {clockStep >= 3 ? '0시의 종소리가 울려 퍼집니다...' : `시계탑 태엽 감기 (${clockStep} / 3)`}
            </button>
          </div>
        )}

        {/* STEP 2-2: 제2장 - 우체통 편지 소인 찍기 */}
        {step === 'minigame' && chapter.miniGameType === 'letter-sort' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>주소 없는 편지 소인 찍기</span>
              <span className="text-amber-300 font-semibold">
                {puzzleIdx + 1} / {LETTER_SORT_PUZZLES.length} 통
              </span>
            </div>

            <div className="rounded-2xl bg-amber-950/25 border border-amber-400/30 p-4 mb-4">
              <p className="text-sm sm:text-base text-amber-50 font-serif-kr leading-relaxed">
                {LETTER_SORT_PUZZLES[puzzleIdx].excerpt}
              </p>
            </div>

            {stampedWrong && (
              <p className="text-xs text-rose-300 mb-2.5 font-serif-kr">
                편지의 온도와 조금 다른 소인이에요. 문장의 마음을 다시 한 번 읽어보세요.
              </p>
            )}

            <div className="space-y-2">
              {LETTER_SORT_PUZZLES[puzzleIdx].options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectStamp(opt.id)}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/60 text-left text-xs sm:text-sm text-slate-100 transition"
                >
                  <span className="font-serif-kr">{opt.label}</span>
                  <Stamp className="w-4 h-4 text-amber-300" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2-3: 제3장 - 눈사람 하얀에게 방한 소품과 다정한 인사 건네기 */}
        {step === 'minigame' && chapter.miniGameType === 'snowman-warmth' && (
          <form onSubmit={handleWarmSnowman}>
            <p className="text-xs sm:text-sm text-slate-300 font-serif-kr mb-3">
              눈사람 하얀에게 건네줄 겨울 소품을 고르고 다정한 인사를 남겨주세요.
            </p>

            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { id: 'hat', label: '낡은 실크모자' },
                { id: 'bird', label: '작은 겨울새' },
                { id: 'lantern', label: '호박빛 등불' },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    onPlayChime?.('cloth');
                    setSelectedGift(g.id);
                  }}
                  className={`p-2.5 rounded-2xl border text-xs font-medium transition ${
                    selectedGift === g.id
                      ? 'bg-sky-500/20 border-sky-300 text-sky-100'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              maxLength={40}
              required
              value={snowmanNote}
              onChange={(e) => setSnowmanNote(e.target.value)}
              placeholder="예: 하얀아, 너의 첫겨울이 외롭지 않게 내가 곁에 있을게"
              className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 font-serif-kr focus:outline-none focus:border-sky-400 mb-4"
            />

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-bold text-sm shadow-lg transition"
            >
              눈사람 하얀에게 온기 전하기
            </button>
          </form>
        )}

        {/* STEP 2-4: 제4장 - 얼어붙은 개울 유리병 편지 시구 이어 붙이기 */}
        {step === 'minigame' && chapter.miniGameType === 'bottle-puzzle' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>얼음 틈 유리병 속 겨울 시 완성하기</span>
              <span className="text-cyan-300 font-semibold">
                {bottleIdx + 1} / {CREEK_BOTTLE_PUZZLES.length} 병
              </span>
            </div>

            <div className="rounded-2xl bg-cyan-950/30 border border-cyan-400/35 p-4 mb-4">
              <p className="text-sm sm:text-base text-cyan-50 font-serif-kr leading-relaxed">
                “{CREEK_BOTTLE_PUZZLES[bottleIdx].verseStart} …”
              </p>
            </div>

            {bottleWrong && (
              <p className="text-xs text-rose-300 mb-2.5 font-serif-kr">
                앞 구절의 따뜻한 여운과 이어지는 시구를 다시 골라보세요.
              </p>
            )}

            <div className="space-y-2">
              {CREEK_BOTTLE_PUZZLES[bottleIdx].options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectBottleVerse(opt.id)}
                  className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-400/60 text-left text-xs sm:text-sm text-slate-100 font-serif-kr transition"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2-5: 제5장 - 달빛 연못 별자리 악보 연주 (감성 별자리 하프) */}
        {step === 'minigame' && chapter.miniGameType === 'constellation-harp' && (
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-300 font-serif-kr">
                얼음 수면 위의 별빛 음표를 차례로 어루만져 주세요
              </span>
              <span className="text-amber-300 font-semibold">
                {playedNoteCount} / {CONSTELLATION_NOTES.length} 별
              </span>
            </div>

            <div className="relative w-full h-44 rounded-2xl bg-gradient-to-b from-[#061126] to-[#0d2242] border border-sky-400/35 overflow-hidden mb-3">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                {CONSTELLATION_NOTES.map((note, idx) => {
                  if (idx === 0 || idx >= playedNoteCount) return null;
                  const prev = CONSTELLATION_NOTES[idx - 1];
                  return (
                    <line
                      key={`line-${idx}`}
                      x1={prev.x}
                      y1={prev.y}
                      x2={note.x}
                      y2={note.y}
                      stroke="#fbbf24"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  );
                })}
                {playedNoteCount > 0 && playedNoteCount < CONSTELLATION_NOTES.length && (
                  <line
                    x1={CONSTELLATION_NOTES[playedNoteCount - 1].x}
                    y1={CONSTELLATION_NOTES[playedNoteCount - 1].y}
                    x2={CONSTELLATION_NOTES[playedNoteCount].x}
                    y2={CONSTELLATION_NOTES[playedNoteCount].y}
                    stroke="#7dd3fc"
                    strokeWidth="0.6"
                    strokeDasharray="2 2"
                  />
                )}
              </svg>

              {CONSTELLATION_NOTES.map((note) => {
                const isDone = note.id < playedNoteCount;
                const isNext = note.id === playedNoteCount;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => handleTouchStarNote(note)}
                    style={{ left: `${note.x}%`, top: `${note.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-transform ${
                      isNext ? 'scale-110' : ''
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                        isDone
                          ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.9)]'
                          : isNext
                          ? 'bg-sky-400/30 border-amber-300 text-amber-200 animate-pulse shadow-[0_0_16px_rgba(253,224,71,0.65)]'
                          : 'bg-slate-900/80 border-slate-600 text-slate-400'
                      }`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </span>
                    <span className="mt-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-950/75 text-amber-100 whitespace-nowrap font-serif-kr">
                      {note.id + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-[36px] rounded-xl bg-slate-900/80 border border-slate-800 px-3 py-2 text-center text-xs sm:text-sm text-amber-100 font-serif-kr">
              {playedNoteCount > 0
                ? `“${CONSTELLATION_NOTES.slice(0, playedNoteCount)
                    .map((n) => n.lyric)
                    .join(' ')}”`
                : '첫 번째 반짝이는 별빛 음표를 눌러 연주를 시작하세요.'}
            </div>

            {noteHintText && (
              <p className="mt-2 text-xs text-amber-300 text-center font-serif-kr">{noteHintText}</p>
            )}
          </div>
        )}

        {/* STEP 2-6: 제6장 - 북서쪽 별빛 전망대 실제 3D 밤하늘 망원경 관측 미션 */}
        {step === 'minigame' && chapter.miniGameType === 'telescope-stars' && (
          <div>
            {!isNightTime ? (
              <div className="rounded-2xl bg-sky-950/35 border border-sky-400/40 p-4 text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200 mb-1.5">
                  <Sun className="w-4 h-4 text-amber-300" />
                  <span>지금은 햇살이 비추는 낮 시간입니다</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 font-serif-kr leading-relaxed mb-3">
                  밤하늘의 세 별자리는 해질녘 노을이 지고 어두운 밤이 찾아왔을 때만 모습을 드러냅니다.
                  전망대에서 겨울 마을의 낮 풍경을 감상하며 밤이 오기를 기다려 주세요.
                </p>
                {secondsUntilNight > 0 && (
                  <div className="inline-block px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700 text-xs font-mono text-amber-300">
                    밤하늘 개방까지 약 {secondsUntilNight}초 남음
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-xs sm:text-sm text-slate-300 font-serif-kr leading-relaxed mb-3">
                  황동 망원경 접안렌즈에 눈을 대고 실제 3D 밤하늘을 둘러보며 아래{' '}
                  <strong className="text-amber-200">세 개의 겨울 별자리</strong>를 모두 찾아 관측 일지에 기록해 주세요.
                </p>

                <div className="space-y-2 mb-4">
                  {OBSERVATORY_CONSTELLATIONS.map((c) => {
                    const done = discoveredConstellations.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        className={`flex items-center justify-between p-3 rounded-2xl border text-xs ${
                          done
                            ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                            : 'bg-slate-900/85 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div>
                          <div
                            style={{ color: c.starColor }}
                            className="font-bold font-serif-kr text-xs sm:text-sm"
                          >
                            ✦ {c.name}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {c.directionHint}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ml-2 ${
                            done
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {done ? '관측 완료 ✓' : '미관측'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {allConstellationsObserved ? (
                  <button
                    type="button"
                    onClick={() => onCompleteChapter?.({ chapterId: chapter.id })}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-sm shadow-lg transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>관측 일지 제출하고 여섯 번째 등불 밝히기</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onPlayChime?.('telescope');
                      onStartTelescopeMission?.();
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-lg transition"
                  >
                    <Eye className="w-4 h-4" />
                    <span>황동 망원경 접안렌즈 들여다보기</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* STEP 2-7: 제7장 - 겨울 골목 카페 따뜻한 코코아 끓이기 */}
        {step === 'minigame' && chapter.miniGameType === 'cocoa-brew' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>네 가지 온기 재료를 잔에 담아주세요</span>
              <span className="text-amber-300 font-semibold">
                {addedIngredients.length} / {COCOA_INGREDIENTS.length} 완료
              </span>
            </div>

            <div className="space-y-2">
              {COCOA_INGREDIENTS.map((ing) => {
                const added = addedIngredients.includes(ing.id);
                return (
                  <button
                    key={ing.id}
                    type="button"
                    disabled={added}
                    onClick={() => handleAddCocoaIngredient(ing.id)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition ${
                      added
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold font-serif-kr">{ing.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{ing.desc}</div>
                    </div>
                    <span className="text-xs font-semibold text-amber-300 shrink-0 ml-2">
                      {added ? '담김 ✓' : '+ 넣기'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2-8: 제8장 - 소원 정자 3D 풍등 띄우기 */}
        {step === 'minigame' && chapter.miniGameType === 'lantern-release' && (
          <form onSubmit={handleLaunchStoryLantern}>
            <p className="text-xs sm:text-sm text-slate-300 font-serif-kr leading-relaxed mb-3">
              올해 마음속에 쌓아두었던 무거운 생각이나 조용한 소망 한 줄을 적으면,
              3D 풍등이 밤하늘 위로 떠올라 모든 산책자의 하늘 위에서 약 10초 동안 빛납니다.
            </p>
            <input
              type="text"
              maxLength={32}
              required
              value={lanternWish}
              onChange={(e) => setLanternWish(e.target.value)}
              placeholder="예: 내년엔 나 자신에게 조금 더 다정해지기를"
              className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-amber-50 placeholder-slate-500 font-serif-kr focus:outline-none focus:border-amber-400 mb-4"
            />
            <button
              type="submit"
              disabled={lanternLaunched}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-lg transition"
            >
              <Wind className="w-4 h-4" />
              <span>{lanternLaunched ? '풍등이 밤하늘로 떠오르는 중...' : '3D 밤하늘로 풍등 띄우기'}</span>
            </button>
          </form>
        )}

        {/* STEP 2-9: 제9장 - 광장 벤치 기억의 열쇠 엮기 */}
        {step === 'minigame' && chapter.miniGameType === 'memory-weave' && (
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>지금까지 걸어온 골목의 기억 되새기기</span>
              <span className="text-amber-300 font-semibold">
                {memoryIdx + 1} / {MEMORY_WEAVE_QUESTIONS.length} 조각
              </span>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-amber-400/30 p-4 mb-4">
              <p className="text-sm text-amber-50 font-serif-kr leading-relaxed">
                {MEMORY_WEAVE_QUESTIONS[memoryIdx].prompt}
              </p>
            </div>

            {memoryWrong && (
              <p className="text-xs text-rose-300 mb-2.5 font-serif-kr">
                걸어왔던 길의 이야기를 천천히 다시 떠올려 보세요.
              </p>
            )}

            <div className="space-y-2">
              {MEMORY_WEAVE_QUESTIONS[memoryIdx].options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleAnswerMemory(opt.id)}
                  className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400/60 text-left text-xs sm:text-sm text-slate-100 font-serif-kr transition"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2-10: 제10장 피날레 - 0시의 트리에 마지막 유리구슬 걸기 */}
        {step === 'minigame' && chapter.miniGameType === 'tree-finale' && (
          <form onSubmit={handleFinishFinale}>
            <p className="text-xs sm:text-sm text-slate-300 font-serif-kr mb-3">
              마지막 열 번째 등불을 밝힐 당신만의 유리 오너먼트를 골라 트리에 걸어주세요.
            </p>

            <div className="grid grid-cols-3 gap-2 mb-3">
              {ORNAMENT_TYPES.map((orn) => (
                <button
                  key={orn.id}
                  type="button"
                  onClick={() => {
                    onPlayChime?.('glass');
                    setFinalOrnType(orn.id);
                  }}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left text-xs transition ${
                    finalOrnType === orn.id
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: orn.color }}
                  />
                  <span className="truncate">{orn.name}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {MOOD_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFinalMood(tag)}
                  className={`px-2.5 py-1 rounded-full text-[11px] transition ${
                    finalMood === tag
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              maxLength={180}
              value={finalMessage}
              onChange={(e) => setFinalMessage(e.target.value)}
              placeholder="열 개의 등불을 지나 0시의 트리에 남기고 싶은 오늘 밤의 한 줄..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-slate-100 placeholder-slate-500 font-serif-kr focus:outline-none focus:border-amber-400 resize-none mb-4"
            />

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-sm shadow-lg transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>트리 점등식 완성하고 「클리어」 칭호 받기</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}