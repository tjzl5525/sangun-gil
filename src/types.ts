export type ClimberTier = '초보자' | '중급자' | '상급자' | '산군';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface MountainCourse {
  id: string;
  name: string;
  courseName: string;
  region: string;
  elevationM: number;
  difficulty: 1 | 2 | 3 | 4;
  exp: number;
  distanceKm: number;
  estimatedMinutes: number;
  summary: string;
  emoji: string;
  imageUrl: string;
  coordinates: LatLngPoint[];
}

export interface UserProfile {
  uid: string;
  nickname: string;
  tier: ClimberTier;
  totalExp: number;
  certCount: number;
  certifiedMountainIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HikeCertificationRecord {
  id: string;
  userId: string;
  mountainId: string;
  mountainName: string;
  courseName: string;
  difficulty: 1 | 2 | 3 | 4;
  earnedExp: number;
  stampedDate: string;
  photoSource: 'upload' | 'sample';
  createdAt?: unknown;
}

export type AppPage = 'auth' | 'home' | 'nav' | 'cert';
