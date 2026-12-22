import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';

export function useWalkTicker() {
  const pathname = usePathname();
  const isCaptureRoute = pathname.startsWith('/capture');
  const wasInCaptureRef = useRef(false);

  const activeStatus = useAppStore((s) => s.activeWalk?.status);
  const activeRouteId = useAppStore((s) => s.activeWalk?.routeId);

  useEffect(() => {
    if (isCaptureRoute) {
      wasInCaptureRef.current = true;
      useAppStore.getState().pauseWalkForCapture();
    } else if (wasInCaptureRef.current) {
      wasInCaptureRef.current = false;
      useAppStore.getState().resumeWalkAfterCapture();
    }
  }, [isCaptureRoute]);

  useEffect(() => {
    if (activeStatus !== 'active' || !activeRouteId || isCaptureRoute) return;
    const timer = setInterval(() => {
      useAppStore.getState().tickWalk();
    }, 2000);
    return () => clearInterval(timer);
  }, [activeStatus, activeRouteId, isCaptureRoute]);
}
