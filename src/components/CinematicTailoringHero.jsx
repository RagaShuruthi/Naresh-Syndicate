import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward, Volume2, VolumeX } from 'lucide-react';
import '../styles/cinematic-hero.css';

const VIDEO_SRC = '/assets/video/gemini_generated_video_cc341e9e.mp4';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  // Always active on page load and every refresh (no sessionStorage block)
  const [isVideoActive, setIsVideoActive] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isContentVisible, setIsContentVisible] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Want sound!
  const [showUnmutePrompt, setShowUnmutePrompt] = useState(false);
  const [replayCountdown, setReplayCountdown] = useState(20);
  const videoRef = useRef(null);

  // Transition when video completes
  const handleVideoComplete = useCallback(() => {
    setIsFadingOut(true);
    setIsContentVisible(true);

    setTimeout(() => {
      setIsVideoActive(false);
      setIsFadingOut(false);
    }, 700);
  }, []);

  // Try playing with sound; handle browser autoplay policy seamlessly
  useEffect(() => {
    if (!isVideoActive) return;

    const video = videoRef.current;
    if (!video) return;

    video.volume = 1.0;

    // Attempt unmuted playback first
    video.muted = false;
    const playPromise = video.play();

    if (playPromise !== undefined) {
      playPromise.then(() => {
        setIsMuted(false);
        setShowUnmutePrompt(false);
      }).catch((err) => {
        console.log('Unmuted autoplay restricted by browser policy, starting muted:', err);
        video.muted = true;
        setIsMuted(true);
        setShowUnmutePrompt(true);
        video.play().catch(() => {});
      });
    }

    // First user click or tap anywhere on page immediately enables sound
    const handleFirstInteraction = () => {
      if (videoRef.current && videoRef.current.muted) {
        videoRef.current.muted = false;
        setIsMuted(false);
        setShowUnmutePrompt(false);
      }
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [isVideoActive]);

  const toggleSound = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
      setShowUnmutePrompt(false);
    }
  };

  // Replay handler
  const handleReplayVideo = useCallback(() => {
    setIsVideoActive(true);
    setIsFadingOut(false);
    setIsContentVisible(false);
    setReplayCountdown(20);

    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.muted = isMuted;
        videoRef.current.play().catch(() => {});
      }
    }, 50);
  }, [isMuted]);

  // Wordings stay for 20 seconds, then automatically replay the video animation
  useEffect(() => {
    if (!isContentVisible) return;

    setReplayCountdown(20);
    const timer = setInterval(() => {
      setReplayCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleReplayVideo();
          return 20;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isContentVisible, handleReplayVideo]);

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="hero-transition-stage">
        {/* ================================================================
            PHASE 1: 3D ANIMATED SEWING MACHINE VIDEO
            - Plays on every page load & every refresh
            - Plays with sound (and click-to-unmute if browser restricts)
            - Seamless background blending (no box, no border, no shadow)
            ================================================================ */}
        {isVideoActive && (
          <div className={`hero-video-wrapper ${isFadingOut ? 'video-fade-out' : ''}`}>
            {/* Top controls: Sound Toggle & Skip Intro */}
            <div className="hero-video-top-bar">
              <button 
                className="cinematic-control-badge sound-badge"
                onClick={toggleSound}
                id="heroSoundBtn"
                title={isMuted ? "Click to enable sound" : "Mute audio"}
                aria-label={isMuted ? "Unmute video audio" : "Mute video audio"}
              >
                {isMuted ? (
                  <>
                    <VolumeX size={15} color="#DC2626" />
                    <span>{showUnmutePrompt ? 'Click for Sound 🔊' : 'Unmute'}</span>
                  </>
                ) : (
                  <>
                    <Volume2 size={15} color="#16A34A" />
                    <span>Sound On</span>
                  </>
                )}
              </button>

              <button 
                className="cinematic-control-badge skip-badge"
                onClick={handleVideoComplete}
                id="skipIntroBtn"
                title="Skip intro directly to header"
                aria-label="Skip video intro"
              >
                <span>Skip Intro</span>
                <FastForward size={14} />
              </button>
            </div>

            {/* Seamless Video Box: Blends with website background */}
            <div className="hero-video-box seamless-video-box">
              <video 
                ref={videoRef}
                className="hero-native-video seamless-native-video"
                src={VIDEO_SRC}
                autoPlay
                playsInline
                preload="auto"
                onEnded={handleVideoComplete}
                onError={handleVideoComplete}
              />
            </div>
          </div>
        )}

        {/* ================================================================
            PHASE 2: REVEALED HEADER CONTENT
            - Appears smoothly after video finishes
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
                  title={`Watch animated video again (auto-replays in ${replayCountdown}s)`}
                >
                  <RotateCcw size={15} color="#DC2626" />
                  <span>Replay Video ({replayCountdown}s)</span>
                </button>
              </div>
            </div>

            {/* Subtle 20s countdown progress bar */}
            <div 
              className="replay-progress-bar-container" 
              title={`Wordings stay for 20s. Auto-replaying in ${replayCountdown}s`}
              aria-hidden="true"
            >
              <div 
                className="replay-progress-bar-fill" 
                style={{ width: `${((20 - replayCountdown) / 20) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
