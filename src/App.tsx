/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { AuthPage } from './components/AuthPage';
import { CertificationPage } from './components/CertificationPage';
import { HikingNavPage } from './components/HikingNavPage';
import { HomePage } from './components/HomePage';
import {
  auth,
  ensureUserProfile,
  subscribeUserCertifications,
  subscribeUserProfile,
} from './lib/firebase';
import type {
  AppPage,
  HikeCertificationRecord,
  MountainCourse,
  UserProfile,
} from './types';

function resolveGoogleMapsApiKey(): string {
  const env = import.meta.env as Record<string, string | undefined>;
  return (
    env.VITE_GOOGLE_MAPS_API_KEY ||
    env.GOOGLE_MAPS_API_KEY ||
    ''
  );
}

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [certifications, setCertifications] = useState<HikeCertificationRecord[]>([]);
  const [currentPage, setCurrentPage] = useState<AppPage>('auth');
  const [selectedMountain, setSelectedMountain] = useState<MountainCourse | null>(
    null
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const mapsApiKey = resolveGoogleMapsApiKey();

  // Listen for Google Maps Platform Tier 1 quota exceeded event
  useEffect(() => {
    const handler = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const initialProfile = await ensureUserProfile(user);
          setProfile(initialProfile);
          setCurrentPage((prev) => (prev === 'auth' ? 'home' : prev));
        } catch (err) {
          console.error('Failed to ensure profile:', err);
        }
      } else {
        setProfile(null);
        setCertifications([]);
        setSelectedMountain(null);
        setCurrentPage('auth');
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Subscribe to Firestore profile & certifications once authenticated
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const unsubProfile = subscribeUserProfile(firebaseUser.uid, (nextProfile) => {
      if (nextProfile) {
        setProfile(nextProfile);
      }
    });

    const unsubCerts = subscribeUserCertifications(
      firebaseUser.uid,
      (nextCerts) => {
        setCertifications(nextCerts);
      }
    );

    return () => {
      unsubProfile();
      unsubCerts();
    };
  }, [authReady, firebaseUser]);

  const handleLogout = async () => {
    await signOut(auth);
    setSelectedMountain(null);
    setCurrentPage('auth');
  };

  const handleSelectMountain = (mountain: MountainCourse) => {
    setSelectedMountain(mountain);
    setCurrentPage('nav');
  };

  const renderContent = () => {
    if (!authReady) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#0B0B0E]">
          <Loader2 className="w-7 h-7 animate-spin text-[#F97316]" />
          <p className="text-xs text-[#A8A29E]">산군의 길 불러오는 중...</p>
        </div>
      );
    }

    if (!firebaseUser || currentPage === 'auth') {
      return (
        <AuthPage
          onAuthSuccess={() => {
            setCurrentPage('home');
          }}
        />
      );
    }

    if (!profile) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#0B0B0E]">
          <Loader2 className="w-7 h-7 animate-spin text-[#F97316]" />
          <p className="text-xs text-[#A8A29E]">등반 프로필 동기화 중...</p>
        </div>
      );
    }

    if (currentPage === 'nav' && selectedMountain) {
      return (
        <HikingNavPage
          mountain={selectedMountain}
          tier={profile.tier}
          onAbandon={() => setCurrentPage('home')}
          onArriveSummit={() => setCurrentPage('cert')}
        />
      );
    }

    if (currentPage === 'cert' && selectedMountain) {
      return (
        <CertificationPage
          profile={profile}
          mountain={selectedMountain}
          onCompleteToHome={() => {
            setSelectedMountain(null);
            setCurrentPage('home');
          }}
        />
      );
    }

    return (
      <HomePage
        profile={profile}
        certifications={certifications}
        onSelectMountain={handleSelectMountain}
        onLogout={handleLogout}
      />
    );
  };

  return (
    <APIProvider
      apiKey={mapsApiKey}
      language="ko"
      region="KR"
      libraries={['routes']}
    >
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Centered 480px Mobile Viewport Container */}
      <div className="min-h-screen w-full bg-[#070709] flex justify-center">
        <div className="w-full max-w-[480px] min-h-screen bg-[#0B0B0E] sm:border-x sm:border-[#1E1E26] shadow-2xl">
          {renderContent()}
        </div>
      </div>
    </APIProvider>
  );
}
