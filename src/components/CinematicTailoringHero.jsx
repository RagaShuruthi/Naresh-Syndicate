import React, { useState, useRef } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward } from 'lucide-react';
import '../styles/cinematic-hero.css';

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  // Step 1: State to track if video has finished
  const [isVideoFinished, setIsVideoFinished] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const videoRef = useRef(null);

  // Step 2: Triggered when video finishes (via onEnded) or when user skips
  const handleVideoEnd = () => {
    setIsFadingOut(true);

    // Wait 600ms for smooth fade-out, then show the header text
    setTimeout(() => {
      setIsVideoFinished(true);
      setIsFadingOut(false);
    }, 600);
  };

  // Step 3: Allow replaying the video anytime
  const handleReplayVideo = () => {
    setIsVideoFinished(false);
    setIsFadingOut(false);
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
            PHASE 1: THE VIDEO
            - Plays on page open
            - When it reaches the end, 'onEnded' triggers handleVideoEnd()
            ================================================================ */}
        {!isVideoFinished && (
          <div className={`hero-video-wrapper ${isFadingOut ? 'video-fade-out' : ''}`}>
            {/* Skip Intro button for user convenience */}
            <button 
              className="cinematic-skip-badge"
              onClick={handleVideoEnd}
              id="skipIntroBtn"
              title="Skip directly to header"
            >
              <span>Skip Intro</span>
              <FastForward size={14} />
            </button>

            {/* HTML5 Video Element */}
            <video 
              ref={videoRef}
              className="hero-native-video"
              src="/assets/video/naresh_syndicates_hero_animation.mp4"
              autoPlay
              muted
              playsInline
              preload="auto"
              onEnded={handleVideoEnd} // <-- THE KEY: Triggers reveal when video ends!
              onError={handleVideoEnd} // <-- Fallback: reveals text if video fails to load
            />
          </div>
        )}

        {/* ================================================================
            PHASE 2: THE HEADER TEXT
            - Only appears AFTER the video finishes playing
            ================================================================ */}
        {isVideoFinished && (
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
                  title="Replay video"
                >
                  <RotateCcw size={15} color="#DC2626" />
                  <span>Replay Video</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
