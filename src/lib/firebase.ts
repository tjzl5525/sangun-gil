import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { calculateTier } from '../data/mountains';
import type {
  ClimberTier,
  HikeCertificationRecord,
  MountainCourse,
  UserProfile,
} from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

function sanitizeNickname(raw?: string | null): string {
  const trimmed = (raw || '').trim().slice(0, 30);
  return trimmed.length > 0 ? trimmed : '산악인';
}

export async function ensureUserProfile(
  user: User,
  preferredNickname?: string
): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const nickname = sanitizeNickname(
      preferredNickname || user.displayName || user.email?.split('@')[0]
    );

    const newProfile: UserProfile = {
      uid: user.uid,
      nickname,
      tier: '초보자',
      totalExp: 0,
      certCount: 0,
      certifiedMountainIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(userRef, newProfile);
    return {
      ...newProfile,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);

  return onSnapshot(
    userRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as UserProfile);
      } else {
        onData(null);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, userPath);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeUserCertifications(
  uid: string,
  onData: (items: HikeCertificationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const certsPath = `users/${uid}/certifications`;
  const certsQuery = query(
    collection(db, 'users', uid, 'certifications'),
    where('userId', '==', uid)
  );

  return onSnapshot(
    certsQuery,
    (snapshot) => {
      const list: HikeCertificationRecord[] = snapshot.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<HikeCertificationRecord, 'id'>),
        }))
        .sort((a, b) => {
          const aTime =
            (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const bTime =
            (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, certsPath);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function recordMountainCertification(params: {
  profile: UserProfile;
  mountain: MountainCourse;
  stampedDate: string;
  photoSource: 'upload' | 'sample';
}): Promise<{ nextTier: ClimberTier; promoted: boolean }> {
  const { profile, mountain, stampedDate, photoSource } = params;
  const uid = profile.uid;
  const certId = `${mountain.id}_${Date.now()}`;
  const certPath = `users/${uid}/certifications/${certId}`;

  const nextCertifiedIds = profile.certifiedMountainIds.includes(mountain.id)
    ? profile.certifiedMountainIds.slice(0, 20)
    : [...profile.certifiedMountainIds, mountain.id].slice(0, 20);

  const nextCertCount = profile.certCount + 1;
  const nextTotalExp = profile.totalExp + Math.min(500, Math.max(1, mountain.exp));
  const nextTier = calculateTier(nextCertCount, nextCertifiedIds);
  const promoted = nextTier !== profile.tier;

  try {
    const batch = writeBatch(db);
    const userRef = doc(db, 'users', uid);
    const certRef = doc(db, 'users', uid, 'certifications', certId);

    batch.update(userRef, {
      tier: nextTier,
      totalExp: nextTotalExp,
      certCount: nextCertCount,
      certifiedMountainIds: nextCertifiedIds,
      updatedAt: serverTimestamp(),
    });

    batch.set(certRef, {
      userId: uid,
      mountainId: mountain.id.slice(0, 64),
      mountainName: mountain.name.slice(0, 60),
      courseName: mountain.courseName.slice(0, 80),
      difficulty: mountain.difficulty,
      earnedExp: mountain.exp,
      stampedDate: stampedDate.slice(0, 32),
      photoSource,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return { nextTier, promoted };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, certPath);
  }
}
