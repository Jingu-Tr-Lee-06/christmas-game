export const ORNAMENT_TYPES = [
  { id: 'crimson', name: '루비 유리구슬', color: '#ef4444', hex: 0xef4444 },
  { id: 'gold', name: '호박빛 별방울', color: '#f59e0b', hex: 0xf59e0b },
  { id: 'emerald', name: '전나무 솔방울', color: '#10b981', hex: 0x10b981 },
  { id: 'ice', name: '겨울밤 눈결정', color: '#38bdf8', hex: 0x38bdf8 },
  { id: 'rose', name: '말린 장미 리본', color: '#fb7185', hex: 0xfb7185 },
  { id: 'pearl', name: '달빛 진주알', color: '#f8fafc', hex: 0xf8fafc },
];

export const MOOD_TAGS = [
  '#혼자보는눈',
  '#수고했어올해도',
  '#조용한새벽',
  '#마음의쉼표',
  '#다시시작할용기',
  '#그리운사람에게',
];

export const TITLE_CATALOG = {
  walker: {
    id: 'walker',
    label: '겨울밤 산책자',
    desc: '0시의 크리스마스 골목에 첫 발자국을 남긴 여행자',
  },
  snowmanFriend: {
    id: 'snowmanFriend',
    label: '눈사람의 다정한 벗',
    desc: '가로등 아래 눈사람 하얀에게 따뜻한 옷을 입혀준 산책자',
  },
  ornament: {
    id: 'ornament',
    label: '별빛 조각가',
    desc: '중앙 크리스마스 트리에 자신의 겨울 조각을 매단 산책자',
  },
  santa: {
    id: 'santa',
    label: '산타의 축복을 받은자',
    desc: '밤하늘을 가로지르는 산타할아버지의 특별한 선택을 받은 행운의 주인공',
  },
  clear: {
    id: 'clear',
    label: '0시의 종지기 · 클리어',
    desc: '열 개의 등불과 0시의 종소리를 모두 깨워 마을에 온기를 되찾아준 주인공',
  },
};

export const INITIAL_SEED_LOGS = [
  {
    id: 'seed-1',
    nickname: '새벽두시',
    title: '겨울밤 산책자',
    type: 'gold',
    mood: '#수고했어올해도',
    content: '남들은 다 웃고 떠드는 밤이라 더 조용히 숨고 싶었는데, 여기 가로등 불빛은 시끄럽지 않아서 좋네요.',
    createdAt: Date.now() - 1000 * 60 * 320,
    warmth: 14,
  },
  {
    id: 'seed-2',
    nickname: '목도리두른고양이',
    title: '눈사람의 다정한 벗',
    type: 'ice',
    mood: '#혼자보는눈',
    content: '올해 유독 마음이 많이 깎여 나간 기분이었어요. 그래도 무너지지 않고 12월 끝까지 걸어온 나 자신에게 작은 불빛 하나 걸어두고 갑니다.',
    createdAt: Date.now() - 1000 * 60 * 240,
    warmth: 21,
  },
  {
    id: 'seed-3',
    nickname: '창가의편지',
    title: '별빛 조각가',
    type: 'crimson',
    mood: '#마음의쉼표',
    content: '특별한 일이 없어도 괜찮다고, 그저 오늘 밤 무사히 숨 쉬고 있는 것만으로도 충분하다고 누군가 말해준 것 같아 오래 머물다 갑니다.',
    createdAt: Date.now() - 1000 * 60 * 170,
    warmth: 19,
  },
  {
    id: 'seed-4',
    nickname: '겨울나무',
    title: '0시의 종지기 · 클리어',
    type: 'emerald',
    mood: '#다시시작할용기',
    content: '열 개의 등불을 따라 시계탑부터 전망대까지 천천히 걸었습니다. 내일은 조금 덜 추울 것 같아요.',
    createdAt: Date.now() - 1000 * 60 * 95,
    warmth: 27,
  },
  {
    id: 'seed-5',
    nickname: '은하수우체부',
    title: '산타의 축복을 받은자',
    type: 'rose',
    mood: '#그리운사람에게',
    content: '닿지 못할 안부라도 하늘에 띄워 보내면 언젠가 눈송이가 되어 내려앉겠죠. 모두 평안한 밤 되세요.',
    createdAt: Date.now() - 1000 * 60 * 45,
    warmth: 16,
  },
];

export const MIDNIGHT_LETTERS = [
  {
    numeral: 'I',
    title: '조용한 밤을 건너는 당신에게',
    body: '세상의 모든 불빛이 화려하게 반짝이는 날일수록, 그림자 속에 선 마음은 더 쉽게 서늘해집니다. 억지로 들뜨지 않아도 괜찮습니다. 오늘 밤 당신의 고요함은 부족함이 아니라, 한 해를 온전히 견뎌낸 깊은 숨결입니다.',
  },
  {
    numeral: 'II',
    title: '아무 일도 일어나지 않은 크리스마스',
    body: '기적처럼 극적인 사건이 찾아오지 않아도, 차가운 밤공기 속에서 따뜻한 숨을 내쉬며 이 골목을 걷고 있다는 사실만으로 이미 충분합니다. 작은 촛불 하나가 어둠 전체를 없애지는 못해도, 당신의 발밑은 분명히 비춰줍니다.',
  },
  {
    numeral: 'III',
    title: '혼자라는 이름이 무거울 때',
    body: '혼자 보내는 계절은 때로 텅 빈 방처럼 느껴지지만, 역설적으로 가장 솔직한 나와 마주할 수 있는 시간이기도 합니다. 올해 당신이 남몰래 삼켰던 눈물과 다짐들을 이 눈밭 위에 잠시 내려놓고 가세요.',
  },
  {
    numeral: 'IV',
    title: '늦게 피어나는 온기에 대하여',
    body: '남들보다 조금 늦게 걸어도, 잠시 멈춰 서서 하늘을 올려다보아도 길은 사라지지 않습니다. 얼어붙은 땅 아래에서도 봄을 준비하는 뿌리처럼, 당신 안의 다정함은 여전히 살아 숨 쉬고 있습니다.',
  },
  {
    numeral: 'V',
    title: '0시의 종소리가 멎은 뒤에도',
    body: '달력의 숫자가 바뀌고 축제의 음악이 잦아든 뒤에도 당신의 삶은 소중하게 이어집니다. 오늘 이곳에 남긴 작은 유리구슬처럼, 다가오는 계절에도 당신만의 은은한 빛깔이 오래도록 반짝이기를 바랍니다.',
  },
  {
    numeral: 'VI',
    title: '스스로에게 건네는 첫 번째 선물',
    body: '누군가에게 건넬 선물은 오래 고민하면서 정작 자신에게는 따뜻한 말 한마디 건네지 못했나요. 오늘 밤만큼은 가장 수고한 당신 자신의 어깨를 조용히 다독여 주세요. 정말 잘 버텨왔다고 말해주세요.',
  },
];

export const SNOWMAN_DIALOGUES = [
  '나는 가로등 불빛 아래 서 있어서 밤이 전혀 무섭지 않아. 네가 잠시 멈춰 서 줄 때마다 내 눈꽃 심장이 따뜻해지거든.',
  '사람들은 12월 25일이 지나면 나를 잊어버리곤 하지만 괜찮아. 누군가 내 곁에서 한숨을 돌리고 갔다면, 그걸로 내 겨울은 완성된 거야.',
  '손이 많이 시리지? 주머니 속에 넣어둔 차가운 걱정들은 내 옆 눈밭에 조금 묻어두고 가도 돼. 내가 밤새 녹여줄게.',
  '저기 중앙 트리 꼭대기의 별빛 보여? 네가 걸어온 발자국들이 이어질 때마다 저 별빛도 조금씩 더 밝아지고 있어.',
  '목도리를 여며줄 때마다 바람 소리가 자장가처럼 들려. 오늘 밤은 너도 네 마음을 조금 더 따뜻하게 감싸주었으면 좋겠어.',
];

// =========================================================================
// 10장(Chapter) 장편 서사 스토리 & 확장 마을 전역 연계 퀘스트
// =========================================================================
export const STORY_CHAPTERS = [
  {
    id: 1,
    code: '제1장',
    title: '멈춰 선 0시의 시계탑',
    landmarkName: '남쪽 자정의 시계탑 정문',
    targetId: 'clocktower',
    targetCoords: { x: 0, z: 24.5 },
    lanternIndex: 0,
    miniGameType: 'clocktower-tune',
    summary: '마을 남쪽 입구의 자정의 시계탑 정문으로 다가가 서리 낀 시계바늘을 깨워주세요.',
    completionText: '첫 번째 등불이 켜졌습니다! 11시 58분에 멈춰 있던 0시의 시계탑 태엽이 다시 숨을 쉬기 시작합니다.',
    dialogues: [
      {
        speaker: '시계탑의 오래된 명판',
        text: '이 마을의 시간은 12월 24일 밤 11시 58분에 멈춰 있습니다. 서둘러 달려온 사람들의 한숨이 톱니바퀴에 서리로 얼어붙었기 때문입니다.',
      },
      {
        speaker: '바람에 실린 목소리',
        text: '서두르지 않아도 괜찮은 산책자여, 시계탑의 태엽을 천천히 감아 멈춰 선 분침을 자정(0시)으로 이끌어 주세요.',
      },
      {
        speaker: '시계탑의 속삭임',
        text: '0시의 종이 울릴 준비를 마치면, 골목 곳곳에 잠든 열 개의 등불이 당신의 발걸음을 안내할 것입니다.',
      },
    ],
  },
  {
    id: 2,
    code: '제2장',
    title: '수취인 불명의 붉은 편지',
    landmarkName: '광장 동쪽 붉은 우체통',
    targetId: 'postbox',
    targetCoords: { x: 4.8, z: 6.0 },
    lanternIndex: 1,
    miniGameType: 'letter-sort',
    summary: '중앙 광장 동쪽 붉은 우체통 옆 우편배달부 은하를 찾아가 주인 잃은 편지를 살펴보세요.',
    completionText: '두 번째 등불이 켜졌습니다! 은하가 건넨 따뜻한 마음 소인이 겨울바람을 잠재웁니다.',
    dialogues: [
      {
        speaker: '우편배달부 은하',
        text: '어서 와요. 오늘 밤은 받는 사람 이름이 적히지 않은 편지들이 유독 많이 도착했어요. 다들 차마 부치지 못한 진심들이죠.',
      },
      {
        speaker: '우편배달부 은하',
        text: '편지 봉투마다 담긴 온도를 읽어 알맞은 마음 소인을 찍어줄래요? 소인이 찍힌 편지는 밤하늘의 별빛이 대신 배달해 줄 거예요.',
      },
      {
        speaker: '우편배달부 은하',
        text: '당신의 손끝에서 전해진 온기가 이 우체통 옆 두 번째 등불을 밝혀줄 거예요.',
      },
    ],
  },
  {
    id: 3,
    code: '제3장',
    title: '가로등 아래 눈사람의 첫겨울',
    landmarkName: '광장 서쪽 눈사람 하얀',
    targetId: 'snowman',
    targetCoords: { x: -3.2, z: 5.2 },
    lanternIndex: 2,
    miniGameType: 'snowman-warmth',
    summary: '광장 서쪽 가로등 아래 서 있는 눈사람 하얀에게 다가가 온기를 나누어 주세요.',
    completionText: '세 번째 등불이 켜졌습니다! 눈사람 하얀이 당신을 평생 잊지 못할 다정한 벗으로 기억합니다.',
    dialogues: [
      {
        speaker: '눈사람 하얀',
        text: '안녕, 밤늦게 걷는 산책자! 나는 어제 아이들이 빚어놓고 간 뒤 처음으로 성탄절 밤을 맞이한 눈사람 하얀이야.',
      },
      {
        speaker: '눈사람 하얀',
        text: '밤바람이 불 때마다 내 나뭇가지 팔이 조금 떨리긴 하지만, 네가 곁에 서 주니까 눈송이도 포근하게 느껴져.',
      },
      {
        speaker: '눈사람 하얀',
        text: '내게 작은 겨울 소품 하나를 건네주고, 내가 간직한 비밀 이야기를 들어줄래?',
      },
    ],
  },
  {
    id: 4,
    code: '제4장',
    title: '얼어붙은 개울의 유리병 편지',
    landmarkName: '남서쪽 얼어붙은 개울 다리',
    targetId: 'creek',
    targetCoords: { x: -21.5, z: 13.5 },
    lanternIndex: 3,
    miniGameType: 'bottle-puzzle',
    summary: '마을 남서쪽 얼어붙은 개울의 나무 다리를 건너 빙판 틈에 걸린 유리병 편지를 읽어보세요.',
    completionText: '네 번째 등불이 켜졌습니다! 얼음 아래 잠들어 있던 세 편의 겨울 시가 따뜻한 문장으로 이어졌습니다.',
    dialogues: [
      {
        speaker: '개울 다리 위의 안내판',
        text: '겨울이 오기 전, 누군가 강물에 띄워 보낸 작은 유리병 세 개가 투명한 얼음 틈에 조용히 멈춰 서 있습니다.',
      },
      {
        speaker: '얼음 아래 반짝이는 유리병',
        text: '물방울에 번져 지워진 마지막 구절을 이어 주면, 이 개울을 건너는 모든 이들에게 작은 위로의 시가 되어줄 것입니다.',
      },
    ],
  },
  {
    id: 5,
    code: '제5장',
    title: '달빛 연못의 별자리 악보',
    landmarkName: '달빛 연못 악사 유성',
    targetId: 'musician',
    targetCoords: { x: -9.5, z: -6.5 },
    lanternIndex: 4,
    miniGameType: 'constellation-harp',
    summary: '달빛 연못 북쪽 다리를 건너 악사 유성과 함께 얼음 수면 위의 별자리 악보를 연주하세요.',
    completionText: '다섯 번째 등불이 켜지고 밤하늘에 에메랄드빛 오로라가 피어올랐습니다!',
    dialogues: [
      {
        speaker: '연못 악사 유성',
        text: '쉿, 발걸음을 잠시 멈추고 이 얼어붙은 연못 수면을 내려다보세요. 밤하늘의 별들이 얼음 위에 내려앉아 오선지를 그리고 있어요.',
      },
      {
        speaker: '연못 악사 유성',
        text: '혼자 연주하는 바이올린만으로는 얼어붙은 밤하늘의 오로라를 깨우기에 조금 쓸쓸하군요.',
      },
      {
        speaker: '연못 악사 유성',
        text: '수면 위에 반짝이는 다섯 개의 별빛 음표를 차례로 어루만져 하나의 겨울 별자리 선율을 완성해 주시겠어요?',
      },
    ],
  },
  {
    id: 6,
    code: '제6장',
    title: '별빛 전망대의 황동 망원경',
    landmarkName: '북서쪽 별빛 전망대',
    targetId: 'observatory',
    targetCoords: { x: -24.0, z: -22.0 },
    lanternIndex: 5,
    miniGameType: 'telescope-stars',
    summary: '밤이 찾아온 뒤 북서쪽 별빛 전망대의 황동 망원경을 직접 들여다보며 밤하늘의 세 별자리를 관측하세요.',
    completionText: '여섯 번째 등불이 켜졌습니다! 실제 망원경 너머로 관측한 세 별자리가 밤하늘에 선명히 빛납니다.',
    dialogues: [
      {
        speaker: '전망대의 낡은 관측 일지',
        text: '마을에서 가장 높은 이 언덕의 황동 망원경은 오직 어두운 밤하늘이 열렸을 때만 별빛의 길을 보여줍니다.',
      },
      {
        speaker: '전망대의 낡은 관측 일지',
        text: '접안렌즈에 눈을 대고 밤하늘을 천천히 둘러보며, 구름 너머 반짝이는 세 개의 겨울 별자리를 조준해 관측 일지에 기록해 주세요.',
      },
    ],
  },
  {
    id: 7,
    code: '제7장',
    title: '겨울 골목의 식지 않는 코코아',
    landmarkName: '남동쪽 겨울 골목 카페 광장',
    targetId: 'cafe',
    targetCoords: { x: 16.5, z: 14.5 },
    lanternIndex: 6,
    miniGameType: 'cocoa-brew',
    summary: '마을 남동쪽 코티지 상점가 야외 테이블로 이동해 추위를 녹일 따뜻한 코코아를 우려내세요.',
    completionText: '일곱 번째 등불이 켜졌습니다! 달콤한 시나몬과 코코아 향기가 겨울 골목 전체에 포근히 퍼집니다.',
    dialogues: [
      {
        speaker: '골목 카페의 칠판 메모',
        text: '밤늦게까지 골목을 걷느라 손끝이 시린 여행자를 위해 따뜻한 코코아 재료를 테이블 위에 준비해 두었습니다.',
      },
      {
        speaker: '골목 카페의 칠판 메모',
        text: '진한 코코아에 향긋한 시나몬, 폭신한 마시멜로, 그리고 황금빛 밤꿀을 차례로 더해 식지 않는 온기를 완성해 보세요.',
      },
    ],
  },
  {
    id: 8,
    code: '제8장',
    title: '소원 정자의 밤하늘 풍등',
    landmarkName: '북동쪽 언덕 소원 정자',
    targetId: 'pavilion',
    targetCoords: { x: 14.5, z: -13.5 },
    lanternIndex: 7,
    miniGameType: 'lantern-release',
    summary: '북동쪽 언덕 위 소원 정자로 올라가 등불지기 온기와 함께 밤하늘로 풍등을 띄워 보내세요.',
    completionText: '여덟 번째 등불이 켜졌습니다! 당신의 마음이 담긴 3D 풍등이 밤하늘 별빛 속으로 떠올랐습니다.',
    dialogues: [
      {
        speaker: '정자 등불지기 온기',
        text: '언덕길까지 올라오느라 수고했어요. 이곳은 마을에서 밤하늘과 가장 가까운 정자랍니다.',
      },
      {
        speaker: '정자 등불지기 온기',
        text: '한 해 동안 마음속에 무겁게 쥐고 있던 생각이나 작은 소망을 풍등에 적어 하늘로 띄워 보내보세요.',
      },
      {
        speaker: '정자 등불지기 온기',
        text: '하늘 높이 떠오른 풍등은 잠시 별들 곁에 머물며 이 골목을 걷는 모든 이들에게 따뜻한 길잡이가 되어줄 거예요.',
      },
    ],
  },
  {
    id: 9,
    code: '제9장',
    title: '광장 벤치에 남겨진 기억의 열쇠',
    landmarkName: '중앙 광장 목재 벤치',
    targetId: 'bench',
    targetCoords: { x: 3.0, z: 6.8 },
    lanternIndex: 8,
    miniGameType: 'memory-weave',
    summary: '중앙 광장의 나무 벤치에 잠시 앉아 지금까지 만난 이웃들의 기억을 하나로 엮어주세요.',
    completionText: '아홉 번째 등불이 켜졌습니다! 이제 중앙 크리스마스 트리의 마지막 등불 하나만이 남았습니다.',
    dialogues: [
      {
        speaker: '벤치 위에 놓인 작은 수첩',
        text: '시계탑에서 시작해 우체통, 눈사람, 개울, 연못, 전망대, 골목 카페와 소원 정자까지 긴 겨울 산책을 걸어오셨군요.',
      },
      {
        speaker: '벤치 위에 놓인 작은 수첩',
        text: '이웃들이 건네준 따뜻한 기억 세 조각을 떠올리며 0시의 트리를 깨울 마지막 열쇠 문장을 완성해 주세요.',
      },
    ],
  },
  {
    id: 10,
    code: '제10장 · 피날레',
    title: '자정의 트리 점등식과 0시의 종소리',
    landmarkName: '0시의 중앙 크리스마스 트리',
    targetId: 'tree',
    targetCoords: { x: 0, z: 0 },
    lanternIndex: 9,
    miniGameType: 'tree-finale',
    summary: '마을 한가운데 우뚝 선 크리스마스 트리로 돌아가 마지막 유리 오너먼트를 걸어주세요.',
    completionText: '열 개의 모든 등불과 0시의 종소리가 깨어났습니다! 당신에게 「0시의 종지기 · 클리어」 칭호가 수여됩니다.',
    dialogues: [
      {
        speaker: '0시의 크리스마스 트리',
        text: '당신이 밝혀준 아홉 개의 등불 불빛이 눈밭을 따라 이곳 중앙 트리까지 하나로 이어졌습니다.',
      },
      {
        speaker: '0시의 크리스마스 트리',
        text: '이제 마지막 열 번째 빛으로 당신만의 유리 오너먼트를 가지에 매달아 주세요. 멈춰 있던 0시의 종소리가 마을 전체에 울려 퍼질 것입니다.',
      },
    ],
  },
];

// =========================================================================
// 감성 미니게임 및 3D 밤하늘 망원경 관측 데이터
// =========================================================================

// 2장: 우체통 편지 소인 분류 퍼즐
export const LETTER_SORT_PUZZLES = [
  {
    id: 'p1',
    excerpt: '“올해도 대단한 일은 해내지 못했지만, 그래도 매일 아침 눈을 뜨고 하루를 버텨낸 내 자신에게 수고했다고 말해주고 싶어요.”',
    correctId: 'self',
    options: [
      { id: 'self', label: '스스로를 다독이는 별빛 소인' },
      { id: 'miss', label: '멀리 있는 이를 그리는 달빛 소인' },
      { id: 'hope', label: '내일을 기다리는 새벽 소인' },
    ],
  },
  {
    id: 'p2',
    excerpt: '“연락이 뜸해졌지만 문득 첫눈이 내릴 때마다 네가 감기에 걸리지 않았는지, 밥은 잘 챙겨 먹는지 조용히 안부를 묻게 돼.”',
    correctId: 'miss',
    options: [
      { id: 'hope', label: '내일을 기다리는 새벽 소인' },
      { id: 'miss', label: '멀리 있는 이를 그리는 달빛 소인' },
      { id: 'self', label: '스스로를 다독이는 별빛 소인' },
    ],
  },
  {
    id: 'p3',
    excerpt: '“지금 걷는 이 골목이 조금 어둡고 길게 느껴져도, 모퉁이를 돌면 반드시 따뜻한 가로등 불빛이 기다리고 있을 거라 믿어요.”',
    correctId: 'hope',
    options: [
      { id: 'miss', label: '멀리 있는 이를 그리는 달빛 소인' },
      { id: 'self', label: '스스로를 다독이는 별빛 소인' },
      { id: 'hope', label: '내일을 기다리는 새벽 소인' },
    ],
  },
];

// 4장: 얼어붙은 개울 유리병 편지 조각 이어 붙이기
export const CREEK_BOTTLE_PUZZLES = [
  {
    id: 'b1',
    verseStart: '차가운 강물 위로 내려앉은 눈송이는 녹아 사라지지만,',
    correctId: 'v1',
    options: [
      { id: 'v1', label: '네가 건넨 다정한 말 한마디는 마음속에 봄으로 남는다.' },
      { id: 'v2', label: '시계탑의 종소리는 내일 아침이면 모두 잊혀진다.' },
      { id: 'v3', label: '겨울바람은 언제나 차가운 그림자만 남긴다.' },
    ],
  },
  {
    id: 'b2',
    verseStart: '가장 깊은 밤을 건너본 사람만이,',
    correctId: 'v2',
    options: [
      { id: 'v1', label: '누구보다 빠르게 걸음을 재촉할 수 있다.' },
      { id: 'v2', label: '작은 등불 하나가 얼마나 큰 온기인지 알아볼 수 있다.' },
      { id: 'v3', label: '창문을 닫고 겨울이 지나가기를 기다린다.' },
    ],
  },
];

// 5장: 달빛 연못 별자리 악보 음표
export const CONSTELLATION_NOTES = [
  { id: 0, name: '첫째 별 · 여명의 도', lyric: '고요한 얼음 위에', freq: 523.25, x: 18, y: 66 },
  { id: 1, name: '둘째 별 · 은하수 미', lyric: '첫 번째 별빛이 내려앉고', freq: 659.25, x: 34, y: 34 },
  { id: 2, name: '셋째 별 · 달빛 솔', lyric: '차가운 밤공기 사이로', freq: 783.99, x: 52, y: 58 },
  { id: 3, name: '넷째 별 · 오로라 라', lyric: '따뜻한 숨결이 피어나면', freq: 880.0, x: 68, y: 26 },
  { id: 4, name: '다섯째 별 · 자정의 높은 도', lyric: '밤하늘에 오로라가 춤춘다', freq: 1046.5, x: 84, y: 46 },
];

// 6장 & 밤하늘 3D 실제 별자리 데이터 (밤 시간에만 하늘에 출현 & 망원경으로 관측)
export const OBSERVATORY_CONSTELLATIONS = [
  {
    id: 'rose',
    name: '어린왕자의 유리덮개 장미자리',
    directionHint: '북서쪽 낮은 밤하늘 (붉은빛 꽃봉오리 별무리)',
    lore: '찬 바람을 막아주는 투명한 유리덮개 아래, 누군가 정성껏 물을 주며 길들인 작은 장미 한 송이의 별자리입니다.',
    starColor: '#fb7185',
    starHex: 0xfda4af,
    lineHex: 0xfb7185,
    skyCenter: { x: -58, y: 36, z: -68 },
    stars: [
      { x: 0, y: -4.4, z: 0, size: 0.65 },
      { x: 0.3, y: -1.8, z: 0.2, size: 0.72 },
      { x: -1.7, y: -2.3, z: -0.5, size: 0.64 },
      { x: 0, y: 1.1, z: 0, size: 1.05 },
      { x: -1.9, y: 2.3, z: -0.6, size: 0.78 },
      { x: 1.9, y: 2.2, z: 0.6, size: 0.78 },
      { x: 0, y: 3.7, z: 0.1, size: 0.85 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [3, 6],
    ],
  },
  {
    id: 'sleigh',
    name: '은하수를 달리는 순록 썰매자리',
    directionHint: '북쪽 높은 밤하늘 (일곱 개의 황금빛 곡선 별무리)',
    lore: '초승달 옆 은하수를 가로지르며, 잠든 마을의 굴뚝마다 조용한 선물을 내려놓는 순록 썰매의 궤적입니다.',
    starColor: '#fbbf24',
    starHex: 0xfef08a,
    lineHex: 0xfbbf24,
    skyCenter: { x: -14, y: 52, z: -84 },
    stars: [
      { x: -4.6, y: -1.2, z: 0.4, size: 0.74 },
      { x: -1.1, y: -1.5, z: 0.1, size: 0.78 },
      { x: -4.9, y: 1.5, z: 0.5, size: 0.82 },
      { x: -2.0, y: 0.7, z: 0.2, size: 0.88 },
      { x: 1.1, y: 1.4, z: -0.1, size: 0.72 },
      { x: 3.7, y: 2.2, z: -0.4, size: 0.9 },
      { x: 6.1, y: 2.9, z: -0.6, size: 1.15 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [3, 1],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: 'lantern',
    name: '길 잃은 산책자의 등불자리',
    directionHint: '북동쪽 밤하늘 (육각형 유리 등불 모양 별무리)',
    lore: '어두운 겨울 골목을 홀로 걷는 이들이 발걸음을 잃지 않도록, 사계절 내내 북동쪽 하늘에서 불을 밝히는 길잡이별입니다.',
    starColor: '#34d399',
    starHex: 0xa7f3d0,
    lineHex: 0x34d399,
    skyCenter: { x: 36, y: 44, z: -72 },
    stars: [
      { x: 0, y: 4.3, z: 0, size: 0.75 },
      { x: 0, y: 2.4, z: 0, size: 0.84 },
      { x: -2.1, y: 0.4, z: 0.7, size: 0.8 },
      { x: 2.1, y: 0.4, z: -0.7, size: 0.8 },
      { x: 0, y: -2.2, z: 0, size: 0.85 },
      { x: 0, y: 0.4, z: 0, size: 1.1 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [1, 5],
      [5, 4],
    ],
  },
];

// 7장: 겨울 골목 카페 따뜻한 코코아 레시피
export const COCOA_INGREDIENTS = [
  { id: 'cocoa', name: '진하게 녹인 다크 코코아', desc: '언 손을 녹여주는 깊은 초콜릿 베이스' },
  { id: 'cinnamon', name: '향긋한 실론 시나몬 스틱', desc: '겨울밤의 공기를 포근하게 감싸는 향기' },
  { id: 'marshmallow', name: '눈송이 구운 마시멜로', desc: '잔 위에 사르르 녹아내리는 달콤한 위로' },
  { id: 'honey', name: '황금빛 산속 밤꿀 한 스푼', desc: '지친 목과 마음을 부드럽게 감싸는 온기' },
];

// 9장: 광장 벤치 기억의 열쇠 문장 완성
export const MEMORY_WEAVE_QUESTIONS = [
  {
    id: 'm1',
    prompt: '제1장에서 멈춰 있던 자정의 시계탑이 다시 움직이기 시작한 이유는 무엇이었나요?',
    correctId: 'a2',
    options: [
      { id: 'a1', label: '눈보라가 멈추고 아침 해가 떠올랐기 때문에' },
      { id: 'a2', label: '서두르지 않는 산책자가 태엽의 서리를 털어내 주었기 때문에' },
      { id: 'a3', label: '산타할아버지가 시계바늘을 대신 돌려주었기 때문에' },
    ],
  },
  {
    id: 'm2',
    prompt: '제5장에서 달빛 연못 악사 유성과 함께 얼음 수면 위에 그려낸 것은 무엇이었나요?',
    correctId: 'a1',
    options: [
      { id: 'a1', label: '밤하늘 오로라를 깨우는 다섯 개의 별자리 선율' },
      { id: 'a2', label: '얼어붙은 연못을 건너는 새로운 돌다리' },
      { id: 'a3', label: '우체통으로 보낼 비밀 편지 봉투' },
    ],
  },
];

// 3D 월드 근접 상호작용 랜드마크 정의
export const LANDMARK_DEFINITIONS = [
  {
    id: 'clocktower',
    title: '자정의 시계탑 정문',
    shortName: '시계탑',
    actionLabel: '시계탑 태엽 살펴보기',
    x: 0,
    y: 3.6,
    z: 24.5,
    radius: 4.2,
  },
  {
    id: 'snowman',
    title: '가로등 아래 눈사람 · 하얀',
    shortName: '눈사람',
    actionLabel: '대화 및 옷 입히기',
    x: -3.2,
    y: 2.6,
    z: 5.2,
    radius: 3.4,
  },
  {
    id: 'postbox',
    title: '자정의 우체통 & 우편배달부 은하',
    shortName: '우체통',
    actionLabel: '위로 편지 꺼내기',
    x: 4.8,
    y: 2.3,
    z: 6.0,
    radius: 3.4,
  },
  {
    id: 'creek',
    title: '얼어붙은 개울의 나무 다리',
    shortName: '개울 유리병',
    actionLabel: '얼음 속 유리병 편지 보기',
    x: -21.5,
    y: 2.2,
    z: 13.5,
    radius: 4.4,
  },
  {
    id: 'musician',
    title: '달빛 연못 & 악사 유성',
    shortName: '연못 악사',
    actionLabel: '별자리 연주 및 오로라 감상',
    x: -9.5,
    y: 2.3,
    z: -6.5,
    radius: 3.8,
  },
  {
    id: 'observatory',
    title: '북서쪽 별빛 전망대',
    shortName: '황동 망원경',
    actionLabel: '황동 망원경으로 밤하늘 보기',
    x: -24.0,
    y: 4.1,
    z: -22.0,
    radius: 4.5,
  },
  {
    id: 'cafe',
    title: '겨울 골목 야외 카페',
    shortName: '겨울 카페',
    actionLabel: '따뜻한 코코아 만들기',
    x: 16.5,
    y: 2.2,
    z: 14.5,
    radius: 4.4,
  },
  {
    id: 'pavilion',
    title: '소원 풍등 정자 & 등불지기 온기',
    shortName: '소원 정자',
    actionLabel: '3D 밤하늘로 풍등 띄우기',
    x: 14.5,
    y: 4.1,
    z: -13.5,
    radius: 4.4,
  },
  {
    id: 'bench',
    title: '중앙 광장의 나무 벤치',
    shortName: '광장 벤치',
    actionLabel: '기억의 수첩 펼쳐보기',
    x: 3.0,
    y: 1.9,
    z: 6.8,
    radius: 3.3,
  },
  {
    id: 'tree',
    title: '0시의 크리스마스 트리',
    shortName: '중앙 트리',
    actionLabel: '유리구슬 방명록 열기',
    x: 0,
    y: 3.3,
    z: 0,
    radius: 4.6,
  },
];