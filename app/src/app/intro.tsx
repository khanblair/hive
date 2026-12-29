import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { secure } from '../data/supabase';
import { SlidesView } from '../features/intro/slides-view';
import { SplashView } from '../features/intro/splash-view';
import { introSeenKey } from './index';

export default function Intro() {
  const [splash, setSplash] = useState(true);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setSplash(false), 1600);
    return () => clearTimeout(timer);
  }, []);

  if (splash) return <SplashView />;
  return (
    <SlidesView
      index={index}
      onIndex={setIndex}
      onDone={() => {
        void secure.setItem(introSeenKey, '1');
        router.replace('/sign-in');
      }}
    />
  );
}
