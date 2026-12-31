import { useCallback, useEffect, useRef, useState } from 'react';
import { ApologySection } from './components/ApologySection';
import { CanvasFireworks, type FireworksHandle } from './components/CanvasFireworks';
import { CountdownSection } from './components/CountdownSection';
import { FinaleSection } from './components/FinaleSection';
import { FloatingHearts } from './components/FloatingHearts';
import { HeartInTheSky } from './components/HeartInTheSky';
import { IntroGate } from './components/IntroGate';
import { LoveLetterSection } from './components/LoveLetterSection';
import { MessageSection } from './components/MessageSection';
import { MusicControls } from './components/MusicControls';
import { Navbar } from './components/Navbar';
import { PromiseSection } from './components/PromiseSection';
import { StorySection } from './components/StorySection';
import { romanticAudio } from './utils/audio';

export default function App() {
  const fireworksRef = useRef<FireworksHandle | null>(null);
  const [introOpen, setIntroOpen] = useState(true);
  const [introMounted, setIntroMounted] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const handleOpenSurprise = useCallback(() => {
    romanticAudio.start();
    romanticAudio.playChime('reveal');
    setIsMuted(romanticAudio.getMuted());

    fireworksRef.current?.brightenStars();
    fireworksRef.current?.launchHeart(0.5, 0.36, 1.25);
    window.setTimeout(() => {
      fireworksRef.current?.launchSalvo(3);
    }, 650);

    setIntroOpen(false);
    window.setTimeout(() => {
      setIntroMounted(false);
    }, 1150);
  }, []);

  const handleToggleMute = useCallback(() => {
    const muted = romanticAudio.toggleMute();
    setIsMuted(muted);
  }, []);

  const handleCelebrationStart = useCallback(() => {
    setCelebrating(true);
    fireworksRef.current?.setAmbientRate('celebration');
    fireworksRef.current?.launchGrandFinale();
  }, []);

  const handleReplayFireworks = useCallback(() => {
    romanticAudio.playChime('spark');
    fireworksRef.current?.launchSalvo(5);
    window.setTimeout(() => {
      fireworksRef.current?.launchText('SHUNAAA', 0.5, 0.29, '#f7d88b');
    }, 1100);
  }, []);

  const handleLaunchGrandFinale = useCallback(() => {
    setCelebrating(true);
    fireworksRef.current?.setAmbientRate('finale');
    fireworksRef.current?.launchGrandFinale();
  }, []);

  const handleTriggerSurprise = useCallback(() => {
    setCelebrating(true);
    fireworksRef.current?.launchConfetti(105);
    fireworksRef.current?.launchHeart(0.32, 0.32, 1.15);
    fireworksRef.current?.launchHeart(0.68, 0.32, 1.15);
    window.setTimeout(() => {
      fireworksRef.current?.launchText('SHUNAAA PAKHIIII', 0.5, 0.38, '#f4bac6');
    }, 750);
  }, []);

  // Lock body scroll only while the cinematic intro curtain is visible
  useEffect(() => {
    if (introMounted && introOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [introMounted, introOpen]);

  return (
    <div className="relative min-h-screen bg-[#05070e] text-[#f6efe2] overflow-x-clip">
      {/* Persistent high-DPI canvas for twinkling stars, shooting stars, fireworks & confetti */}
      <CanvasFireworks ref={fireworksRef} />

      {/* Subtle floating heart particles */}
      <FloatingHearts intensity={celebrating ? 'celebration' : 'subtle'} />

      {/* Full-screen cinematic introduction */}
      {introMounted && <IntroGate onOpen={handleOpenSurprise} />}

      {/* Fixed minimal navigation + scroll progress + music control */}
      {!introOpen && (
        <>
          <Navbar isMuted={isMuted} onToggleMute={handleToggleMute} />
          <MusicControls isMuted={isMuted} onToggleMute={handleToggleMute} />
        </>
      )}

      {/* Main emotional journey */}
      <main
        className={`relative z-10 transition-opacity duration-[1100ms] ease-out ${
          introOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <CountdownSection
          onCelebrationStart={handleCelebrationStart}
          onReplayFireworks={handleReplayFireworks}
        />
        <HeartInTheSky />
        <MessageSection />
        <StorySection />
        <ApologySection />
        <LoveLetterSection />
        <PromiseSection />
        <FinaleSection
          onLaunchGrandFinale={handleLaunchGrandFinale}
          onReplayFireworks={handleReplayFireworks}
          onTriggerSurprise={handleTriggerSurprise}
        />
      </main>
    </div>
  );
}
