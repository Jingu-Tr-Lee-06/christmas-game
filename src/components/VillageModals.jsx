import React, { useState, useEffect } from 'react';
import {
  X,
  RefreshCw,
  Copy,
  Check,
  Heart,
  Plus,
  Send,
  Wind,
  Sparkles,
  Snowflake,
  Award,
  Gift,
  Code2,
  User,
  Mail,
} from 'lucide-react';
import {
  ORNAMENT_TYPES,
  MOOD_TAGS,
  MIDNIGHT_LETTERS,
  SNOWMAN_DIALOGUES,
  TITLE_CATALOG,
} from '../data/christmasContent';

function formatRelativeTime(timestamp) {
  if (!timestamp || typeof timestamp !== 'number') return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  return new Date(timestamp).toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export default function VillageModals({
  activePopup,
  onClose,
  onOpenPopup,
  onPlayChime,
  onTriggerWhisper,
  snowmanGear,
  onToggleSnowmanGear,
  logs = [],
  likedIds = {},
  onSendWarmth,
  onCreateOrnament,
  onSpawnLantern,
  playerNickname = '자정의 산책자',
  onChangeNickname,
  activeTitle = '겨울밤 산책자',
  unlockedTitles = ['walker'],
  onSelectTitle,
}) {
  // 눈사람 대사 인덱스
  const [snowmanDialogueIdx, setSnowmanDialogueIdx] = useState(0);

  // 우체통 편지함 상태
  const [drawnLetter, setDrawnLetter] = useState(() => MIDNIGHT_LETTERS[0]);
  const [copiedLetter, setCopiedLetter] = useState(false);

  // 방명록 필터
  const [filterMood, setFilterMood] = useState('ALL');

  // 새 오너먼트 작성 폼
  const [newNickname, setNewNickname] = useState('');
  const [newOrnamentType, setNewOrnamentType] = useState('crimson');
  const [newMood, setNewMood] = useState('#혼자보는눈');
  const [newContent, setNewContent] = useState('');

  // 자유 풍등 날리기 텍스트
  const [lanternText, setLanternText] = useState('');

  // 칭호/프로필 닉네임 수정 입력
  const [nicknameDraft, setNicknameDraft] = useState(playerNickname);

  // 개발자 선물 보내기 인터랙션
  const [giftSentCount, setGiftSentCount] = useState(0);

  useEffect(() => {
    setNicknameDraft(playerNickname);
  }, [playerNickname]);

  useEffect(() => {
    if (activePopup === 'postbox') {
      const pick = MIDNIGHT_LETTERS[Math.floor(Math.random() * MIDNIGHT_LETTERS.length)];
      setDrawnLetter(pick);
      setCopiedLetter(false);
    }
  }, [activePopup]);

  if (!activePopup) return null;

  const handleDrawAnotherLetter = () => {
    onPlayChime?.('paper');
    const candidates = MIDNIGHT_LETTERS.filter((l) => l.numeral !== drawnLetter?.numeral);
    const next = candidates[Math.floor(Math.random() * candidates.length)] || MIDNIGHT_LETTERS[0];
    setDrawnLetter(next);
    setCopiedLetter(false);
  };

  const handleCopyLetter = async () => {
    if (!drawnLetter) return;
    onPlayChime?.('paper');
    const textToCopy = `[0시의 크리스마스 골목 - ${drawnLetter.title}]\n\n${drawnLetter.body}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const ta = document.createElement('textarea');
        ta.value = textToCopy;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedLetter(true);
      setTimeout(() => setCopiedLetter(false), 2500);
    } catch {
      onTriggerWhisper?.('문장 복사에 실패했습니다.');
    }
  };

  const handleSubmitOrnament = (e) => {
    e.preventDefault();
    const trimmed = newContent.trim();
    if (!trimmed) return;
    const author = newNickname.trim() || playerNickname || '익명의 산책자';
    onCreateOrnament?.({
      nickname: author,
      type: newOrnamentType,
      mood: newMood,
      content: trimmed,
    });
    setNewContent('');
    onOpenPopup?.('guestbook');
  };

  const handleLaunchFreeLantern = (e) => {
    e.preventDefault();
    const msg = lanternText.trim();
    if (!msg) return;
    onPlayChime?.('lantern');
    onSpawnLantern?.({ text: msg });
    setLanternText('');
    onClose?.();
    onTriggerWhisper?.(
      '적어 보낸 마음이 3D 풍등이 되어 밤하늘 위로 떠오릅니다. 상공에서 10초간 빛난 뒤 별빛 속으로 사라집니다.'
    );
  };

  const handleSaveNickname = (e) => {
    e.preventDefault();
    const clean = nicknameDraft.trim();
    if (!clean) return;
    onChangeNickname?.(clean);
    onPlayChime?.('click');
    onTriggerWhisper?.(`산책자 이름이 '${clean}'(으)로 변경되었습니다.`);
  };

  const filteredLogs =
    filterMood === 'ALL' ? logs : logs.filter((item) => item.mood === filterMood);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
    >
      {/* ========================================== */}
      {/* 1. 가로등 아래 눈사람 '하얀' 상호작용 모달 */}
      {/* ========================================== */}
      {activePopup === 'snowman' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-[#0b1324]/95 border border-slate-700/80 p-6 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-sky-300" />
              <h2 className="text-lg font-bold font-serif-kr text-slate-100">
                가로등 아래 눈사람 · 하얀
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 mb-5">
            <p className="text-sm sm:text-base text-slate-200 font-serif-kr leading-relaxed">
              “{SNOWMAN_DIALOGUES[snowmanDialogueIdx]}”
            </p>
            <button
              type="button"
              onClick={() => {
                onPlayChime?.('click');
                setSnowmanDialogueIdx((i) => (i + 1) % SNOWMAN_DIALOGUES.length);
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>조용히 다른 이야기 듣기</span>
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-2.5">
            눈사람에게 온기를 나눠 주세요 (3D 맵 속 눈사람의 모습이 실시간으로 바뀝니다)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'scarf', label: '붉은 털목도리', sub: '목 여며주기' },
              { key: 'hat', label: '낡은 실크모자', sub: '눈 피하게 씌우기' },
              { key: 'bird', label: '작은 겨울새', sub: '어깨 위 말동무' },
              { key: 'lantern', label: '호박빛 등불', sub: '어두운 손끝 밝히기' },
            ].map((item) => {
              const active = !!snowmanGear?.[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onToggleSnowmanGear?.(item.key)}
                  className={`flex flex-col items-start p-3 rounded-2xl border text-left transition ${
                    active
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className="text-xs font-semibold">{item.label}</span>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    {active ? '착용 중' : item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 2. 자정의 우체통 위로 편지함 모달 */}
      {/* ========================================== */}
      {activePopup === 'postbox' && drawnLetter && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#131d36] to-[#090f1f] border border-amber-400/35 p-6 sm:p-7 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-xs tracking-widest text-amber-300/85 font-serif-kr">
              <Mail className="w-3.5 h-3.5" />
              <span>MIDNIGHT POSTCARD · {drawnLetter.numeral}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className="text-xl font-bold text-amber-50 font-serif-kr mb-4">
            {drawnLetter.title}
          </h3>

          <div className="border-y border-amber-300/15 py-5 mb-5">
            <p className="text-sm sm:text-base text-slate-200 font-serif-kr leading-loose">
              {drawnLetter.body}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleDrawAnotherLetter}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-xs text-slate-200 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>다른 편지 꺼내기</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLetter}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs text-amber-200 transition"
            >
              {copiedLetter ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLetter ? '문장 복사됨' : '문장 간직하기'}</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 3. 중앙 트리 오너먼트 방명록 모달 */}
      {/* ========================================== */}
      {activePopup === 'guestbook' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-3xl bg-[#0a1122]/95 border border-slate-700/80 p-5 sm:p-6 shadow-2xl max-h-[88vh] flex flex-col"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-bold text-slate-100 font-serif-kr">
                0시의 트리에 걸린 유리구슬들 ({logs.length})
              </h2>
              <p className="text-xs text-slate-400">
                방문자들이 남긴 기록은 3D 크리스마스 트리의 실제 오너먼트로 반짝입니다.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setFilterMood('ALL')}
              className={`px-3 py-1 rounded-full text-xs shrink-0 transition ${
                filterMood === 'ALL'
                  ? 'bg-slate-200 text-slate-950 font-semibold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              전체
            </button>
            {MOOD_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setFilterMood(tag)}
                className={`px-3 py-1 rounded-full text-xs shrink-0 transition ${
                  filterMood === tag
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {filteredLogs.map((item) => {
              const ornMeta =
                ORNAMENT_TYPES.find((t) => t.id === item.type) || ORNAMENT_TYPES[0];
              const isLiked = !!likedIds[item.id];
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: ornMeta.color }}
                      />
                      {item.title && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30">
                          {item.title}
                        </span>
                      )}
                      <span className="text-sm font-semibold text-slate-100 font-serif-kr">
                        {item.nickname}
                      </span>
                      <span className="text-xs text-amber-300/80">{item.mood}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 font-serif-kr leading-relaxed mb-3 whitespace-pre-wrap">
                    {item.content}
                  </p>

                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      disabled={isLiked}
                      onClick={() => onSendWarmth?.(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition ${
                        isLiked
                          ? 'bg-amber-500/20 text-amber-200'
                          : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Heart
                        className={`w-3 h-3 ${isLiked ? 'fill-amber-400 text-amber-400' : ''}`}
                      />
                      <span>온기 {item.warmth}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onOpenPopup?.('write-ornament')}
            className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-sm font-semibold shadow-lg shrink-0 transition"
          >
            <Plus className="w-4 h-4" />
            <span>트리에 나의 유리구슬 걸기</span>
          </button>
        </div>
      )}

      {/* ========================================== */}
      {/* 4. 새 유리 오너먼트 남기기 모달 */}
      {/* ========================================== */}
      {activePopup === 'write-ornament' && (
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmitOrnament}
          className="w-full max-w-lg rounded-3xl bg-[#0b1324]/95 border border-slate-700/80 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100 font-serif-kr">
                트리에 나의 겨울 조각 걸기
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                작성한 기록은 3D 크리스마스 트리에 실제 유리구슬로 추가됩니다.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="block text-xs font-medium text-slate-300 mb-2">
            1. 유리구슬 빛깔 선택
          </label>
          <div className="grid grid-cols-3 gap-2 mb-4">
            {ORNAMENT_TYPES.map((orn) => {
              const selected = newOrnamentType === orn.id;
              return (
                <button
                  key={orn.id}
                  type="button"
                  onClick={() => {
                    onPlayChime?.('glass');
                    setNewOrnamentType(orn.id);
                  }}
                  className={`flex items-center gap-2 p-2.5 rounded-2xl border text-left transition ${
                    selected
                      ? 'bg-slate-800/95 border-amber-400/60 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full shrink-0 border border-white/40"
                    style={{ backgroundColor: orn.color }}
                  />
                  <span className="text-xs truncate">{orn.name}</span>
                </button>
              );
            })}
          </div>

          <label className="block text-xs font-medium text-slate-300 mb-2">
            2. 지금의 밤 기분
          </label>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {MOOD_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setNewMood(tag)}
                className={`px-3 py-1 rounded-full text-xs transition ${
                  newMood === tag
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            3. 표시할 이름 (비우면 현재 캐릭터 닉네임 사용)
          </label>
          <input
            type="text"
            maxLength={20}
            value={newNickname}
            onChange={(e) => setNewNickname(e.target.value)}
            placeholder={playerNickname}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400/60 mb-4"
          />

          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            4. 오늘 밤 남기고 싶은 말
          </label>
          <textarea
            rows={4}
            maxLength={220}
            required
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="외로움, 아쉬움, 올해를 버텨낸 혼잣말 무엇이든 괜찮습니다..."
            className="w-full px-3.5 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 font-serif-kr focus:outline-none focus:border-amber-400/60 resize-none"
          />
          <div className="text-right text-[11px] text-slate-500 mt-1 mb-4">
            {newContent.length} / 220
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-sm font-semibold shadow-lg transition"
          >
            <Send className="w-4 h-4" />
            <span>트리 가지에 조용히 매달기</span>
          </button>
        </form>
      )}

      {/* ========================================== */}
      {/* 5. 언덕 정자 자유 풍등 띄워 보내기 모달 */}
      {/* ========================================== */}
      {activePopup === 'lantern' && (
        <form
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleLaunchFreeLantern}
          className="w-full max-w-md rounded-3xl bg-[#0b1324]/95 border border-slate-700/80 p-6 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-amber-100 font-serif-kr">
              3D 밤하늘로 마음 띄워 보내기
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-slate-300/90 font-serif-kr leading-relaxed mb-4">
            적어 보낸 마음은 3D 풍등이 되어 모든 산책자의 밤하늘 위로 떠오른 뒤,
            상공에서 약 10초 동안 은은히 빛나다 별빛 속으로 사라집니다.
          </p>

          <input
            type="text"
            maxLength={32}
            required
            value={lanternText}
            onChange={(e) => setLanternText(e.target.value)}
            placeholder="올해 여기 두고 가고 싶은 마음 한 줄..."
            className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-amber-50 placeholder-slate-500 font-serif-kr focus:outline-none focus:border-amber-400/60 mb-4"
          />

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-sm font-semibold shadow-lg transition"
          >
            <Wind className="w-4 h-4" />
            <span>밤하늘로 풍등 띄우기</span>
          </button>
        </form>
      )}

      {/* ========================================== */}
      {/* 6. 내 캐릭터 닉네임 & 칭호 보관함 모달 */}
      {/* ========================================== */}
      {activePopup === 'titles' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-[#0b1324]/95 border border-slate-700/80 p-6 shadow-2xl max-h-[88vh] overflow-y-auto"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-300" />
              <h2 className="text-lg font-bold text-slate-100 font-serif-kr">
                산책자 프로필 & 칭호 보관함
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveNickname} className="mb-5">
            <label className="block text-xs text-slate-400 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>캐릭터 닉네임 (채팅 및 머리 위 이름표에 표시)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={16}
                value={nicknameDraft}
                onChange={(e) => setNicknameDraft(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-200 border border-slate-700 transition"
              >
                변경
              </button>
            </div>
          </form>

          <div className="text-xs text-slate-400 mb-2">
            보유 칭호 ({unlockedTitles.length} / {Object.keys(TITLE_CATALOG).length})
          </div>
          <div className="space-y-2">
            {Object.values(TITLE_CATALOG).map((meta) => {
              const isUnlocked = unlockedTitles.includes(meta.id);
              const isEquipped = activeTitle === meta.label;
              return (
                <button
                  key={meta.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    onPlayChime?.('click');
                    onSelectTitle?.(meta.label);
                  }}
                  className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition ${
                    !isUnlocked
                      ? 'bg-slate-950/60 border-slate-900 opacity-50 cursor-not-allowed'
                      : isEquipped
                      ? 'bg-amber-500/15 border-amber-400/70'
                      : 'bg-slate-900/75 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="pr-2">
                    <div className="text-xs sm:text-sm font-bold text-slate-100 font-serif-kr">
                      {isUnlocked ? `[${meta.label}]` : `🔒 ${meta.label}`}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {meta.desc}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
                      !isUnlocked
                        ? 'bg-slate-900 text-slate-600'
                        : isEquipped
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {!isUnlocked ? '미획득' : isEquipped ? '착용 중' : '착용하기'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 7. 개발자 정보 모달: JH's SW Lab(Dev_Lee06) */}
      {/* ========================================== */}
      {activePopup === 'developer' && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-3xl bg-gradient-to-b from-[#111b33] to-[#080e1d] border border-slate-700/80 p-6 sm:p-7 shadow-2xl text-center"
        >
          <div className="flex justify-end mb-1">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-amber-400/40 flex items-center justify-center mx-auto mb-4 shadow-[0_0_25px_rgba(251,191,36,0.2)]">
            <Code2 className="w-7 h-7 text-amber-300" />
          </div>

          <div className="text-xs tracking-widest text-slate-400 uppercase mb-1">
            Developer Info
          </div>
          <h2 className="text-xl font-bold text-slate-50 tracking-tight mb-4">
            JH's SW Lab(Dev_Lee06)
          </h2>

          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 px-4 py-5 mb-5">
            <div className="flex items-center justify-center gap-2 text-amber-300 mb-1.5">
              <Gift className="w-5 h-5 animate-bounce" />
              <span className="text-xs font-semibold tracking-wider">WISHLIST</span>
            </div>
            <p className="text-base sm:text-lg font-bold text-amber-100 font-serif-kr">
              “크리스마스 선물을 받고 싶어요.”
            </p>
          </div>

          <p className="text-xs text-slate-400 font-serif-kr leading-relaxed mb-5">
            고요한 성탄절 자정, 혼자 보내는 겨울밤이 조금은 덜 외롭기를 바라며 만든
            3D 인터랙티브 힐링 공간입니다.
          </p>

          <button
            type="button"
            onClick={() => {
              onPlayChime?.('bell');
              setGiftSentCount((c) => c + 1);
              onTriggerWhisper?.(
                `JH's SW Lab(Dev_Lee06)에게 따뜻한 크리스마스 마음 선물을 전했습니다! (${giftSentCount + 1}회)`
              );
            }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white text-xs sm:text-sm font-semibold shadow-lg transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {giftSentCount > 0
                ? `개발자에게 마음 선물 보냄 (${giftSentCount}개째)`
                : '개발자에게 따뜻한 마음 선물 보내기'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}