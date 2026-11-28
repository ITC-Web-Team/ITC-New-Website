'use client';

import Spline from '@/app/components/OptimizedSpline';

// Width / height the ITC hero scene is framed for. On narrower windows the
// scene zooms out (or is boxed) so "INSTITUTE TECHNICAL COUNCIL" is never cut off.
const ITC_SCENE_ASPECT = 1.75;

export default function ITC({ paused = false }) {
  return (
    <main className="h-full w-full">
      <Spline
        paused={paused}
        fitAspect={ITC_SCENE_ASPECT}
        scene="https://prod.spline.design/7BKUCAYUubE4SAct/scene.splinecode"
        style={{ width: '100%', height: '100%' }}
      />
    </main>
  );
}
