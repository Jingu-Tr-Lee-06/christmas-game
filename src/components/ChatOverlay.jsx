import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Clock } from 'lucide-react';

function formatRemainingTtl(expiresAt, syncedNow) {
  if (!expiresAt) return '5분';
  const remainSec = Math.max(0, Math.ceil((expiresAt - syncedNow) / 1000));
  if (remainSec >= 60) {
    return `${Math.ceil(remainSec / 60)}분`;
  }
  return `${remainSec}초`;
}

export default function ChatOverlay({
  messages = [],
  serverTimeOffset = 0,
  playerId,
  onSendMessage,
  chatInputRef,
  isMobileUI = false,
  hidden = false,
}) {
  const [draft, setDraft] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const containerRef = useRef(null);
  const listEndRef = useRef(null);

  const syncedNow = Date.now() + serverTimeOffset;
  const activeMessages = messages.filter((m) => (m.expiresAt || Infinity) > syncedNow);

  // 접혀 있을 때 최근 10초 이내 도착한 메시지만 최대 3줄 플로팅으로 표시
  const recentToastMessages = activeMessages
    .filter((m) => syncedNow - (m.createdAt || 0) < 10000)
    .slice(-3);

  // 플로팅 메시지 자동 페이드아웃 타이머
  useEffect(() => {
    if (isOpen || recentToastMessages.length === 0) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [isOpen, recentToastMessages.length]);

  // 열렸을 때 최신 메시지로 스크롤
  useEffect(() => {
    if (isOpen && listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, isOpen]);

  // 채팅창 바깥 영역 클릭/터치 시 즉시 접기
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsidePointer = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        chatInputRef?.current?.blur();
      }
    };
    window.addEventListener('pointerdown', handleOutsidePointer);
    return () => window.removeEventListener('pointerdown', handleOutsidePointer);
  }, [isOpen, chatInputRef]);

  if (hidden) return null;

  const openAndFocus = () => {
    setIsOpen(true);
    requestAnimationFrame(() => {
      chatInputRef?.current?.focus();
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) {
      setIsOpen(false);
      chatInputRef?.current?.blur();
      return;
    }
    onSendMessage?.(clean);
    setDraft('');
    setIsOpen(false);
    chatInputRef?.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (e.nativeEvent?.isComposing) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      chatInputRef?.current?.blur();
    }
  };

  // 조이스틱 활성 시 좌측 하단 조이스틱과 겹치지 않도록 우측 상단으로 자동 배치
  const wrapperPositionClass = isMobileUI
    ? 'right-3.5 top-28 sm:top-24 items-end w-[272px] max-w-[calc(100vw-28px)]'
    : 'left-4 sm:left-6 bottom-24 items-start w-80 max-w-[calc(100vw-32px)]';

  return (
    <div
      ref={containerRef}
      data-tick={tick}
      className={`fixed z-20 flex flex-col gap-1.5 pointer-events-none transition-all duration-150 ${wrapperPositionClass}`}
    >
      {/* 1. 펼쳐진 상태: 5분 대화 로그 패널 */}
      {isOpen && (
        <div className="pointer-events-auto w-full rounded-2xl bg-slate-950/88 border border-slate-700/80 backdrop-blur-xl shadow-2xl overflow-hidden animate-in fade-in duration-150">
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/90 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-semibold">골목 속삭임 ({activeMessages.length})</span>
              <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                <Clock className="w-2.5 h-2.5" />
                5분
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                chatInputRef?.current?.blur();
              }}
              aria-label="채팅 닫기"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className={`p-2.5 overflow-y-auto space-y-1.5 ${
              isMobileUI ? 'max-h-32' : 'max-h-44'
            }`}
          >
            {activeMessages.length === 0 ? (
              <p className="text-[11px] text-slate-400 font-serif-kr text-center py-3">
                눈 내리는 골목에 첫 인사를 남겨보세요.
              </p>
            ) : (
              activeMessages.map((msg) => {
                const isMine = msg.senderId === playerId;
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-2.5 py-1.5 text-xs leading-snug ${
                      isMine
                        ? 'bg-amber-500/15 border border-amber-400/30 text-amber-50'
                        : 'bg-slate-900/80 border border-slate-800/80 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-0.5">
                      <div className="flex items-center gap-1 truncate">
                        {msg.title && (
                          <span className="text-[9px] text-amber-300/90 shrink-0">
                            [{msg.title}]
                          </span>
                        )}
                        <span className="font-semibold text-[11px] text-slate-100 truncate">
                          {msg.sender}
                        </span>
                      </div>
                      <span className="text-[9px] text-slate-500 shrink-0">
                        {formatRemainingTtl(msg.expiresAt, syncedNow)}
                      </span>
                    </div>
                    <p className="font-serif-kr break-words text-[12px] text-slate-100/95">
                      {msg.text}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={listEndRef} />
          </div>
        </div>
      )}

      {/* 2. 접혀 있을 때: 최근 도착한 메시지만 가볍게 띄우는 동적 플로팅 라인 */}
      {!isOpen && recentToastMessages.length > 0 && (
        <div className="pointer-events-auto flex flex-col gap-1 w-full">
          {recentToastMessages.map((msg) => (
            <button
              key={msg.id}
              type="button"
              onClick={openAndFocus}
              className="w-full text-left px-3 py-1.5 rounded-xl bg-slate-950/75 hover:bg-slate-900/90 border border-slate-800/80 backdrop-blur-md text-xs shadow-lg transition"
            >
              <span className="text-amber-300 font-semibold mr-1.5">{msg.sender}</span>
              <span className="text-slate-100 font-serif-kr break-words">{msg.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* 3. 하단 동적 모핑 입력 바 (평소엔 콤팩트 필, 포커스 시 즉시 확장) */}
      <form
        onSubmit={handleSubmit}
        onClick={() => {
          if (!isOpen) openAndFocus();
        }}
        className={`pointer-events-auto flex items-center gap-1.5 rounded-full bg-slate-950/85 border backdrop-blur-md shadow-xl transition-all duration-150 cursor-pointer ${
          isOpen
            ? 'w-full px-2 py-1.5 border-amber-400/75'
            : 'px-3 py-1.5 border-slate-700/75 hover:border-amber-400/50'
        }`}
      >
        <MessageCircle className="w-3.5 h-3.5 text-amber-300 shrink-0" />

        {!isOpen && (
          <div className="flex items-center gap-1.5 text-xs text-slate-200 whitespace-nowrap">
            <span className="font-medium">속삭임</span>
            {activeMessages.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-200 text-[10px] font-mono">
                {activeMessages.length}
              </span>
            )}
            <span className="text-[11px] text-slate-400">
              {isMobileUI ? '· 터치' : '· Enter'}
            </span>
          </div>
        )}

        <input
          ref={chatInputRef}
          type="text"
          maxLength={80}
          value={draft}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="말풍선 대화 입력..."
          className={`bg-transparent text-xs text-slate-100 placeholder-slate-500 font-serif-kr focus:outline-none transition-all duration-150 ${
            isOpen ? 'flex-1 min-w-0 px-1.5 opacity-100' : 'w-0 p-0 opacity-0 pointer-events-none'
          }`}
        />

        {isOpen && (
          <button
            type="submit"
            aria-label="메시지 전송"
            className="p-1.5 rounded-full bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-200 transition shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        )}
      </form>
    </div>
  );
}