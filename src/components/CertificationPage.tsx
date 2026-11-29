import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Camera,
  CheckCircle2,
  Home,
  ImagePlus,
  Loader2,
  Stamp,
} from 'lucide-react';
import { calculateTier } from '../data/mountains';
import { recordMountainCertification } from '../lib/firebase';
import type { MountainCourse, UserProfile } from '../types';
import { EvolvingTigerIcon, TigerClawStampSVG } from './TigerIcons';

interface CertificationPageProps {
  profile: UserProfile;
  mountain: MountainCourse;
  onCompleteToHome: () => void;
}

const SAMPLE_SUMMIT_PHOTO =
  '/src/assets/images/sample_summit_peak_1795877381592.jpg';

function getTodayFormatted(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

export const CertificationPage: React.FC<CertificationPageProps> = ({
  profile,
  mountain,
  onCompleteToHome,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoSource, setPhotoSource] = useState<'upload' | 'sample'>('sample');
  const [isStamped, setIsStamped] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState(false);

  const todayLabel = useMemo(() => getTodayFormatted(), []);

  // Revoke object URL on change/unmount
  useEffect(() => {
    return () => {
      if (photoUrl && photoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(photoUrl);
      }
    };
  }, [photoUrl]);

  const projectedCertifiedIds = useMemo(() => {
    return profile.certifiedMountainIds.includes(mountain.id)
      ? profile.certifiedMountainIds
      : [...profile.certifiedMountainIds, mountain.id];
  }, [profile.certifiedMountainIds, mountain.id]);

  const projectedTier = useMemo(
    () => calculateTier(profile.certCount + 1, projectedCertifiedIds),
    [profile.certCount, projectedCertifiedIds]
  );

  const willPromote = projectedTier !== profile.tier;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPhotoUrl(objectUrl);
    setPhotoSource('upload');
    setPhotoLoadError(false);
    setIsStamped(false);
    setSaveError(null);
  };

  const handleUseSamplePhoto = () => {
    setPhotoUrl(SAMPLE_SUMMIT_PHOTO);
    setPhotoSource('sample');
    setPhotoLoadError(false);
    setIsStamped(false);
    setSaveError(null);
  };

  const handleApplyStamp = () => {
    if (!photoUrl) return;
    setIsStamped(true);
    setSaveError(null);
  };

  const handleCompleteAndReturn = async () => {
    if (!isStamped || isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      await recordMountainCertification({
        profile,
        mountain,
        stampedDate: todayLabel,
        photoSource,
      });
      onCompleteToHome();
    } catch (err) {
      console.error(err);
      setSaveError('인증 저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0E]">
      {/* Top Celebration Header */}
      <header className="px-5 pt-6 pb-5 bg-gradient-to-b from-[#1F110A] to-[#0B0B0E] border-b border-[#2A201B]">
        <div className="flex items-center gap-2 text-xs font-bold text-[#FB923C]">
          <Award className="w-4 h-4" />
          <span>
            {mountain.emoji} 정상 완등 달성 · +{mountain.exp} EXP
          </span>
        </div>
        <h1 className="text-xl font-extrabold text-white tracking-tight mt-1.5 text-balance leading-snug">
          축하합니다! {mountain.name} 정상에 도착했습니다!
        </h1>
        <p className="text-xs text-[#A8A29E] mt-1">
          {mountain.courseName} · 해발 {mountain.elevationM.toLocaleString()}m
        </p>
      </header>

      <main className="flex-1 px-5 py-5 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Summit Photo Upload & Stamp Preview Area */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#E7E5E4]">
                정상 인증 사진
              </span>
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold text-[#FB923C] hover:underline cursor-pointer"
                >
                  다른 사진 선택
                </button>
              )}
            </div>

            <div className="relative w-full aspect-[4/3] bg-[#141418] border border-[#2C2C36] rounded-md overflow-hidden flex items-center justify-center">
              {photoUrl && !photoLoadError ? (
                <img
                  src={photoUrl}
                  alt={`${mountain.name} 정상 인증 사진`}
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoLoadError(true)}
                  className="w-full h-full object-cover"
                />
              ) : photoUrl && photoLoadError ? (
                <div className="w-full h-full bg-gradient-to-br from-[#23140D] via-[#141418] to-[#0B0B0E] flex flex-col items-center justify-center p-4 text-center">
                  <Camera className="w-8 h-8 text-[#F97316] mb-2" />
                  <p className="text-sm font-bold text-white">
                    {mountain.name} 정상 인증 카드
                  </p>
                  <p className="text-xs text-[#A8A29E] mt-1">
                    {todayLabel} 완등 기록
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-full flex flex-col items-center justify-center p-6 text-center hover:bg-[#191920] transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-md bg-[#1F1F26] border border-[#32323D] flex items-center justify-center text-[#F97316] mb-3">
                    <Camera className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-white">
                    정상에서 찍은 사진 업로드
                  </p>
                  <p className="text-xs text-[#A8A29E] mt-1">
                    터치하여 사진 파일을 선택하거나 아래 샘플 사진을 사용하세요
                  </p>
                </button>
              )}

              {/* Animated Natural Wood-Carved Tiger Claw Stamp Overlay */}
              {isStamped && (
                <motion.div
                  initial={{ scale: 1.65, opacity: 0, rotate: -10 }}
                  animate={{ scale: 1, opacity: 1, rotate: -3 }}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 20,
                  }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/25 p-3"
                >
                  <TigerClawStampSVG
                    tier={projectedTier}
                    mountainName={mountain.name}
                    dateLabel={todayLabel}
                  />
                </motion.div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Upload / Sample Photo Controls */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-11 px-3 bg-[#141418] hover:bg-[#1B1B22] border border-[#2E2E38] text-[#E7E5E4] text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Camera className="w-4 h-4 text-[#F97316]" />
                <span>사진 파일 선택</span>
              </button>

              <button
                type="button"
                onClick={handleUseSamplePhoto}
                className="h-11 px-3 bg-[#141418] hover:bg-[#1B1B22] border border-[#2E2E38] text-[#E7E5E4] text-xs font-semibold rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 text-[#F97316]" />
                <span>샘플 정상 사진 넣기</span>
              </button>
            </div>
          </div>

          {/* Stamp Trigger Button */}
          <button
            type="button"
            onClick={handleApplyStamp}
            disabled={!photoUrl || isStamped}
            className={`w-full h-12 font-bold text-sm rounded-md flex items-center justify-center gap-2 transition-colors ${
              !photoUrl
                ? 'bg-[#17171C] border border-[#26262E] text-[#52525B] cursor-not-allowed'
                : isStamped
                  ? 'bg-[#1D120D] border border-[#EA580C] text-[#FB923C] cursor-default'
                  : 'bg-[#C2410C] hover:bg-[#EA580C] text-white cursor-pointer'
            }`}
          >
            {isStamped ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>호랑이 발톱 인증 마크 찍기 완료</span>
              </>
            ) : (
              <>
                <Stamp className="w-4 h-4" />
                <span>호랑이 발톱 인증 마크 찍기</span>
              </>
            )}
          </button>

          {/* Promotion Alert Card after Stamping */}
          {isStamped && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="p-4 bg-[#141418] border border-[#EA580C]/70 rounded-md flex items-center gap-3.5"
            >
              <EvolvingTigerIcon
                tier={projectedTier}
                className="w-14 h-14 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#F97316]">
                  {willPromote
                    ? `등급 승급 달성! ${profile.tier} → ${projectedTier}`
                    : `현재 등급 유지 · ${projectedTier}`}
                </div>
                <p className="text-xs text-[#D6D3D1] mt-1 leading-relaxed">
                  {willPromote
                    ? `축하합니다! 새로운 호랑이의 기운을 받아 '${projectedTier}' 등급으로 승급했습니다.`
                    : `발톱 인증 +1개, +${mountain.exp} EXP가 누적됩니다.`}
                </p>
              </div>
            </motion.div>
          )}

          {saveError && (
            <div
              role="alert"
              className="p-3 bg-[#2A120A] border border-[#EA580C]/60 rounded-md text-xs text-[#FED7AA]"
            >
              {saveError}
            </div>
          )}
        </div>

        {/* Final Complete & Return Home CTA */}
        <button
          type="button"
          onClick={handleCompleteAndReturn}
          disabled={!isStamped || isSaving}
          className={`w-full h-13 font-extrabold text-sm rounded-md flex items-center justify-center gap-2 transition-all ${
            isStamped
              ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-[0_0_20px_rgba(234,88,12,0.4)] cursor-pointer'
              : 'bg-[#17171C] border border-[#26262E] text-[#52525B] cursor-not-allowed'
          }`}
        >
          {isSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Home className="w-4 h-4" />
          )}
          <span>
            {isSaving
              ? '인증 기록 저장 중...'
              : '인증 완료 및 홈으로 돌아가기'}
          </span>
        </button>
      </main>
    </div>
  );
};
