import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Calendar, RotateCcw, FastForward } from 'lucide-react';
import '../styles/cinematic-hero.css';

// High-resolution 3D industrial engineering scene images
const SCENE_ASSETS = [
  { id: 'exploded', src: '/assets/video/scene1_components_exploded.jpg', label: '01 // PRECISION METALLIC COMPONENTS' },
  { id: 'assembled', src: '/assets/video/scene2_machine_assembled.jpg', label: '02 // SYNCHRONIZED COMPONENT ASSEMBLY' },
  { id: 'operating', src: '/assets/video/scene3_machines_operating.jpg', label: '03 // DUAL HIGH-SPEED STITCHING (5,000 SPM)' },
  { id: 'garment', src: '/assets/video/scene4_garment_stitched.jpg', label: '04 // TAILORED CRAFTSMANSHIP TRANSFORMATION' }
];

const ANIMATION_DURATION_MS = 8500; // 8.5 seconds total cinematic sequence

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const canvasRef = useRef(null);
  const animFrameIdRef = useRef(null);
  const startTimeRef = useRef(null);
  const imagesRef = useRef([]);

  const [isRevealed, setIsRevealed] = useState(false);
  const [progressRatio, setProgressRatio] = useState(0);

  // Preload all 4 scene images immediately on mount
  useEffect(() => {
    let isCancelled = false;

    const loadedImages = [];
    let loadedCount = 0;

    SCENE_ASSETS.forEach((asset, idx) => {
      const img = new Image();
      img.src = asset.src;
      img.onload = () => {
        if (isCancelled) return;
        loadedImages[idx] = img;
        loadedCount += 1;
        if (loadedCount === SCENE_ASSETS.length) {
          imagesRef.current = loadedImages;
          // Start the 60 FPS rendering loop
          startAnimationLoop();
        }
      };
      img.onerror = () => {
        console.warn('Failed to load asset:', asset.src);
      };
    });

    return () => {
      isCancelled = true;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, []);

  // 60 FPS Canvas rendering function
  const startAnimationLoop = useCallback(() => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
    }
    startTimeRef.current = performance.now();

    const drawFrame = (now) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1.0, elapsed / ANIMATION_DURATION_MS);
      setProgressRatio(progress);

      const W = canvas.width;
      const H = canvas.height;

      const imgs = imagesRef.current;
      const img1 = imgs[0]; // Exploded
      const img2 = imgs[1]; // Assembled
      const img3 = imgs[2]; // Operating
      const img4 = imgs[3]; // Garment

      // Clear with bright pure white
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      // Helper for drawing image with zoom/pan
      const drawLayer = (img, scale = 1.0, offsetX = 0, offsetY = 0, alpha = 1.0) => {
        if (!img) return;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        const dw = W * scale;
        const dh = H * scale;
        const dx = (W - dw) / 2 + offsetX;
        const dy = (H - dh) / 2 + offsetY;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      };

      // Helper for drawing specular glints & light streaks across metallic parts
      const drawSpecularGleam = (t) => {
        ctx.save();
        const streakX = t * (W + 600) - 300;
        const grad = ctx.createLinearGradient(streakX - 120, 0, streakX + 120, H);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.45)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      };

      // Helper for drawing the technical scene badge
      const drawBadge = (label) => {
        ctx.save();
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
        ctx.beginPath();
        ctx.roundRect(24, 24, ctx.measureText(label).width + 24, 30, 15);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(label, 36, 44);
        ctx.restore();
      };

      // =========================================================================
      // SCENE TIMELINE (0.0 to 1.0):
      // 0.00 - 0.28: Scene 1 (Exploded Components floating & rotating)
      // 0.28 - 0.52: Scene 2 (Precision assembly into functional machine)
      // 0.52 - 0.74: Scene 3 (Dual operating machines with needles & red laser)
      // 0.74 - 0.90: Scene 4 (Garment transformation & floating showcase)
      // 0.90 - 1.00: Exit into pure white
      // =========================================================================

      if (progress < 0.28) {
        // SCENE 1: Exploded Components Entering & Floating
        const t = progress / 0.28;
        const enterAlpha = Math.min(1.0, t * 3.5);
        const scale = 1.06 - 0.06 * t;
        drawLayer(img1, scale, 0, (1 - t) * 8, enterAlpha);
        drawSpecularGleam(t);
        drawBadge('01 // PRECISION METALLIC COMPONENTS FLOATING');
      } 
      else if (progress < 0.52) {
        // SCENE 2: Precision Mechanical Assembly
        const t = (progress - 0.28) / 0.24;
        drawLayer(img1, 1.0, 0, 0, 1.0 - t);
        drawLayer(img2, 1.0 + (1 - t) * 0.03, 0, 0, t);
        
        // Alignment flash at lock-in (around t = 0.8)
        if (t > 0.75 && t < 0.95) {
          const flash = Math.sin((t - 0.75) / 0.2 * Math.PI) * 0.35;
          ctx.fillStyle = `rgba(255, 255, 255, ${flash})`;
          ctx.fillRect(0, 0, W, H);
        }
        drawBadge('02 // SYNCHRONIZED COMPONENT ASSEMBLY');
      } 
      else if (progress < 0.74) {
        // SCENE 3: Dual High-Speed Stitching Machines Operating
        const t = (progress - 0.52) / 0.22;
        if (t < 0.25) {
          const blend = t / 0.25;
          drawLayer(img2, 1.0, 0, 0, 1.0 - blend);
          drawLayer(img3, 1.0, 0, 0, blend);
        } else {
          drawLayer(img3, 1.0, 0, 0, 1.0);
        }

        // Rapid needle micro-vibration
        const needleVib = Math.sin(now * 0.05) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
        // Red laser alignment line along the fabric
        const laserPulse = 0.4 + 0.35 * Math.sin(now * 0.015);
        ctx.strokeStyle = `rgba(220, 38, 38, ${laserPulse})`;
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#DC2626';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(W * 0.1, H * 0.68 + needleVib * 0.2);
        ctx.lineTo(W * 0.9, H * 0.68 + needleVib * 0.2);
        ctx.stroke();
        ctx.restore();

        drawBadge('03 // DUAL HIGH-SPEED STITCHING (5,000 SPM)');
      } 
      else if (progress < 0.90) {
        // SCENE 4: Garment Craftsmanship Transformation
        const t = (progress - 0.74) / 0.16;
        if (t < 0.3) {
          const blend = t / 0.3;
          drawLayer(img3, 1.0, 0, 0, 1.0 - blend);
          drawLayer(img4, 1.0, 0, 0, blend);
        } else {
          const garmentT = (t - 0.3) / 0.7;
          const zoom = 1.0 + 0.05 * garmentT;
          drawLayer(img4, zoom, 0, -garmentT * 12, 1.0);
        }
        drawBadge('04 // TAILORED CRAFTSMANSHIP TRANSFORMATION');
      } 
      else {
        // SCENE 5: Fade Out into Pure White
        const t = (progress - 0.90) / 0.10;
        drawLayer(img4, 1.05, 0, -12 - t * 40, 1.0 - t);
        ctx.fillStyle = `rgba(255, 255, 255, ${t})`;
        ctx.fillRect(0, 0, W, H);
      }

      if (progress < 1.0) {
        animFrameIdRef.current = requestAnimationFrame(drawFrame);
      } else {
        // Animation sequence completed! Switch to clean hero with wordings only
        setIsRevealed(true);
      }
    };

    animFrameIdRef.current = requestAnimationFrame(drawFrame);
  }, []);

  const handleSkipIntro = () => {
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
    }
    setIsRevealed(true);
  };

  const handleReplayAnimation = () => {
    setIsRevealed(false);
    setProgressRatio(0);
    // Restart animation loop on next tick
    setTimeout(() => {
      startAnimationLoop();
    }, 50);
  };

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      {/* ================================================================
          MODE A: 3D CINEMATIC ANIMATION STAGE (DURING INTRO)
          ================================================================ */}
      {!isRevealed && (
        <div className="cinematic-stage-wrapper">
          {/* Skip Intro Button */}
          <button 
            className="cinematic-skip-badge"
            onClick={handleSkipIntro}
            id="skipIntroBtn"
            title="Skip to Hero Content"
          >
            <span>Skip Intro</span>
            <FastForward size={14} />
          </button>

          {/* 60 FPS HTML5 Canvas Animation Stage */}
          <canvas 
            ref={canvasRef}
            width={1376}
            height={768}
            className="cinematic-canvas-element"
          />

          {/* Progress Line */}
          <div 
            className="cinematic-stage-progress" 
            style={{ width: `${progressRatio * 100}%` }}
          />
        </div>
      )}

      {/* ================================================================
          MODE B: CLEAN REVEALED HERO SECTION (WORDINGS ONLY)
          - ZERO background machines
          - NO overlapping clutter
          - Clean pure white corporate aesthetic
          - Tagline, Large Heading, Subtitle, and Action Buttons
          ================================================================ */}
      {isRevealed && (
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
                onClick={handleReplayAnimation}
                id="heroReplayBtn"
                title="Watch 3D Industrial Animation"
              >
                <RotateCcw size={15} color="#DC2626" />
                <span>Watch 3D Animation</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
