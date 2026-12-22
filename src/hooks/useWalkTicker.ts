import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export function useWalkTicker() {
  const activeStatus = useAppStore((s) => s.activeWalk?.status);
  const activeRouteId = useAppStore((s) => s.activeWalk?.routeId);

  useEffect(() => {
    if (activeStatus !== 'active' || !activeRouteId) return;
    const timer = setInterval(() => {
      useAppStore.getState().tickWalk();
    }, 2000);
    return () => clearInterval(timer);
  }, [activeStatus, activeRouteId]);
}
