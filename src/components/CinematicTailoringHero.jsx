import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward } from 'lucide-react';
import '../styles/cinematic-hero.css';

const VIDEO_SRC_PRIMARY = '/assets/video/naresh_syndicates_hero_animation.mp4';
const VIDEO_SRC_FALLBACK = '/assets/video/naresh_syndicates_cinematic_intro.mp4';
const SESSION_STORAGE_KEY = 'ns_hero_video_played';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const videoRef = useRef(null);
  const transitionTimerRef = useRef(null);

  // Check if session already played the intro or if user prefers reduced motion
  const isReducedMotion = typeof window !== 'undefined' && 
    window.matchMedia && 
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const hasPlayedInSession = typeof window !== 'undefined' && 
    sessionStorage.getItem(SESSION_STORAGE_KEY) === 'true';

  const shouldSkipIntro = hasPlayedInSession || isReducedMotion;

  const [isVideoActive, setIsVideoActive] = useState(!shouldSkipIntro);
  const [isVideoFading, setIsVideoFading] = useState(false);
  const [isContentVisible, setIsContentVisible] = useState(shouldSkipIntro);
  const [isContentFadingIn, setIsContentFadingIn] = useState(shouldSkipIntro);

  // Fallback if video fails or autoplay is blocked
  const handleVideoFallback = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    } catch (e) {
      // ignore storage errors
    }
    setIsVideoActive(false);
    setIsVideoFading(false);
    setIsContentVisible(true);
    setIsContentFadingIn(true);
  }, []);

  // Smooth transition after video completion (or when user skips)
  const handleVideoComplete = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_STORAGE_KEY, 'true');
    } catch (e) {
      // ignore storage errors
    }

    // 1. Begin video fade-out (~800ms)
    setIsVideoFading(true);

    // 2. Reveal header content and trigger fade-in (~1000ms)
    setIsContentVisible(true);
    // Request animation frame ensures the initial opacity: 0 is painted before transition begins
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsContentFadingIn(true);
      });
    });

    // 3. After 800ms fade-out, unmount/deactivate the video to free GPU/memory resources
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = setTimeout(() => {
      setIsVideoActive(false);
      setIsVideoFading(false);
    }, 800);
  }, []);

  // Ensure autoplay on mount if video is active
  useEffect(() => {
    if (!isVideoActive) return;

    const videoEl = videoRef.current;
    if (videoEl) {
      const playPromise = videoEl.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Hero video autoplay was prevented or delayed:', err);
          // If autoplay is strictly blocked, immediately reveal header content
          handleVideoFallback();
        });
      }
    }

    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, [isVideoActive, handleVideoFallback]);

  // Handle replaying video from revealed header
  const handleReplayAnimation = () => {
    setIsVideoActive(true);
    setIsVideoFading(false);
    setIsContentFadingIn(false);
    setIsContentVisible(false);

    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch(() => {});
      }
    }, 60);
  };

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="hero-transition-stage">
        {/* ================================================================
            1. 3D NS SEWING MACHINE ANIMATION VIDEO
            - Muted autoplay, playsInline
            - Full available width at 16:9 aspect ratio
            - Clean white background
            - Smooth 800ms fade-out upon completion
            ================================================================ */}
        {isVideoActive && (
          <div 
            className={`hero-video-wrapper ${isVideoFading ? 'video-fading-out' : ''}`}
            aria-hidden={isVideoFading}
          >
            {/* Skip Intro Button for accessibility */}
            <button 
              className="cinematic-skip-badge"
              onClick={handleVideoComplete}
              id="skipIntroBtn"
              title="Skip animation and view header"
              aria-label="Skip introductory animation"
            >
              <span>Skip Intro</span>
              <FastForward size={14} />
            </button>

            {/* Responsive 16:9 Video Container */}
            <div className="hero-video-box">
              <video 
                ref={videoRef}
                className="hero-native-video"
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={handleVideoComplete}
                onError={handleVideoFallback}
              >
                <source src={VIDEO_SRC_PRIMARY} type="video/mp4" />
                <source src={VIDEO_SRC_FALLBACK} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        )}

        {/* ================================================================
            2. REVEALED ORIGINAL NARESH SYNDICATES HEADER
            - Smooth 1000ms elegant fade-in
            - Preserves original typography, spacing, styling, colors
            - Pure clean white background, zero background clutter
            - Heading: NARESH SYNDICATES
            - Description: Authorized industrial sewing machines...
            - Buttons: Explore Machines, Schedule a Visit
            ================================================================ */}
        {isContentVisible && (
          <div 
            className={`clean-hero-revealed-container ${isContentFadingIn ? 'content-visible' : 'content-entering'}`}
          >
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
                  onClick={handleReplayAnimation}
                  id="heroReplayBtn"
                  title="Watch 3D Sewing Machine Animation Again"
                >
                  <RotateCcw size={15} color="#DC2626" />
                  <span>Watch 3D Animation</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
