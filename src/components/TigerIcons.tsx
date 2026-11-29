import React, { useState } from 'react';
import type { ClimberTier } from '../types';

const TIGER_IMAGES: Record<
  ClimberTier,
  { src: string; alt: string; emoji: string; border: string }
> = {
  초보자: {
    src: '/sangun-gil/src/assets/images/anime_tiger_baby_1795934870191.jpg',
    alt: '귀여운 2D 아기 호랑이 캐릭터',
    emoji: '🐾',
    border: 'border-[#78716C]',
  },
  중급자: {
    src: '/sangun-gil/src/assets/images/anime_tiger_juvenile_1795934869856.jpg',
    alt: '활기찬 2D 중성체 호랑이 캐릭터',
    emoji: '🐯',
    border: 'border-[#F59E0B]',
  },
  상급자: {
    src: '/sangun-gil/src/assets/images/anime_tiger_adult_1795934870552.jpg',
    alt: '듬직한 2D 성체 호랑이 캐릭터',
    emoji: '🐅',
    border: 'border-[#F97316]',
  },
  산군: {
    src: '/sangun-gil/src/assets/images/anime_tiger_sangun_1795934870790.jpg',
    alt: '위엄 있는 2D 산군 호랑이 캐릭터',
    emoji: '👑',
    border: 'border-[#EF4444]',
  },
};

const WOOD_CLAW_IMAGES: Record<
  ClimberTier,
  {
    src: string;
    alt: string;
    compactSizeClass: string;
    fullSizeClass: string;
    frameClass: string;
    badgeLabel: string;
    plaqueClass: string;
  }
> = {
  초보자: {
    src: '/sangun-gil/src/assets/images/claw_wood_baby_1795935316478.jpg',
    alt: '나무 껍질에 새긴 작고 여린 아기 호랑이 발톱 자국',
    compactSizeClass: 'w-12 h-12',
    fullSizeClass: 'w-36 h-36',
    frameClass: 'border-2 border-[#78716C] shadow-md',
    badgeLabel: '🐾 완등',
    plaqueClass: 'bg-[#181411]/95 border-[#78716C] text-[#E7E5E4]',
  },
  중급자: {
    src: '/sangun-gil/src/assets/images/claw_wood_juvenile_1795935316619.jpg',
    alt: '나무 껍질에 선명히 파인 중성체 호랑이 발톱 자국',
    compactSizeClass: 'w-14 h-14',
    fullSizeClass: 'w-44 h-44',
    frameClass: 'border-2 border-[#D97706] shadow-lg',
    badgeLabel: '🐾 완등',
    plaqueClass: 'bg-[#18130E]/95 border-[#D97706] text-[#FEF3C7]',
  },
  상급자: {
    src: '/sangun-gil/src/assets/images/claw_wood_adult_1795935317636.jpg',
    alt: '고목 깊숙이 패인 굵은 성체 호랑이 발톱 자국',
    compactSizeClass: 'w-16 h-16',
    fullSizeClass: 'w-52 h-52',
    frameClass: 'border-2 border-[#EA580C] shadow-[0_6px_18px_rgba(0,0,0,0.75)]',
    badgeLabel: '🐾 완등',
    plaqueClass: 'bg-[#17110D]/95 border-[#EA580C] text-[#FED7AA]',
  },
  산군: {
    src: '/sangun-gil/src/assets/images/claw_wood_sangun_1795935318690.jpg',
    alt: '영험하고 신성한 기운이 서린 산군의 깊은 발톱 자국',
    compactSizeClass: 'w-[72px] h-[72px]',
    fullSizeClass: 'w-60 h-60',
    frameClass:
      'border-2 border-[#FBBF24] ring-2 ring-[#FDE68A]/45 shadow-[0_0_28px_rgba(251,191,36,0.45)]',
    badgeLabel: '✨ 산군',
    plaqueClass: 'bg-[#14110B]/95 border-[#FBBF24] text-[#FEF3C7]',
  },
};

const BRAND_TIGER_IMAGE =
  '/sangun-gil/src/assets/images/anime_tiger_baby_1795934870191.jpg';

export const BrandLogoMark: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-[6px] bg-[#141418] border-2 border-[#EA580C] shadow-[0_0_12px_rgba(234,88,12,0.35)] flex items-center justify-center ${className}`}
    >
      {!failed ? (
        <img
          src={BRAND_TIGER_IMAGE}
          alt="산군의 길 호랑이 캐릭터 로고"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <span className="text-xl leading-none" role="img" aria-label="호랑이">
          🐯
        </span>
      )}
    </div>
  );
};

export const EvolvingTigerIcon: React.FC<{
  tier: ClimberTier;
  className?: string;
  showBadge?: boolean;
  roundedFull?: boolean;
}> = ({
  tier,
  className = 'w-16 h-16',
  showBadge = true,
  roundedFull = false,
}) => {
  const [failed, setFailed] = useState(false);
  const config = TIGER_IMAGES[tier];

  return (
    <div
      className={`relative overflow-hidden ${
        roundedFull ? 'rounded-full' : 'rounded-md'
      } bg-[#141418] border-2 ${config.border} shadow-lg ${className}`}
    >
      {!failed ? (
        <img
          src={config.src}
          alt={config.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-3xl bg-gradient-to-br from-[#23140D] to-[#0B0B0E]">
          <span role="img" aria-label={config.alt}>
            {config.emoji}
          </span>
        </div>
      )}

      {showBadge && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />
          <span
            className="absolute bottom-1 right-1 text-sm leading-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] select-none"
            aria-hidden="true"
          >
            {config.emoji}
          </span>
        </>
      )}
    </div>
  );
};

export const TigerClawStampSVG: React.FC<{
  tier?: ClimberTier;
  mountainName?: string;
  dateLabel?: string;
  compact?: boolean;
  className?: string;
}> = ({
  tier = '초보자',
  mountainName,
  dateLabel,
  compact = false,
  className,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const claw = WOOD_CLAW_IMAGES[tier];
  const isSangun = tier === '산군';

  if (compact) {
    return (
      <div
        className={`relative rounded-md bg-[#120F0C] overflow-hidden flex flex-col items-center justify-center ${claw.frameClass} ${
          className || claw.compactSizeClass
        }`}
        aria-label={claw.alt}
      >
        {!imgFailed ? (
          <img
            src={claw.src}
            alt={claw.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <span className="text-xl" role="img" aria-label="발톱 흔적">
            🐾
          </span>
        )}
        {isSangun && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#F59E0B]/20 via-transparent to-[#FEF3C7]/15 pointer-events-none" />
        )}
        <div
          className={`absolute inset-x-0 bottom-0 border-t py-0.5 px-1 text-center ${claw.plaqueClass}`}
        >
          <span className="text-[9px] font-extrabold tracking-tight whitespace-nowrap">
            {claw.badgeLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center select-none ${
        className || claw.fullSizeClass
      }`}
      aria-label={claw.alt}
    >
      {/* Natural Wood-Carved Claw Medallion */}
      <div
        className={`relative w-full h-full rounded-md overflow-hidden bg-[#120F0C] ${claw.frameClass}`}
      >
        {!imgFailed ? (
          <img
            src={claw.src}
            alt={claw.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl bg-[#18130E]">
            <span role="img" aria-label="발톱 흔적">
              🐾
            </span>
          </div>
        )}

        {/* Sacred subtle golden mist vignette strictly for 산군 */}
        {isSangun && (
          <div className="absolute inset-0 bg-gradient-to-tr from-[#F59E0B]/20 via-transparent to-[#FEF08A]/20 pointer-events-none" />
        )}

        {/* Crisp Carved Plaque Overlay at Bottom */}
        <div
          className={`absolute inset-x-2 bottom-2.5 border rounded-[4px] px-2.5 py-1.5 text-center shadow-lg ${claw.plaqueClass}`}
        >
          <div className="text-xs font-extrabold tracking-tight flex items-center justify-center gap-1 whitespace-nowrap">
            <span aria-hidden="true">{isSangun ? '✨' : '🐾'}</span>
            <span>
              {mountainName
                ? isSangun
                  ? `${mountainName} 산군 영역`
                  : `${mountainName} 영역 표시`
                : '정상 영역 인증'}
            </span>
          </div>
          {dateLabel && (
            <div className="text-[10px] font-bold opacity-85 font-mono-num mt-0.5">
              {dateLabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
