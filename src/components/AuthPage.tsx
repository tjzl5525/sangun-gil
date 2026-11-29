import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { AlertCircle, Eye, EyeOff, Loader2, LogIn, UserPlus } from 'lucide-react';
import { auth, ensureUserProfile, googleProvider } from '../lib/firebase';
import { BrandLogoMark } from './TigerIcons';

interface AuthPageProps {
  onAuthSuccess: () => void;
}

const LOGIN_HERO_IMAGE = '/src/assets/images/login_mountain_hero_1795877380759.jpg';

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setErrorMsg(null);
  };

  const mapFirebaseAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';

    switch (code) {
      case 'auth/invalid-email':
        return '올바른 이메일 형식을 입력해 주세요.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return '이메일 또는 비밀번호가 일치하지 않습니다.';
      case 'auth/email-already-in-use':
        return '이미 가입된 이메일 주소입니다. 로그인해 주세요.';
      case 'auth/weak-password':
        return '비밀번호는 최소 6자 이상으로 설정해 주세요.';
      case 'auth/operation-not-allowed':
        return 'Firebase 콘솔(Authentication → Sign-in method)에서 이메일/비밀번호 로그인을 활성화하거나, 아래 Google 계정 로그인을 이용해 주세요.';
      case 'auth/popup-closed-by-user':
        return 'Google 로그인 창이 닫혔습니다. 다시 시도해 주세요.';
      case 'auth/too-many-requests':
        return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
      default:
        return '인증 처리 중 오류가 발생했습니다. 입력 정보를 확인해 주세요.';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    const trimmedNickname = nickname.trim();

    if (!trimmedEmail || !password) {
      setErrorMsg('이메일과 비밀번호를 모두 입력해 주세요.');
      return;
    }

    if (mode === 'signup') {
      if (!trimmedNickname) {
        setErrorMsg('사용하실 닉네임을 입력해 주세요.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('비밀번호는 6자 이상 입력해 주세요.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await ensureUserProfile(cred.user);
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        await updateProfile(cred.user, { displayName: trimmedNickname });
        await ensureUserProfile(cred.user, trimmedNickname);
      }
      onAuthSuccess();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(cred.user);
      onAuthSuccess();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0E]">
      {/* Top Hero Banner with Mountain Silhouette & App Title */}
      <div className="relative h-56 w-full overflow-hidden border-b border-[#26262E] bg-[#121216]">
        {!heroImgFailed ? (
          <img
            src={LOGIN_HERO_IMAGE}
            alt="어스름한 노을빛이 비치는 한국 명산 능선"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover object-center opacity-80"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1C120E] via-[#0E0E12] to-[#070709]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-[#0B0B0E]/60 to-black/30" />

        <div className="absolute inset-x-0 bottom-0 p-5 flex items-end gap-3.5">
          <BrandLogoMark className="w-12 h-12 shrink-0 shadow-lg" />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight text-white leading-tight">
              산군의 길
            </h1>
            <p className="text-xs text-[#D6D3D1] mt-1">
              🏔️ 한국 명산 등반 내비게이션 · 🐾 호랑이 발톱 정상 인증
            </p>
          </div>
        </div>
      </div>

      {/* Main Auth Form Container */}
      <div className="flex-1 px-5 py-6 flex flex-col justify-between">
        <div className="space-y-5">
          {/* Segmented Tabs: 로그인 / 회원가입 */}
          <div className="grid grid-cols-2 p-1 bg-[#141418] border border-[#26262E] rounded-md">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`h-10 text-sm font-semibold rounded-[4px] transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-[#A8A29E] hover:text-white'
              }`}
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`h-10 text-sm font-semibold rounded-[4px] transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#EA580C] text-white'
                  : 'text-[#A8A29E] hover:text-white'
              }`}
            >
              회원가입
            </button>
          </div>

          {/* Warning Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3 bg-[#2A120A] border border-[#EA580C]/60 rounded-md text-xs text-[#FED7AA] leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-nickname"
                  className="block text-xs font-semibold text-[#D6D3D1]"
                >
                  닉네임
                </label>
                <input
                  id="auth-nickname"
                  type="text"
                  maxLength={30}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="산에서 불릴 닉네임 (예: 설악산호랑이)"
                  className="w-full h-11 px-3.5 bg-[#141418] border border-[#2C2C36] focus:border-[#F97316] focus:outline-none rounded-md text-sm text-white placeholder:text-[#78716C] transition-colors"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-[#D6D3D1]"
              >
                이메일
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="climber@example.com"
                className="w-full h-11 px-3.5 bg-[#141418] border border-[#2C2C36] focus:border-[#F97316] focus:outline-none rounded-md text-sm text-white placeholder:text-[#78716C] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-[#D6D3D1]"
              >
                비밀번호
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup' ? '6자 이상 입력' : '비밀번호 입력'
                  }
                  className="w-full h-11 pl-3.5 pr-12 bg-[#141418] border border-[#2C2C36] focus:border-[#F97316] focus:outline-none rounded-md text-sm text-white placeholder:text-[#78716C] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? '비밀번호 숨기기' : '비밀번호 보기'
                  }
                  className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#A8A29E] hover:text-white transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isGoogleLoading}
              className="w-full h-12 bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 text-white font-bold text-sm rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : mode === 'login' ? (
                <LogIn className="w-4 h-4" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>
                {mode === 'login' ? '산군의 길 로그인' : '산악인 회원가입'}
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#24242C]" />
            <span className="text-[11px] text-[#78716C]">또는</span>
            <div className="h-px flex-1 bg-[#24242C]" />
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isSubmitting || isGoogleLoading}
            className="w-full h-11 bg-[#141418] hover:bg-[#1C1C22] border border-[#2E2E38] text-[#F5F5F4] font-semibold text-sm rounded-md flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            {isGoogleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#F97316]" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
            )}
            <span>Google 계정으로 계속하기</span>
          </button>
        </div>

        {/* Bottom Switch Mode Link */}
        <div className="pt-6 text-center">
          <button
            type="button"
            onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
            className="min-h-[44px] px-3 text-xs text-[#A8A29E] hover:text-[#F97316] transition-colors cursor-pointer"
          >
            {mode === 'login' ? (
              <>
                처음이신가요?{' '}
                <span className="font-bold text-[#F97316] underline underline-offset-4">
                  회원가입으로 전환하기
                </span>
              </>
            ) : (
              <>
                이미 계정이 있으신가요?{' '}
                <span className="font-bold text-[#F97316] underline underline-offset-4">
                  로그인으로 돌아가기
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
