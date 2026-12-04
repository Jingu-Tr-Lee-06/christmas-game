import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { LANDMARK_DEFINITIONS } from '../data/christmasContent';

const MAX_RADIUS = 44;

export default function MobileControls({
  visible = false,
  inputRef,
  nearestTarget = null,
  onInteractTarget,
}) {
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const baseRef = useRef(null);
  const joyPointerIdRef = useRef(null);

  // 조이스틱 비활성화/숨김 시 이동 벡터 즉시 초기화
  useEffect(() => {
    if (!visible && inputRef?.current) {
      joyPointerIdRef.current = null;
      setIsDragging(false);
      setKnobOffset({ x: 0, y: 0 });
      inputRef.current.joyX = 0;
      inputRef.current.joyY = 0;
      inputRef.current.isJoystickActive = false;
    }
  }, [visible, inputRef]);

  if (!visible) return null;

  const updateJoystickFromClient = (clientX, clientY) => {
    const baseEl = baseRef.current;
    if (!baseEl || !inputRef?.current) return;

    const rect = baseEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rawDx = clientX - centerX;
    const rawDy = clientY - centerY;
    const dist = Math.hypot(rawDx, rawDy);

    const clampedDist = Math.min(MAX_RADIUS, dist);
    const angle = Math.atan2(rawDy, rawDx);

    const clampedX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const clampedY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

    setKnobOffset({ x: clampedX, y: clampedY });
    inputRef.current.joyX = clampedX / MAX_RADIUS;
    inputRef.current.joyY = clampedY / MAX_RADIUS;
    inputRef.current.isJoystickActive = true;
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setIsDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    if (inputRef?.current) {
      inputRef.current.joyX = 0;
      inputRef.current.joyY = 0;
      inputRef.current.isJoystickActive = false;
    }
  };

  const handleJoyPointerDown = (e) => {
    e.stopPropagation();
    if (joyPointerIdRef.current !== null) return;
    joyPointerIdRef.current = e.pointerId;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // 일부 브라우저 예외 무시
    }
    updateJoystickFromClient(e.clientX, e.clientY);
  };

  const handleJoyPointerMove = (e) => {
    if (joyPointerIdRef.current === null || e.pointerId !== joyPointerIdRef.current) {
      return;
    }
    e.stopPropagation();
    updateJoystickFromClient(e.clientX, e.clientY);
  };

  const handleJoyPointerUp = (e) => {
    if (joyPointerIdRef.current === null || e.pointerId !== joyPointerIdRef.current) {
      return;
    }
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // 무시
    }
    resetJoystick();
  };

  const nearMeta = LANDMARK_DEFINITIONS.find((lm) => lm.id === nearestTarget);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* ========================================== */}
      {/* 1. 좌측 하단: 이동 전용 가상 조이스틱 (시야 고정) */}
      {/* ========================================== */}
      <div className="absolute left-5 bottom-24 sm:left-7 sm:bottom-24 flex flex-col items-center gap-2 pointer-events-auto touch-none">
        <div
          ref={baseRef}
          onPointerDown={handleJoyPointerDown}
          onPointerMove={handleJoyPointerMove}
          onPointerUp={handleJoyPointerUp}
          onPointerCancel={handleJoyPointerUp}
          className={`relative w-28 h-28 rounded-full bg-slate-950/75 border backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.65)] flex items-center justify-center transition-colors ${
            isDragging ? 'border-amber-400/70' : 'border-slate-700/75'
          }`}
        >
          {/* 내부 방향 점선 가이드 */}
          <div className="absolute inset-3.5 rounded-full border border-dashed border-slate-700/70 pointer-events-none" />
          <span className="absolute top-2 text-[9px] font-mono text-slate-400 pointer-events-none">
            W
          </span>
          <span className="absolute bottom-2 text-[9px] font-mono text-slate-400 pointer-events-none">
            S
          </span>
          <span className="absolute left-2.5 text-[9px] font-mono text-slate-400 pointer-events-none">
            A
          </span>
          <span className="absolute right-2.5 text-[9px] font-mono text-slate-400 pointer-events-none">
            D
          </span>

          {/* 조이스틱 노브 */}
          <div
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
            className={`w-12 h-12 rounded-full border shadow-lg flex items-center justify-center pointer-events-none transition-shadow ${
              isDragging
                ? 'bg-gradient-to-b from-amber-100 to-slate-200 border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.5)]'
                : 'bg-gradient-to-b from-slate-100 to-slate-300 border-white/80'
            }`}
          >
            <div className="w-3.5 h-3.5 rounded-full bg-slate-500/75" />
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 backdrop-blur-md">
          끝까지 밀면 달리기
        </span>
      </div>

      {/* ========================================== */}
      {/* 2. 우측 하단: 상호작용 & 점프 버튼 (우측 상단·중앙은 시야 회전 영역) */}
      {/* ========================================== */}
      <div className="absolute right-5 bottom-24 sm:right-7 sm:bottom-24 flex flex-col items-end gap-2.5 pointer-events-auto touch-none">
        {nearMeta && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onInteractTarget?.(nearMeta.id)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-500/90 active:bg-amber-400 text-slate-950 font-bold text-xs shadow-xl transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>{nearMeta.shortName || '살펴보기'}</span>
          </button>
        )}

        <button
          type="button"
          aria-label="점프"
          onPointerDown={(e) => {
            e.stopPropagation();
            if (inputRef?.current) {
              inputRef.current.jumpPressed = true;
            }
          }}
          className="w-14 h-14 rounded-full bg-slate-950/80 active:bg-slate-800 border border-slate-700/80 backdrop-blur-md text-slate-100 shadow-xl flex flex-col items-center justify-center gap-0.5 transition"
        >
          <ArrowUp className="w-4 h-4 text-amber-300" />
          <span className="text-[10px] font-medium">점프</span>
        </button>

        <span className="px-2.5 py-0.5 rounded-full bg-slate-950/70 border border-slate-800/80 text-[10px] text-slate-400 backdrop-blur-md">
          우측 화면 드래그 · 시야 회전
        </span>
      </div>
    </div>
  );
}