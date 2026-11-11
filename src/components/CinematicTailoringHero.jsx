import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward } from 'lucide-react';
import '../styles/cinematic-hero.css';

const VIDEO_SRC = '/assets/video/gemini_generated_video_cc341e9e.mp4';
const SESSION_KEY = 'ns_hero_video_completed';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  // Check if session already played the intro or if user prefers reduced motion
  const prefersReducedMotion = typeof window !== 'undefined' && 
    window.matchMedia && 
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const alreadyPlayed = typeof window !== 'undefined' && 
    sessionStorage.getItem(SESSION_KEY) === 'true';

  const shouldSkip = prefersReducedMotion || alreadyPlayed;

  const [isVideoActive, setIsVideoActive] = useState(!shouldSkip);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isContentVisible, setIsContentVisible] = useState(shouldSkip);
  const videoRef = useRef(null);

  // Transition when video finishes playing (or user skips)
  const handleVideoComplete = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, 'true');
    } catch (e) {
      // ignore storage errors
    }

    // 1. Smoothly fade out the video
    setIsFadingOut(true);

    // 2. Reveal header content
    setIsContentVisible(true);

    // 3. After fade-out finishes (700ms), remove video from DOM
    setTimeout(() => {
      setIsVideoActive(false);
      setIsFadingOut(false);
    }, 700);
  }, []);

  // Ensure autoplay on mount
  useEffect(() => {
    if (!isVideoActive) return;

    if (videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Autoplay prevented by browser, showing header content directly:', err);
          handleVideoComplete();
        });
      }
    }
  }, [isVideoActive, handleVideoComplete]);

  // Replay option for testing or re-watching
  const handleReplayVideo = () => {
    setIsVideoActive(true);
    setIsFadingOut(false);
    setIsContentVisible(false);

    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }, 50);
  };

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="hero-transition-stage">
        {/* ================================================================
            PHASE 1: THE ANIMATED VIDEO
            - Plays on website open
            - When it finishes playing, onEnded calls handleVideoComplete()
            ================================================================ */}
        {isVideoActive && (
          <div className={`hero-video-wrapper ${isFadingOut ? 'video-fade-out' : ''}`}>
            {/* Skip Intro button for quick access */}
            <button 
              className="cinematic-skip-badge"
              onClick={handleVideoComplete}
              id="skipIntroBtn"
              title="Skip intro directly to header"
              aria-label="Skip video intro"
            >
              <span>Skip Intro</span>
              <FastForward size={14} />
            </button>

            {/* Responsive 16:9 Video Box */}
            <div className="hero-video-box">
              <video 
                ref={videoRef}
                className="hero-native-video"
                src={VIDEO_SRC}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={handleVideoComplete} // <-- Triggered when video completes
                onError={handleVideoComplete}  // <-- Fallback if video fails to load
              />
            </div>
          </div>
        )}

        {/* ================================================================
            PHASE 2: REVEALED HEADER CONTENT
            - Only appears AFTER the animated video plays and finishes
            - Heading: NARESH SYNDICATES
            - Description & Action Buttons
            ================================================================ */}
        {isContentVisible && (
          <div className="clean-hero-revealed-container">
            <div className="hero-text-block clean-center">
              {/* 1. Tagline Pill */}
              <div className="hero-tagline">
                <span className="hero-tagline-dot" />
                <span>Industrial Garment Machinery • Established 1998</span>
              </div>

              {/* 2. Large Heading: NARESH SYNDICATES */}
              <h1 className="hero-heading clean-hero-heading">
                NARESH SYNDICATES
              </h1>

              {/* 3. Short Business Description */}
              <p className="hero-description clean-hero-description">
                Authorized industrial sewing machines, automated lockstitch systems, and genuine calibration spares for high-speed apparel manufacturers in Tirupur and worldwide.
              </p>

              {/* 4 & 5. Action Buttons Group */}
              <div className="hero-cta-group clean-hero-cta">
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
                  title="Watch animated video again"
                >
                  <RotateCcw size={15} color="#DC2626" />
                  <span>Replay Animation</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
