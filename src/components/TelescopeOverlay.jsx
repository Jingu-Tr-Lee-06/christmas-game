import React from 'react';
import {
  X,
  Telescope,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  Sparkles,
  Compass,
  Sun,
  Star,
} from 'lucide-react';
import { OBSERVATORY_CONSTELLATIONS } from '../data/christmasContent';

export default function TelescopeOverlay({
  visible = false,
  isMissionMode = false,
  isNightTime = true,
  aimedConstellationId = null,
  discoveredIds = [],
  skyGuideHint = null, // { targetId, targetName, directionText }
  zoomLevel = 2.0,
  onChangeZoom,
  onRecordConstellation,
  onClose,
  onPlayChime,
}) {
  if (!visible) return null;

  const aimedMeta =
    OBSERVATORY_CONSTELLATIONS.find((c) => c.id === aimedConstellationId) || null;
  const isAlreadyRecorded = aimedMeta ? discoveredIds.includes(aimedMeta.id) : false;
  const totalCount = OBSERVATORY_CONSTELLATIONS.length;
  const recordedCount = discoveredIds.length;
  const allRecorded = recordedCount >= totalCount;

  const handleZoomStep = (delta) => {
    onPlayChime?.('telescope');
    const next = Math.max(1.4, Math.min(3.2, +(zoomLevel + delta).toFixed(1)));
    onChangeZoom?.(next);
  };

  const handleCapture = () => {
    if (!aimedMeta || !isNightTime || isAlreadyRecorded) return;
    onPlayChime?.('paper');
    onRecordConstellation?.(aimedMeta.id);
  };

  return (
    <div className="fixed inset-0 z-40 pointer-events-none select-none overflow-hidden">
      {/* 1. 황동 망원경 원형 접안렌즈 비네팅 마스크 (드래그는 3D 캔버스로 통과) */}
      <div
        style={{
          background:
            'radial-gradient(circle at center, transparent 36%, rgba(2, 6, 18, 0.72) 54%, rgba(2, 4, 12, 0.96) 72%)',
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* 2. 중앙 광학 조준 렌즈 링 & 눈금 레티클 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className={`relative w-[74vmin] h-[74vmin] max-w-[540px] max-h-[540px] rounded-full border-2 transition-all duration-300 ${
            aimedMeta && isNightTime
              ? 'border-amber-300/85 shadow-[0_0_45px_rgba(251,191,36,0.35),inset_0_0_35px_rgba(251,191,36,0.18)]'
              : 'border-amber-500/40 shadow-[inset_0_0_40px_rgba(0,0,0,0.85)]'
          }`}
        >
          {/* 바깥 황동 눈금 장식 링 */}
          <div className="absolute inset-2 rounded-full border border-dashed border-amber-300/25" />

          {/* 동서남북 미세 눈금 */}
          <span className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] font-mono text-amber-200/70">
            N · ZENITH
          </span>
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] font-mono text-amber-200/50">
            HORIZON
          </span>
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-amber-200/50">
            W
          </span>
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-amber-200/50">
            E
          </span>

          {/* 중앙 십자 조준점 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`w-12 h-12 rounded-full border transition-all duration-200 flex items-center justify-center ${
                aimedMeta && isNightTime
                  ? 'scale-110 border-amber-300 bg-amber-400/10'
                  : 'border-amber-200/35'
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  aimedMeta && isNightTime ? 'bg-amber-300 animate-ping' : 'bg-amber-200/60'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. 상단 상태 바: 관측 현황 & 망원경에서 눈 떼기 버튼 */}
      <div className="pointer-events-auto fixed top-4 inset-x-4 sm:inset-x-6 flex items-center justify-between gap-2 z-50">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-950/88 border border-amber-400/45 backdrop-blur-md text-xs text-amber-100 shadow-xl">
            <Telescope className="w-4 h-4 text-amber-300" />
            <span className="font-serif-kr font-bold">
              {isMissionMode ? '제6장 · 황동 망원경 별자리 관측' : '별빛 전망대 황동 망원경'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-200 font-mono text-[11px]">
              {recordedCount} / {totalCount} 관측
            </span>
          </div>

          {/* 3개 별자리 관측 배지 */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-950/80 border border-slate-800 backdrop-blur-md text-[11px]">
            {OBSERVATORY_CONSTELLATIONS.map((c) => {
              const done = discoveredIds.includes(c.id);
              return (
                <span
                  key={c.id}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                    done
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                      : 'bg-slate-900 text-slate-500'
                  }`}
                >
                  <Star className="w-2.5 h-2.5 fill-current" />
                  <span>{c.name.split(' ')[1] || c.name}</span>
                </span>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onPlayChime?.('telescope');
            onClose?.();
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-950/90 hover:bg-slate-900 border border-slate-700/80 backdrop-blur-md text-xs text-slate-200 shadow-xl transition"
        >
          <X className="w-4 h-4 text-amber-300" />
          <span>망원경에서 눈 떼기</span>
        </button>
      </div>

      {/* 4. 낮 시간대 경고 배너 (밤에만 별자리를 볼 수 있음) */}
      {!isNightTime && (
        <div className="pointer-events-auto fixed top-20 inset-x-0 flex justify-center px-4 z-50">
          <div className="max-w-md px-4 py-3 rounded-2xl bg-slate-950/92 border border-sky-400/50 backdrop-blur-md text-center shadow-2xl">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-200 mb-1">
              <Sun className="w-4 h-4 text-amber-300" />
              <span>지금은 햇살이 비추는 낮 시간입니다</span>
            </div>
            <p className="text-xs text-slate-300 font-serif-kr leading-relaxed">
              별자리는 어두운 밤하늘이 열렸을 때만 모습을 드러냅니다. 잠시 후 해질녘 노을이 지고
              자정의 밤이 찾아오면 다시 망원경을 들여다보세요.
            </p>
          </div>
        </div>
      )}

      {/* 5. 미관측 별자리 방향 안내 칩 (밤 시간 & 아직 조준 전일 때) */}
      {isNightTime && !aimedMeta && !allRecorded && skyGuideHint && (
        <div className="pointer-events-none fixed top-20 inset-x-0 flex justify-center px-4 z-40">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-slate-700/75 backdrop-blur-md text-xs text-slate-200 shadow-lg">
            <Compass className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span className="font-serif-kr">
              다음 별자리 방향: <strong className="text-amber-200">{skyGuideHint.directionText}</strong>
            </span>
          </div>
        </div>
      )}

      {/* 6. 조준 완료 시 하단 별자리 해설 및 관측 기록 카드 */}
      {isNightTime && aimedMeta && (
        <div className="pointer-events-auto fixed bottom-20 inset-x-0 flex justify-center px-4 z-50">
          <div className="w-full max-w-md rounded-3xl bg-slate-950/92 border border-amber-400/60 backdrop-blur-xl p-4 sm:p-5 shadow-[0_12px_40px_rgba(0,0,0,0.85)] text-center">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-amber-300 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>별자리 포착 완료</span>
            </div>
            <h3
              style={{ color: aimedMeta.starColor }}
              className="text-base sm:text-lg font-bold font-serif-kr mb-1.5"
            >
              ✦ {aimedMeta.name} ✦
            </h3>
            <p className="text-xs text-slate-300 font-serif-kr leading-relaxed mb-3.5">
              {aimedMeta.lore}
            </p>

            {isAlreadyRecorded ? (
              <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-200 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>관측 일지에 기록된 별자리입니다</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCapture}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg transition"
              >
                관측 일지에 이 별자리 기록하기 ({recordedCount + 1} / {totalCount})
              </button>
            )}
          </div>
        </div>
      )}

      {/* 7. 하단 광학 배율 조절 및 조작 안내 바 */}
      <div className="pointer-events-auto fixed bottom-4 inset-x-4 flex flex-col sm:flex-row items-center justify-between gap-2 z-50">
        <div className="px-3 py-1.5 rounded-full bg-slate-950/80 border border-slate-800 backdrop-blur-md text-[11px] text-slate-300">
          화면 드래그 또는 <strong className="text-amber-200 font-mono">WASD / 방향키</strong>로 밤하늘 탐색 · <strong className="text-amber-200 font-mono">ESC</strong> 종료
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-slate-950/85 border border-slate-700/75 backdrop-blur-md text-xs text-amber-100 shadow-lg">
          <button
            type="button"
            onClick={() => handleZoomStep(-0.3)}
            aria-label="배율 축소"
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 font-mono text-[11px] text-amber-300">
            배율 {zoomLevel.toFixed(1)}x
          </span>
          <button
            type="button"
            onClick={() => handleZoomStep(0.3)}
            aria-label="배율 확대"
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}