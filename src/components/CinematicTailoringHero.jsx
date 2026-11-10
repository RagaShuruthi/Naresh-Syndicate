import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward } from 'lucide-react';
import '../styles/cinematic-hero.css';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const videoRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsRevealed(true);
      return;
    }

    // Attempt video autoplay with promise handling
    if (videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Cinematic video autoplay suppressed by browser:', err.message);
          // If autoplay is blocked, reveal the live hero smoothly
          setIsRevealed(true);
        });
      }
    }
  }, []);

  // Monitor video playback time: transition to hero reveal at 8.8s
  const handleTimeUpdate = () => {
    if (videoRef.current && !isRevealed) {
      if (videoRef.current.currentTime >= 8.8) {
        setIsRevealed(true);
      }
    }
  };

  const handleEnded = () => {
    setIsRevealed(true);
  };

  const handleSkipIntro = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 9.8;
    }
    setIsRevealed(true);
  };

  const handleReplayVideo = () => {
    setIsRevealed(false);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(console.warn);
    }
  };

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates 3D Cinematic Hero"
    >
      <div className="cinematic-stage-wrapper">
        {/* Skip Intro button while video is playing */}
        {!isRevealed && (
          <button 
            className="cinematic-skip-badge"
            onClick={handleSkipIntro}
            id="skipIntroBtn"
            title="Skip to Hero Content"
          >
            <span>Skip Intro</span>
            <FastForward size={14} />
          </button>
        )}

        {/* 1. 60 FPS 3D Industrial Machine Animation Video */}
        <video 
          ref={videoRef}
          src="/assets/video/naresh_syndicates_cinematic_intro.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          onLoadedData={() => setIsVideoLoaded(true)}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
          className={`cinematic-video-element ${isRevealed ? 'faded' : ''}`}
        />

        {/* 2. Flanking Machine Background (Scene 5 machines at sides) */}
        <img 
          src="/assets/video/scene5_machines_exit.jpg" 
          alt="Naresh Syndicates Industrial Sewing Machines"
          className="cinematic-flanking-bg"
          style={{ opacity: isRevealed ? 1 : 0 }}
        />

        {/* 3. Live Interactive Hero UI Overlay — Revealed as machines exit */}
        <div className={`cinematic-hero-overlay ${isRevealed ? 'visible' : 'hidden'}`}>
          <div className="hero-text-block" style={{ alignItems: 'center', textAlign: 'center', margin: '0 auto' }}>
            {/* Tagline Pill */}
            <div className="hero-tagline">
              <span className="hero-tagline-dot" />
              <span>Industrial Garment Machinery • Established 1998</span>
            </div>

            {/* Large Heading */}
            <h1 className="hero-heading" style={{ textAlign: 'center' }}>
              NARESH SYNDICATES
            </h1>

            {/* Subtitle */}
            <p className="hero-description" style={{ textAlign: 'center', margin: '0 auto 2rem', maxWidth: '640px' }}>
              Authorized industrial sewing machines, automated lockstitch systems, and genuine calibration spares for high-speed apparel manufacturers in Tirupur and worldwide.
            </p>

            {/* Action Buttons Group */}
            <div className="hero-cta-group" style={{ justifyContent: 'center' }}>
              <button 
                className="btn-hero-explore"
                onClick={onExploreClick}
                id="heroExploreBtn"
              >
                <span>Explore Machines</span>
                <ArrowRight size={17} />
              </button>

              <button 
                className="btn-hero-visit"
                onClick={onScheduleVisitClick}
                id="heroVisitBtn"
              >
                <Calendar size={17} color="#DC2626" />
                <span>Schedule a Visit</span>
              </button>

              <button 
                className="btn-hero-replay"
                onClick={handleReplayVideo}
                id="heroReplayBtn"
                title="Replay 3D Cinematic Animation"
              >
                <RotateCcw size={15} color="#DC2626" />
                <span>Replay 3D Film</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
