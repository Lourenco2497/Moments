import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

export function useWalkTicker() {
  const activeStatus = useAppStore((s) => s.activeWalk?.status);
  const tickWalk = useAppStore((s) => s.tickWalk);

  useEffect(() => {
    if (activeStatus !== 'active') return;
    const timer = setInterval(() => {
      tickWalk();
    }, 2000);
    return () => clearInterval(timer);
  }, [activeStatus, tickWalk]);
}
