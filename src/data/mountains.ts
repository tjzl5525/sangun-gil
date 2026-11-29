import type { ClimberTier, MountainCourse } from '../types';

const MOUNTAIN_PHOTOS = {
  twilightRidge: '/sangun-gil/src/assets/images/login_mountain_hero_1795877380759.jpg',
  granitePeaks: '/sangun-gil/src/assets/images/korean_mountain_ridge_1795933832383.jpg',
  summitSunrise: '/sangun-gil/src/assets/images/sample_summit_peak_1795877381592.jpg',
} as const;

export const KOREAN_MOUNTAINS: MountainCourse[] = [
  {
    id: 'inwangsan',
    name: '인왕산',
    courseName: '사직단 성곽길 능선 코스',
    region: '서울 종로구',
    elevationM: 338,
    difficulty: 1,
    exp: 100,
    distanceKm: 3.8,
    estimatedMinutes: 90,
    summary: '한양도성 성곽을 따라 서울 도심 전경을 내려다보며 오르는 야경·일출 명소 입문 코스',
    emoji: '🏯',
    imageUrl: MOUNTAIN_PHOTOS.twilightRidge,
    coordinates: [
      { lat: 37.5758, lng: 126.9669 },
      { lat: 37.5789, lng: 126.9636 },
      { lat: 37.5812, lng: 126.9612 },
      { lat: 37.5831, lng: 126.9598 },
      { lat: 37.5841, lng: 126.9585 },
      { lat: 37.5849, lng: 126.9578 },
    ],
  },
  {
    id: 'achasan',
    name: '아차산',
    courseName: '해맞이길 고구려정 코스',
    region: '서울 광진구',
    elevationM: 296,
    difficulty: 1,
    exp: 120,
    distanceKm: 4.2,
    estimatedMinutes: 100,
    summary: '완만한 암반 능선과 한강 조망이 어우러져 사계절 부담 없이 오를 수 있는 해맞이 길',
    emoji: '🌅',
    imageUrl: MOUNTAIN_PHOTOS.summitSunrise,
    coordinates: [
      { lat: 37.5519, lng: 127.0998 },
      { lat: 37.5554, lng: 127.1014 },
      { lat: 37.5592, lng: 127.1021 },
      { lat: 37.5633, lng: 127.1029 },
      { lat: 37.5672, lng: 127.1028 },
      { lat: 37.5711, lng: 127.1022 },
    ],
  },
  {
    id: 'cheonggyesan',
    name: '청계산',
    courseName: '원터골 매봉 코스',
    region: '서울 서초·성남',
    elevationM: 582,
    difficulty: 2,
    exp: 180,
    distanceKm: 5.4,
    estimatedMinutes: 140,
    summary: '울창한 숲길과 나무 계단이 이어지며 서울 남부 능선을 시원하게 조망하는 대표 중급 코스',
    emoji: '🌲',
    imageUrl: MOUNTAIN_PHOTOS.granitePeaks,
    coordinates: [
      { lat: 37.4452, lng: 127.0566 },
      { lat: 37.4401, lng: 127.0531 },
      { lat: 37.4342, lng: 127.0499 },
      { lat: 37.4295, lng: 127.0468 },
      { lat: 37.4241, lng: 127.0441 },
      { lat: 37.4198, lng: 127.0419 },
      { lat: 37.4184, lng: 127.0408 },
    ],
  },
  {
    id: 'gwanaksan',
    name: '관악산',
    courseName: '사당능선 연주대 코스',
    region: '서울 관악구',
    elevationM: 632,
    difficulty: 3,
    exp: 260,
    distanceKm: 6.8,
    estimatedMinutes: 190,
    summary: '바위 능선과 가파른 화강암 암릉이 연속되어 바위 타는 재미가 뛰어난 도심 암산 코스',
    emoji: '🪨',
    imageUrl: MOUNTAIN_PHOTOS.twilightRidge,
    coordinates: [
      { lat: 37.4754, lng: 126.9815 },
      { lat: 37.4691, lng: 126.9768 },
      { lat: 37.4622, lng: 126.9721 },
      { lat: 37.4561, lng: 126.9682 },
      { lat: 37.4508, lng: 126.9659 },
      { lat: 37.4465, lng: 126.9648 },
      { lat: 37.4446, lng: 126.9641 },
    ],
  },
  {
    id: 'bukhansan',
    name: '북한산',
    courseName: '백운탐방지원센터 백운대 코스',
    region: '경기 고양·서울 강북',
    elevationM: 836,
    difficulty: 3,
    exp: 300,
    distanceKm: 4.6,
    estimatedMinutes: 165,
    summary: '서울 최고봉 백운대의 거대한 화강암 슬랩과 인수봉의 위용을 마주하는 정통 명산 코스',
    emoji: '⛰️',
    imageUrl: MOUNTAIN_PHOTOS.granitePeaks,
    coordinates: [
      { lat: 37.6584, lng: 126.9935 },
      { lat: 37.6587, lng: 126.9888 },
      { lat: 37.6589, lng: 126.9841 },
      { lat: 37.6586, lng: 126.9806 },
      { lat: 37.6584, lng: 126.9789 },
      { lat: 37.6586, lng: 126.9780 },
    ],
  },
  {
    id: 'dobongsan',
    name: '도봉산',
    courseName: '마당바위 신선대 코스',
    region: '서울 도봉구',
    elevationM: 740,
    difficulty: 3,
    exp: 280,
    distanceKm: 6.2,
    estimatedMinutes: 180,
    summary: '자운봉과 만장봉을 곁에 두고 탁 트인 마당바위를 거쳐 신선대 암봉에 오르는 코스',
    emoji: '🦅',
    imageUrl: MOUNTAIN_PHOTOS.summitSunrise,
    coordinates: [
      { lat: 37.6895, lng: 127.0432 },
      { lat: 37.6918, lng: 127.0355 },
      { lat: 37.6944, lng: 127.0281 },
      { lat: 37.6968, lng: 127.0226 },
      { lat: 37.6982, lng: 127.0182 },
      { lat: 37.6987, lng: 127.0156 },
    ],
  },
  {
    id: 'seoraksan',
    name: '설악산',
    courseName: '소공원 공룡능선 종주 코스',
    region: '강원 속초·인제',
    elevationM: 1708,
    difficulty: 4,
    exp: 480,
    distanceKm: 19.1,
    estimatedMinutes: 600,
    summary: '천불동계곡과 1275봉 기암괴석 능선을 넘어 대청봉까지 이어지는 대한민국 최고 난이도 종주',
    emoji: '🏔️',
    imageUrl: MOUNTAIN_PHOTOS.granitePeaks,
    coordinates: [
      { lat: 38.1731, lng: 128.4856 },
      { lat: 38.1636, lng: 128.4721 },
      { lat: 38.1552, lng: 128.4584 },
      { lat: 38.1465, lng: 128.4622 },
      { lat: 38.1381, lng: 128.4658 },
      { lat: 38.1299, lng: 128.4651 },
      { lat: 38.1258, lng: 128.4648 },
      { lat: 38.1194, lng: 128.4656 },
    ],
  },
  {
    id: 'hallasan',
    name: '한라산',
    courseName: '성판악 백록담 정상 코스',
    region: '제주 서귀포',
    elevationM: 1947,
    difficulty: 4,
    exp: 450,
    distanceKm: 19.2,
    estimatedMinutes: 540,
    summary: '삼나무 숲과 진달래밭을 지나 대한민국 최고봉 백록담 분화구에 다다르는 장거리 성취 코스',
    emoji: '🌋',
    imageUrl: MOUNTAIN_PHOTOS.summitSunrise,
    coordinates: [
      { lat: 33.3849, lng: 126.6197 },
      { lat: 33.3792, lng: 126.5978 },
      { lat: 33.3746, lng: 126.5784 },
      { lat: 33.3703, lng: 126.5579 },
      { lat: 33.3642, lng: 126.5419 },
      { lat: 33.3617, lng: 126.5292 },
    ],
  },
];

export interface TierMetadata {
  tier: ClimberTier;
  stageName: string;
  emoji: string;
  title: string;
  subtitle: string;
  loreQuote: string;
  minCerts: number;
  badgeColor: string;
  description: string;
}

export const TIER_ORDER: ClimberTier[] = ['초보자', '중급자', '상급자', '산군'];

export const TIER_INFO: Record<ClimberTier, TierMetadata> = {
  초보자: {
    tier: '초보자',
    stageName: '아기',
    emoji: '🐾',
    title: '아기 호랑이 · 초보자',
    subtitle: '산행을 막 시작한 귀여운 아기 호랑이',
    loreQuote:
      '아기 호랑이는 나무 껍질에 작은 발톱 자국을 내며 자기 구역을 익히기 시작합니다.',
    minCerts: 0,
    badgeColor: '#A8A29E',
    description: '인증 2개 달성 시 중성체(중급자)로 성장',
  },
  중급자: {
    tier: '중급자',
    stageName: '중성체',
    emoji: '🐯',
    title: '중성체 호랑이 · 중급자',
    subtitle: '능선을 누비는 활발한 탐험가 호랑이',
    loreQuote:
      '야생의 호랑이는 이동 경로마다 발톱 흔적을 남겨 자신의 활동 반경을 표시합니다.',
    minCerts: 2,
    badgeColor: '#F59E0B',
    description: '인증 4개 또는 고난도(★3↑) 2개 완등 시 성체(상급자)로 성장',
  },
  상급자: {
    tier: '상급자',
    stageName: '성체',
    emoji: '🐅',
    title: '성체 호랑이 · 상급자',
    subtitle: '험한 능선도 거뜬한 듬직한 산악 호랑이',
    loreQuote:
      '굵고 깊게 파인 발톱 자국은 다른 맹수들에게 이 산의 주인이 누구인지 조용히 알려줍니다.',
    minCerts: 4,
    badgeColor: '#F97316',
    description: '인증 7개 달성 시 산군으로 최종 승급',
  },
  산군: {
    tier: '산군',
    stageName: '산군',
    emoji: '👑',
    title: '산군 · 최고 등급',
    subtitle: '산 곳곳에 영역을 새긴 전설의 산군',
    loreQuote:
      '진정한 산군은 포효하지 않습니다. 산 곳곳에 남겨진 선명한 발톱 자국만으로 영역을 증명합니다.',
    minCerts: 7,
    badgeColor: '#EF4444',
    description: '최고 등급 산군 도달 완료',
  },
};

export function calculateTier(
  certCount: number,
  certifiedMountainIds: string[]
): ClimberTier {
  const highDifficultyCompleted = certifiedMountainIds.filter((id) => {
    const m = KOREAN_MOUNTAINS.find((item) => item.id === id);
    return m && m.difficulty >= 3;
  }).length;

  if (certCount >= 7 || certifiedMountainIds.length >= 7) {
    return '산군';
  }
  if (certCount >= 4 || highDifficultyCompleted >= 2) {
    return '상급자';
  }
  if (certCount >= 2) {
    return '중급자';
  }
  return '초보자';
}

export function getTierProgress(
  tier: ClimberTier,
  certCount: number
): {
  nextTier: ClimberTier | null;
  progressPercent: number;
  remainingLabel: string;
} {
  if (tier === '초보자') {
    const target = 2;
    const pct = Math.min(100, Math.round((certCount / target) * 100));
    const left = Math.max(0, target - certCount);
    return {
      nextTier: '중급자',
      progressPercent: pct,
      remainingLabel: `중성체(중급자)까지 인증 ${left}개 남음`,
    };
  }
  if (tier === '중급자') {
    const target = 4;
    const base = 2;
    const pct = Math.min(
      100,
      Math.max(10, Math.round(((certCount - base) / (target - base)) * 100))
    );
    const left = Math.max(1, target - certCount);
    return {
      nextTier: '상급자',
      progressPercent: pct,
      remainingLabel: `성체(상급자)까지 인증 ${left}개 (또는 ★3↑ 산 2개)`,
    };
  }
  if (tier === '상급자') {
    const target = 7;
    const base = 4;
    const pct = Math.min(
      100,
      Math.max(
        12,
        Math.round(((Math.max(certCount, base) - base) / (target - base)) * 100)
      )
    );
    const left = Math.max(1, target - certCount);
    return {
      nextTier: '산군',
      progressPercent: pct,
      remainingLabel: `산군까지 인증 ${left}개 남음`,
    };
  }
  return {
    nextTier: null,
    progressPercent: 100,
    remainingLabel: '최고 등급 산군 도달 완료',
  };
}

export function formatDurationKorean(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}
