/// <reference types="google.maps" />
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowLeft,
  Compass,
  Flag,
  LocateFixed,
  Navigation,
  Play,
  Route as RouteIcon,
} from 'lucide-react';
import { formatDurationKorean, TIER_INFO } from '../data/mountains';
import type { ClimberTier, LatLngPoint, MountainCourse } from '../types';
import { EvolvingTigerIcon } from './TigerIcons';

interface HikingNavPageProps {
  mountain: MountainCourse;
  tier: ClimberTier;
  onAbandon: () => void;
  onArriveSummit: () => void;
}

interface LiveRouteGuide {
  source: 'routes-api' | 'trail-bearing';
  distanceMeters: number;
  durationMinutes: number;
  instruction: string;
}

function interpolateTrailAtProgress(
  points: LatLngPoint[],
  progressPct: number
): { currentPoint: LatLngPoint; completedPath: LatLngPoint[] } {
  if (points.length === 0) {
    return {
      currentPoint: { lat: 37.5665, lng: 126.978 },
      completedPath: [],
    };
  }
  if (points.length === 1 || progressPct <= 0) {
    return {
      currentPoint: points[0],
      completedPath: [points[0]],
    };
  }
  if (progressPct >= 100) {
    return {
      currentPoint: points[points.length - 1],
      completedPath: [...points],
    };
  }

  const segLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dLat = points[i + 1].lat - points[i].lat;
    const dLng = points[i + 1].lng - points[i].lng;
    const len = Math.hypot(dLat, dLng);
    segLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0) {
    return {
      currentPoint: points[0],
      completedPath: [points[0]],
    };
  }

  const targetDist = (progressPct / 100) * totalLength;
  let accumulated = 0;
  const completedPath: LatLngPoint[] = [points[0]];

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (accumulated + segLen >= targetDist) {
      const ratio = segLen === 0 ? 0 : (targetDist - accumulated) / segLen;
      const interp: LatLngPoint = {
        lat: points[i].lat + (points[i + 1].lat - points[i].lat) * ratio,
        lng: points[i].lng + (points[i + 1].lng - points[i].lng) * ratio,
      };
      completedPath.push(interp);
      return {
        currentPoint: interp,
        completedPath,
      };
    }
    accumulated += segLen;
    completedPath.push(points[i + 1]);
  }

  return {
    currentPoint: points[points.length - 1],
    completedPath: [...points],
  };
}

function haversineMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function getKoreanBearingLabel(from: LatLngPoint, to: LatLngPoint): string {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  const idx = Math.round(bearing / 45) % 8;
  return `${dirs[idx]}쪽(${Math.round(bearing)}°)`;
}

interface TrailMapLayersProps {
  mountainName: string;
  tier: ClimberTier;
  coordinates: LatLngPoint[];
  completedPath: LatLngPoint[];
  tigerPosition: LatLngPoint;
  isLiveGpsActive: boolean;
  recenterTrigger: number;
  onRouteGuideUpdate: (guide: LiveRouteGuide) => void;
}

const TrailMapLayers: React.FC<TrailMapLayersProps> = ({
  mountainName,
  tier,
  coordinates,
  completedPath,
  tigerPosition,
  isLiveGpsActive,
  recenterTrigger,
  onRouteGuideUpdate,
}) => {
  const map = useMap();
  const coreLibrary = useMapsLibrary('core');
  const mapsLibrary = useMapsLibrary('maps');
  const routesLibrary = useMapsLibrary('routes');
  const navPolylinesRef = useRef<google.maps.Polyline[]>([]);

  const startPoint = coordinates[0];
  const summitPoint = coordinates[coordinates.length - 1];

  // Auto-fit map camera bounds on mountain load or explicit recenter
  useEffect(() => {
    if (!map || !coreLibrary || coordinates.length === 0) return;
    const bounds = new coreLibrary.LatLngBounds();
    coordinates.forEach((pt) => bounds.extend(pt));
    if (isLiveGpsActive) {
      bounds.extend(tigerPosition);
    }
    map.fitBounds(bounds, { top: 52, right: 36, bottom: 52, left: 36 });
  }, [map, coreLibrary, coordinates, isLiveGpsActive, recenterTrigger]);

  // Pan smoothly to keep the tiger character visible when moving
  useEffect(() => {
    if (!map) return;
    map.panTo(tigerPosition);
  }, [map, tigerPosition]);

  // Dashed grey full mountain trail polyline
  useEffect(() => {
    if (!map || !mapsLibrary) return;

    const fullLine = new mapsLibrary.Polyline({
      path: coordinates,
      strokeOpacity: 0,
      icons: [
        {
          icon: {
            path: 'M 0,-1 0,1',
            strokeOpacity: 0.9,
            strokeColor: '#9CA3AF',
            scale: 3,
          },
          offset: '0',
          repeat: '12px',
        },
      ],
      zIndex: 1,
      map,
    });

    return () => {
      fullLine.setMap(null);
    };
  }, [map, mapsLibrary, coordinates]);

  // Solid bright burnt-orange completed trail polyline
  useEffect(() => {
    if (!map || !mapsLibrary) return;

    const progressLine = new mapsLibrary.Polyline({
      path: completedPath,
      strokeColor: '#F97316',
      strokeOpacity: 1,
      strokeWeight: 5,
      zIndex: 2,
      map,
    });

    return () => {
      progressLine.setMap(null);
    };
  }, [map, mapsLibrary, completedPath]);

  // Live Navigation Routing from Tiger's Current Position -> Destination Summit
  useEffect(() => {
    if (!map || !summitPoint) return;

    // Clear previous navigation polylines
    navPolylinesRef.current.forEach((p) => p.setMap(null));
    navPolylinesRef.current = [];

    const directMeters = Math.round(haversineMeters(tigerPosition, summitPoint));
    const bearingLabel = getKoreanBearingLabel(tigerPosition, summitPoint);
    const fallbackMinutes = Math.max(1, Math.round(directMeters / 65));

    if (!routesLibrary) {
      onRouteGuideUpdate({
        source: 'trail-bearing',
        distanceMeters: directMeters,
        durationMinutes: fallbackMinutes,
        instruction: `${mountainName} 정상을 향해 ${bearingLabel} 방면으로 이동`,
      });
      return;
    }

    let cancelled = false;
    const routeTarget = isLiveGpsActive ? startPoint : summitPoint;

    const request = {
      origin: tigerPosition,
      destination: routeTarget,
      travelMode: 'WALKING',
      fields: ['path', 'distanceMeters', 'durationMillis', 'legs'],
    };

    // Modern Google Maps JS SDK Route.computeRoutes (bypasses CORS)
    const routeApi = routesLibrary.Route as unknown as {
      computeRoutes: (req: unknown) => Promise<{
        routes?: Array<{
          distanceMeters?: number;
          durationMillis?: number;
          legs?: Array<{
            steps?: Array<{
              navigationInstruction?: { instructions?: string };
              distanceMeters?: number;
            }>;
          }>;
          createPolylines: () => google.maps.Polyline[];
        }>;
      }>;
    };

    routeApi
      .computeRoutes(request)
      .then((res) => {
        if (cancelled) return;
        const primaryRoute = res.routes?.[0];
        if (!primaryRoute) {
          onRouteGuideUpdate({
            source: 'trail-bearing',
            distanceMeters: directMeters,
            durationMinutes: fallbackMinutes,
            instruction: `${mountainName} 정상 방면(${bearingLabel}) 등산로 안내 중`,
          });
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#38BDF8',
            strokeOpacity: 0.85,
            strokeWeight: 4,
            zIndex: 3,
          });
          polyline.setMap(map);
        });
        navPolylinesRef.current = newPolylines;

        const firstStep = primaryRoute.legs?.[0]?.steps?.[0];
        const stepText = firstStep?.navigationInstruction?.instructions;
        const routeDist = primaryRoute.distanceMeters ?? directMeters;
        const routeMins = primaryRoute.durationMillis
          ? Math.max(1, Math.round(primaryRoute.durationMillis / 60000))
          : fallbackMinutes;

        onRouteGuideUpdate({
          source: 'routes-api',
          distanceMeters: routeDist,
          durationMinutes: routeMins,
          instruction:
            stepText ||
            (isLiveGpsActive
              ? `${mountainName} 들머리까지 도보 경로 안내 중`
              : `${mountainName} 정상까지 도보/능선 경로 안내 중`),
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteGuideUpdate({
          source: 'trail-bearing',
          distanceMeters: directMeters,
          durationMinutes: fallbackMinutes,
          instruction: `${mountainName} 정상 방면(${bearingLabel}) 등산로 따라 이동`,
        });
      });

    return () => {
      cancelled = true;
      navPolylinesRef.current.forEach((p) => p.setMap(null));
      navPolylinesRef.current = [];
    };
  }, [
    map,
    routesLibrary,
    tigerPosition,
    startPoint,
    summitPoint,
    isLiveGpsActive,
    mountainName,
    onRouteGuideUpdate,
  ]);

  return (
    <>
      {/* Trailhead Start Marker */}
      <AdvancedMarker position={startPoint} title="등산로 출발지" zIndex={5}>
        <div className="px-2 py-1 bg-[#141418] border border-[#52525B] text-[#E4E4E7] text-[10px] font-bold rounded-[4px] shadow-md flex items-center gap-1">
          <span aria-hidden="true">🚩</span>
          <span>출발</span>
        </div>
      </AdvancedMarker>

      {/* Summit Destination Marker */}
      <AdvancedMarker position={summitPoint} title="정상" zIndex={6}>
        <div className="px-2 py-1 bg-[#7C2D12] border border-[#F97316] text-white text-[10px] font-bold rounded-[4px] shadow-lg flex items-center gap-1">
          <span aria-hidden="true">🏔️</span>
          <span>정상</span>
        </div>
      </AdvancedMarker>

      {/* Moving User Tiger Character Marker (Matches Home Screen Tier!) */}
      <AdvancedMarker
        position={tigerPosition}
        title={`내 위치 (${TIER_INFO[tier].stageName} 호랑이)`}
        zIndex={12}
      >
        <div className="flex flex-col items-center">
          <div className="relative">
            <EvolvingTigerIcon
              tier={tier}
              showBadge={false}
              roundedFull
              className="w-11 h-11 border-2 border-white shadow-[0_0_16px_rgba(249,115,22,0.95)]"
            />
            <span className="absolute -top-2 -right-2 px-1.5 py-0.5 bg-[#EA580C] border border-white rounded-[3px] text-[9px] font-extrabold text-white shadow">
              내 위치
            </span>
          </div>
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#EA580C] -mt-0.5 drop-shadow" />
        </div>
      </AdvancedMarker>
    </>
  );
};

export const HikingNavPage: React.FC<HikingNavPageProps> = ({
  mountain,
  tier,
  onAbandon,
  onArriveSummit,
}) => {
  const [progress, setProgress] = useState<number>(0);
  const [liveGpsPoint, setLiveGpsPoint] = useState<LatLngPoint | null>(null);
  const [isLiveGpsActive, setIsLiveGpsActive] = useState<boolean>(false);
  const [gpsStatusText, setGpsStatusText] = useState<string | null>(null);
  const [recenterTrigger, setRecenterTrigger] = useState<number>(0);
  const [routeGuide, setRouteGuide] = useState<LiveRouteGuide | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const { currentPoint: simPoint, completedPath } = useMemo(
    () => interpolateTrailAtProgress(mountain.coordinates, progress),
    [mountain.coordinates, progress]
  );

  // Tiger character position follows real GPS when Live GPS is active, otherwise follows simulated trail progress
  const tigerPosition =
    isLiveGpsActive && liveGpsPoint ? liveGpsPoint : simPoint;

  const handleRouteGuideUpdate = useCallback((guide: LiveRouteGuide) => {
    setRouteGuide(guide);
  }, []);

  // Cleanup geolocation watcher on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const remainingRatio = Math.max(0, (100 - progress) / 100);
  const remainingDistanceKm = (mountain.distanceKm * remainingRatio).toFixed(1);
  const remainingMinutes = Math.round(
    mountain.estimatedMinutes * remainingRatio
  );

  const handleSimulateStep = () => {
    // Switch smoothly to trail simulation progression if GPS override was on
    if (isLiveGpsActive) {
      setIsLiveGpsActive(false);
    }
    setProgress((prev) => Math.min(100, prev + 25));
  };

  const handleToggleLiveGps = () => {
    if (isLiveGpsActive) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsLiveGpsActive(false);
      setGpsStatusText('코스 시뮬레이션 모드로 전환했습니다.');
      return;
    }

    if (!navigator.geolocation) {
      setGpsStatusText('브라우저가 GPS 위치 조회를 지원하지 않습니다.');
      return;
    }

    setGpsStatusText('내 호랑이 위치 GPS 수신 중...');
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const nextPt = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setLiveGpsPoint(nextPt);
        setIsLiveGpsActive(true);
        setGpsStatusText('실시간 내 GPS 위치로 호랑이 마커와 길찾기가 연동되었습니다.');
      },
      () => {
        setIsLiveGpsActive(false);
        setGpsStatusText('위치 권한이 없어 코스 시뮬레이션 모드로 안내합니다.');
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 3000 }
    );
    watchIdRef.current = watchId;
  };

  const defaultCenter = mountain.coordinates[0] || {
    lat: 37.5665,
    lng: 126.978,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0E]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 h-14 px-4 bg-[#0B0B0E]/95 backdrop-blur-md border-b border-[#22222A] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-sm font-extrabold text-white truncate flex items-center gap-1.5">
            <span aria-hidden="true">{mountain.emoji}</span>
            <span className="truncate">
              {mountain.name} · {mountain.courseName}
            </span>
          </h1>
          <p className="text-[11px] text-[#A8A29E] font-mono-num truncate">
            해발 {mountain.elevationM.toLocaleString()}m · 총{' '}
            {mountain.distanceKm.toFixed(1)} km
          </p>
        </div>

        <button
          type="button"
          onClick={onAbandon}
          className="h-9 px-3 bg-[#1B1B21] hover:bg-[#27272F] border border-[#32323D] text-[#E7E5E4] text-xs font-semibold rounded-[4px] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>포기하고 하산하기</span>
        </button>
      </header>

      {/* Large Central Google Map Viewport */}
      <div className="relative w-full h-[350px] sm:h-[380px] bg-[#121216] border-b border-[#26262E]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          colorScheme="DARK"
          defaultCenter={defaultCenter}
          defaultZoom={14}
          gestureHandling="greedy"
          disableDefaultUI
          zoomControl
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <TrailMapLayers
            mountainName={mountain.name}
            tier={tier}
            coordinates={mountain.coordinates}
            completedPath={completedPath}
            tigerPosition={tigerPosition}
            isLiveGpsActive={isLiveGpsActive}
            recenterTrigger={recenterTrigger}
            onRouteGuideUpdate={handleRouteGuideUpdate}
          />
        </GoogleMap>

        {/* Map Legend & Live GPS Toggle */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none">
          <div className="bg-[#0B0B0E]/90 border border-[#2C2C36] rounded-[4px] px-2.5 py-1.5 text-[11px] text-[#E7E5E4] space-y-1 pointer-events-auto">
            <div className="flex items-center gap-2">
              <span className="inline-block w-4 h-0.5 border-t-2 border-dashed border-[#9CA3AF]" />
              <span>전체 등산로</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-4 h-1 bg-[#F97316]" />
              <span>이동한 경로</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-4 h-1 bg-[#38BDF8]" />
              <span>실시간 길찾기</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={handleToggleLiveGps}
              className={`h-9 px-2.5 border rounded-[4px] text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors cursor-pointer ${
                isLiveGpsActive
                  ? 'bg-[#EA580C] border-white text-white'
                  : 'bg-[#0B0B0E]/90 hover:bg-[#18181F] border-[#2C2C36] text-[#E7E5E4]'
              }`}
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{isLiveGpsActive ? '실시간 GPS 중' : '내 GPS 연결'}</span>
            </button>

            <button
              type="button"
              onClick={() => setRecenterTrigger((c) => c + 1)}
              className="h-8 px-2.5 bg-[#0B0B0E]/90 hover:bg-[#18181F] border border-[#2C2C36] rounded-[4px] text-[11px] font-medium text-[#D6D3D1] flex items-center gap-1 shadow cursor-pointer"
            >
              <Compass className="w-3 h-3 text-[#F97316]" />
              <span>경로 전체보기</span>
            </button>
          </div>
        </div>

        {gpsStatusText && (
          <div className="absolute bottom-2.5 left-3 right-3 bg-[#0B0B0E]/90 border border-[#2C2C36] rounded-[4px] px-3 py-1.5 text-[11px] text-[#D6D3D1] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#F97316] shrink-0" />
            <span className="truncate">{gpsStatusText}</span>
          </div>
        )}
      </div>

      {/* Turn-by-Turn Navigation Guidance Strip (Origin: Tiger -> Destination) */}
      <div className="px-4 py-2.5 bg-[#11141B] border-b border-[#242936] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[4px] bg-[#0EA5E9]/15 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] shrink-0">
            <Navigation className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#7DD3FC] flex items-center gap-1">
              <RouteIcon className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {TIER_INFO[tier].stageName} 호랑이(내 위치) →{' '}
                {isLiveGpsActive ? `${mountain.name} 들머리` : `${mountain.name} 정상`}
              </span>
            </div>
            <p className="text-xs font-medium text-white truncate mt-0.5">
              {routeGuide
                ? routeGuide.instruction
                : `${mountain.name} 정상 경로를 탐색 중입니다...`}
            </p>
          </div>
        </div>

        {routeGuide && (
          <div className="text-right shrink-0 font-mono-num">
            <div className="text-xs font-bold text-[#38BDF8]">
              {routeGuide.distanceMeters >= 1000
                ? `${(routeGuide.distanceMeters / 1000).toFixed(1)} km`
                : `${routeGuide.distanceMeters} m`}
            </div>
            <div className="text-[10px] text-[#A8A29E]">
              약 {routeGuide.durationMinutes}분
            </div>
          </div>
        )}
      </div>

      {/* Bottom Real-Time Telemetry & Controls Panel */}
      <div className="flex-1 px-4 py-4 flex flex-col justify-between gap-4">
        <div className="space-y-3.5">
          {/* Progress % & Sharp Bar */}
          <div className="bg-[#141418] border border-[#26262E] rounded-md p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-[#A8A29E]">
                현재 등반 진행률
              </span>
              <span className="text-2xl font-extrabold text-[#F97316] font-mono-num">
                {progress}%
              </span>
            </div>

            <div className="h-3 w-full bg-[#09090B] border border-[#27272F] rounded-[3px] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C2410C] to-[#F97316] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#22222A]">
              <div>
                <div className="text-[11px] text-[#A8A29E]">남은 거리</div>
                <div className="text-base font-bold text-white font-mono-num mt-0.5">
                  {remainingDistanceKm} km
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8A29E]">
                  예상 도착 시간
                </div>
                <div className="text-base font-bold text-white font-mono-num mt-0.5">
                  {progress >= 100
                    ? '정상 도착'
                    : formatDurationKorean(remainingMinutes)}
                </div>
              </div>
            </div>
          </div>

          {/* Simulation Test Button */}
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={handleSimulateStep}
              disabled={progress >= 100}
              className="w-full h-11 bg-[#1B1B22] hover:bg-[#24242E] disabled:opacity-45 border border-[#EA580C]/70 text-[#FED7AA] font-bold text-sm rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-[#F97316] text-[#F97316]" />
              <span>등산 시뮬레이션 (+25% 이동)</span>
            </button>
            <p className="text-[11px] text-center text-[#78716C]">
              실제 산행 전 시연용 버튼입니다. 누를 때마다 내 호랑이 캐릭터가 정상으로 이동합니다.
            </p>
          </div>
        </div>

        {/* Summit Arrival CTA (Active at 100%) */}
        <button
          type="button"
          onClick={onArriveSummit}
          disabled={progress < 100}
          className={`w-full h-13 font-extrabold text-sm rounded-md flex items-center justify-center gap-2 transition-all ${
            progress >= 100
              ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-[0_0_20px_rgba(234,88,12,0.45)] cursor-pointer'
              : 'bg-[#17171C] border border-[#26262E] text-[#52525B] cursor-not-allowed'
          }`}
        >
          <Flag className="w-4 h-4" />
          <span>
            {progress >= 100
              ? '정상 도착! 인증하기'
              : `정상 도착 후 활성화 (${progress}% / 100%)`}
          </span>
        </button>
      </div>
    </div>
  );
};
