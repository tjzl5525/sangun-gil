import React, { useMemo, useState } from 'react';
import { ChevronRight, Compass, History, LogOut, Star, X } from 'lucide-react';
import {
  formatDurationKorean,
  getTierProgress,
  KOREAN_MOUNTAINS,
  TIER_INFO,
} from '../data/mountains';
import type {
  HikeCertificationRecord,
  MountainCourse,
  UserProfile,
} from '../types';
import {
  BrandLogoMark,
  EvolvingTigerIcon,
  TigerClawStampSVG,
} from './TigerIcons';

interface HomePageProps {
  profile: UserProfile;
  certifications: HikeCertificationRecord[];
  onSelectMountain: (mountain: MountainCourse) => void;
  onLogout: () => void;
}

type SortFilter = 'recommended' | 'difficulty' | 'uncompleted' | 'completed';

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  certifications,
  onSelectMountain,
  onLogout,
}) => {
  const [filter, setFilter] = useState<SortFilter>('recommended');
  const [showHistory, setShowHistory] = useState(false);
  const [pendingMountain, setPendingMountain] =
    useState<MountainCourse | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const tierMeta = TIER_INFO[profile.tier];
  const progressInfo = getTierProgress(profile.tier, profile.certCount);
  const certifiedSet = useMemo(
    () => new Set(profile.certifiedMountainIds),
    [profile.certifiedMountainIds]
  );

  const filteredMountains = useMemo(() => {
    const base = [...KOREAN_MOUNTAINS];
    if (filter === 'difficulty') {
      return base.sort(
        (a, b) => a.difficulty - b.difficulty || a.distanceKm - b.distanceKm
      );
    }
    if (filter === 'uncompleted') {
      return base.filter((m) => !certifiedSet.has(m.id));
    }
    if (filter === 'completed') {
      return base.filter((m) => certifiedSet.has(m.id));
    }
    return base.sort((a, b) => {
      const aDone = certifiedSet.has(a.id) ? 1 : 0;
      const bDone = certifiedSet.has(b.id) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return a.difficulty - b.difficulty;
    });
  }, [filter, certifiedSet]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0E]">
      {/* Compact Top App Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 bg-[#0B0B0E]/95 backdrop-blur-md border-b border-[#22222A] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogoMark className="w-8 h-8 shrink-0" />
          <span className="text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            산군의 길
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span className="text-xs font-medium text-[#D6D3D1] truncate max-w-[120px] mr-1">
            {profile.nickname}
          </span>
          {certifications.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              aria-label="등산 인증 기록 보기"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A29E] hover:text-[#F97316] transition-colors cursor-pointer"
            >
              <History className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            aria-label="로그아웃"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A29E] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          {/* Top Climber Rank Profile Card with 2D Anime Evolving Tiger */}
          <section
            aria-label="내 등급 프로필"
            className="bg-[#141418] border border-[#2C2C36] rounded-md p-4 space-y-4"
          >
            <div className="flex items-center gap-4">
              <EvolvingTigerIcon
                tier={profile.tier}
                className="w-[78px] h-[78px] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FB923C]">
                  <span aria-hidden="true">{tierMeta.emoji}</span>
                  <span>성장 단계 · {tierMeta.stageName}</span>
                </div>
                <h2 className="text-lg font-extrabold text-white tracking-tight mt-0.5 truncate">
                  {tierMeta.title}
                </h2>
                <p className="text-xs text-[#A8A29E] mt-0.5 truncate">
                  {tierMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#22222A]">
              <div>
                <div className="text-[11px] text-[#A8A29E]">
                  🐾 호랑이 발톱 인증
                </div>
                <div className="text-xl font-extrabold text-white font-mono-num mt-0.5">
                  {profile.certCount}
                  <span className="text-xs font-normal text-[#A8A29E] ml-1">
                    개 ({profile.certifiedMountainIds.length}/
                    {KOREAN_MOUNTAINS.length}산)
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8A29E]">
                  🔥 누적 산행 경험치
                </div>
                <div className="text-xl font-extrabold text-[#F97316] font-mono-num mt-0.5">
                  {profile.totalExp.toLocaleString()}
                  <span className="text-xs font-normal text-[#A8A29E] ml-1">
                    EXP
                  </span>
                </div>
              </div>
            </div>

            {/* Tier Promotion Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#E7E5E4]">
                  등급 승급 게이지
                </span>
                <span className="text-[#FB923C] font-mono-num font-semibold">
                  {progressInfo.progressPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full bg-[#09090B] border border-[#27272F] rounded-[3px] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#C2410C] to-[#F97316] transition-all duration-300"
                  style={{ width: `${progressInfo.progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-[#A8A29E]">
                {progressInfo.remainingLabel}
              </p>
            </div>
          </section>

          {/* Mountain & Course List Section */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                <span aria-hidden="true">🏔️</span>
                <span>도전할 한국 명산 코스</span>
              </h2>
              <span className="text-xs text-[#A8A29E] font-mono-num">
                총 {filteredMountains.length}개
              </span>
            </div>

            {/* Interactive Filter / Sort Tabs */}
            <div
              role="tablist"
              aria-label="산 목록 정렬 및 필터"
              className="grid grid-cols-4 gap-1 p-1 bg-[#141418] border border-[#26262E] rounded-md"
            >
              {(
                [
                  ['recommended', '추천순'],
                  ['difficulty', '난이도순'],
                  ['uncompleted', '미완등'],
                  ['completed', '완등'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={`h-9 text-xs font-semibold rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === key
                      ? 'bg-[#EA580C] text-white'
                      : 'text-[#A8A29E] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Course Cards */}
            {filteredMountains.length === 0 ? (
              <div className="bg-[#141418] border border-[#26262E] rounded-md p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#E7E5E4]">
                  해당 조건의 산이 없습니다
                </p>
                <p className="text-xs text-[#A8A29E]">
                  {filter === 'completed'
                    ? '첫 등산을 완료하고 호랑이 발톱 인증 마크를 찍어보세요.'
                    : '모든 명산을 완등했습니다! 산군의 경지에 오르셨습니다.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {filteredMountains.map((mountain) => {
                  const isCertified = certifiedSet.has(mountain.id);
                  const imgBroken = failedImages[mountain.id];

                  return (
                    <button
                      key={mountain.id}
                      type="button"
                      onClick={() => setPendingMountain(mountain)}
                      className={`w-full text-left relative overflow-hidden bg-[#141418] hover:bg-[#191920] border transition-colors rounded-md cursor-pointer group ${
                        isCertified
                          ? 'border-[#EA580C]/75'
                          : 'border-[#26262E] hover:border-[#F97316]/60'
                      }`}
                    >
                      {/* Mountain Photo Banner */}
                      <div className="relative h-28 w-full overflow-hidden bg-[#0E0E12]">
                        {!imgBroken ? (
                          <img
                            src={mountain.imageUrl}
                            alt={`${mountain.name} 풍경`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [mountain.id]: true,
                              }))
                            }
                            className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#23140D] via-[#141418] to-[#0B0B0E] flex items-center justify-center text-3xl">
                            <span>{mountain.emoji}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-[#141418]/45 to-black/20" />

                        <div className="absolute inset-x-0 bottom-0 px-4 pb-2.5 flex items-baseline gap-2 pr-20">
                          <span
                            className="text-lg leading-none drop-shadow"
                            aria-hidden="true"
                          >
                            {mountain.emoji}
                          </span>
                          <h3 className="text-lg font-extrabold text-white group-hover:text-[#FB923C] transition-colors drop-shadow">
                            {mountain.name}
                          </h3>
                          <span className="text-xs text-[#E7E5E4] font-mono-num drop-shadow">
                            {mountain.elevationM.toLocaleString()}m
                          </span>
                        </div>

                        {isCertified && (
                          <div className="absolute top-2 right-2 pointer-events-none select-none transform -rotate-3">
                            <TigerClawStampSVG compact tier={profile.tier} />
                          </div>
                        )}
                      </div>

                      {/* Card Details Body */}
                      <div className="px-4 pb-4 pt-1.5 space-y-2.5">
                        <p className="text-sm font-semibold text-[#E7E5E4] truncate">
                          {mountain.courseName}
                        </p>

                        <div className="pt-2.5 border-t border-[#22222A] flex items-center justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-[#D6D3D1]">
                                난이도
                              </span>
                              <span
                                className="flex items-center gap-0.5"
                                aria-label={`난이도 ${mountain.difficulty}점`}
                              >
                                {[1, 2, 3, 4].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-3.5 h-3.5 ${
                                      star <= mountain.difficulty
                                        ? 'fill-[#F97316] text-[#F97316]'
                                        : 'text-[#3F3F46]'
                                    }`}
                                  />
                                ))}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#A8A29E] font-mono-num">
                              <span className="font-sans">{mountain.region}</span>
                              <span aria-hidden="true">·</span>
                              <span>{mountain.distanceKm.toFixed(1)} km</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-sans">
                                {formatDurationKorean(mountain.estimatedMinutes)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#FB923C] font-semibold">
                                +{mountain.exp} EXP
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-xs font-semibold text-[#F97316] shrink-0">
                            <span>{isCertified ? '재등산' : '등산'}</span>
                            <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Bottom Tier-Linked Worldbuilding Tip (Game Loading Screen Style) */}
        <footer className="mt-2 pt-4 pb-3 border-t border-[#22222A]">
          <div className="bg-[#111115] border border-[#22222A] rounded-md px-4 py-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#A8A29E]">
              <span className="font-semibold text-[#FB923C]">
                산행 기록 · {tierMeta.stageName} 단계
              </span>
              <span>TIP</span>
            </div>
            <p className="text-xs text-[#D6D3D1] leading-relaxed">
              {tierMeta.loreQuote}
            </p>
          </div>
        </footer>
      </main>

      {/* Adventure Start Confirmation Modal ("모험을 시작하시겠어요?") */}
      {pendingMountain && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="start-adventure-title"
        >
          <div className="w-full max-w-[380px] bg-[#141418] border border-[#2E2E38] rounded-md p-5 space-y-5 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <EvolvingTigerIcon
                tier={profile.tier}
                showBadge={false}
                className="w-14 h-14 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FB923C]">
                  <Compass className="w-3.5 h-3.5" />
                  <span>
                    {pendingMountain.emoji} {pendingMountain.name} (
                    {pendingMountain.elevationM.toLocaleString()}m)
                  </span>
                </div>
                <h3
                  id="start-adventure-title"
                  className="text-lg font-extrabold text-white mt-1"
                >
                  모험을 시작하시겠어요?
                </h3>
                <p className="text-xs text-[#A8A29E] mt-1 leading-relaxed">
                  {pendingMountain.courseName} · {pendingMountain.distanceKm.toFixed(1)} km ·{' '}
                  {formatDurationKorean(pendingMountain.estimatedMinutes)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPendingMountain(null)}
                className="h-11 bg-[#1B1B22] hover:bg-[#24242D] border border-[#32323D] text-[#E7E5E4] text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                아니오
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = pendingMountain;
                  setPendingMountain(null);
                  onSelectMountain(chosen);
                }}
                className="h-11 bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-bold rounded-md transition-colors cursor-pointer"
              >
                예, 시작하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certification History Drawer */}
      {showHistory && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="호랑이 발톱 인증 기록"
        >
          <div className="w-full max-w-[480px] max-h-[80vh] bg-[#141418] border-t border-x border-[#2E2E38] rounded-t-lg flex flex-col">
            <div className="px-4 h-14 border-b border-[#24242C] flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span aria-hidden="true">🐾</span>
                <span>나의 호랑이 발톱 인증 기록 ({certifications.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                aria-label="닫기"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#A8A29E] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5">
              {certifications.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-[#0B0B0E] border border-[#24242C] rounded-md flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {item.mountainName} · {item.courseName}
                    </div>
                    <div className="text-xs text-[#A8A29E] font-mono-num mt-0.5">
                      {item.stampedDate} · +{item.earnedExp} EXP
                    </div>
                  </div>
                  <TigerClawStampSVG
                    compact
                    tier={profile.tier}
                    className="w-12 h-12 shrink-0"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
