import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Calendar, RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import '../styles/cinematic-hero.css';

// Exact letter definitions for "NARESH SYNDICATES"
// Each letter has vector stroke paths for realistic lockstitch embroidery
const BRAND_LETTERS = [
  { id: 'l-0', char: 'N', x: 210, width: 42, paths: ['M 0 38 L 0 0', 'M 0 0 L 30 38', 'M 30 38 L 30 0'] },
  { id: 'l-1', char: 'A', x: 258, width: 42, paths: ['M 0 38 L 15 0', 'M 15 0 L 30 38', 'M 6 25 L 24 25'] },
  { id: 'l-2', char: 'R', x: 306, width: 42, paths: ['M 0 38 L 0 0', 'M 0 0 C 22 0, 30 9, 22 19 C 16 23, 8 23, 0 23', 'M 13 23 L 30 38'] },
  { id: 'l-3', char: 'E', x: 354, width: 38, paths: ['M 26 0 L 0 0', 'M 0 0 L 0 38', 'M 0 38 L 26 38', 'M 0 19 L 20 19'] },
  { id: 'l-4', char: 'S', x: 398, width: 38, paths: ['M 26 7 C 22 0, 8 0, 4 7 C 0 15, 26 21, 26 30 C 26 38, 8 40, 0 32'] },
  { id: 'l-5', char: 'H', x: 442, width: 42, paths: ['M 0 0 L 0 38', 'M 0 19 L 30 19', 'M 30 0 L 30 38'] },
  { id: 'l-6', char: ' ', x: 490, width: 24, paths: [] }, // Space between words
  { id: 'l-7', char: 'S', x: 520, width: 38, paths: ['M 26 7 C 22 0, 8 0, 4 7 C 0 15, 26 21, 26 30 C 26 38, 8 40, 0 32'] },
  { id: 'l-8', char: 'Y', x: 564, width: 40, paths: ['M 0 0 L 16 19', 'M 32 0 L 16 19', 'M 16 19 L 16 38'] },
  { id: 'l-9', char: 'N', x: 610, width: 42, paths: ['M 0 38 L 0 0', 'M 0 0 L 30 38', 'M 30 38 L 30 0'] },
  { id: 'l-10', char: 'D', x: 658, width: 42, paths: ['M 0 38 L 0 0', 'M 0 0 C 24 0, 32 15, 30 19 C 28 27, 22 38, 0 38'] },
  { id: 'l-11', char: 'I', x: 706, width: 18, paths: ['M 7 0 L 7 38', 'M 0 0 L 14 0', 'M 0 38 L 14 38'] },
  { id: 'l-12', char: 'C', x: 730, width: 40, paths: ['M 30 9 C 26 0, 8 0, 4 11 C 0 23, 6 34, 17 38 C 26 40, 32 32, 32 28'] },
  { id: 'l-13', char: 'A', x: 776, width: 42, paths: ['M 0 38 L 15 0', 'M 15 0 L 30 38', 'M 6 25 L 24 25'] },
  { id: 'l-14', char: 'T', x: 824, width: 40, paths: ['M 0 0 L 34 0', 'M 17 0 L 17 38'] },
  { id: 'l-15', char: 'E', x: 870, width: 38, paths: ['M 26 0 L 0 0', 'M 0 0 L 0 38', 'M 0 38 L 26 38', 'M 0 19 L 20 19'] },
  { id: 'l-16', char: 'S', x: 914, width: 38, paths: ['M 26 7 C 22 0, 8 0, 4 7 C 0 15, 26 21, 26 30 C 26 38, 8 40, 0 32'] }
];

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const containerRef = useRef(null);
  const timelineRef = useRef(null);
  const audioCtxRef = useRef(null);

  // States: 'entering' | 'running' | 'stitching' | 'complete'
  const [stage, setStage] = useState('entering');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [speedSPM, setSpeedSPM] = useState(0);
  const [activeLetterIdx, setActiveLetterIdx] = useState(-1);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // SVG Refs
  const machineArmRef = useRef(null);
  const machineBedRef = useRef(null);
  const needleBarRef = useRef(null);
  const takeUpLeverRef = useRef(null);
  const flywheelRef = useRef(null);
  const fabricGroupRef = useRef(null);
  const dynamicThreadRef = useRef(null);
  const sparkRef = useRef(null);
  const finalDisplayRef = useRef(null);
  const stitchPathsRef = useRef([]);

  // Synthesized mechanical sewing audio
  const playStitchTick = () => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioContext();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {
      // Audio fallback
    }
  };

  // Accessibility: detect reduced motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mediaQuery.matches);

    const handleMediaChange = (e) => {
      setIsReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  // GSAP 4-Scene Orchestration
  useEffect(() => {
    if (isReducedMotion) {
      setStage('complete');
      setSpeedSPM(0);
      setActiveLetterIdx(BRAND_LETTERS.length - 1);
      if (machineArmRef.current) gsap.set([machineArmRef.current, machineBedRef.current], { opacity: 0.95, x: 0 });
      if (fabricGroupRef.current) gsap.set(fabricGroupRef.current, { x: -80 });
      if (finalDisplayRef.current) gsap.set(finalDisplayRef.current, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setStage('complete');
          setSpeedSPM(0);
        }
      });
      timelineRef.current = tl;

      // Initial element setups
      gsap.set([machineArmRef.current, machineBedRef.current], { x: 70, opacity: 0 });
      gsap.set(needleBarRef.current, { y: 0 });
      gsap.set(takeUpLeverRef.current, { rotation: 0, transformOrigin: '15px 15px' });
      gsap.set(sparkRef.current, { opacity: 0, scale: 0 });
      gsap.set(fabricGroupRef.current, { x: 180 }); // Fabric positioned to enter under needle

      // Prepare dashed lockstitch paths
      stitchPathsRef.current.forEach((pathEl) => {
        if (pathEl) {
          const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 90;
          gsap.set(pathEl, {
            strokeDasharray: '4 3',
            strokeDashoffset: len,
            opacity: 0.15
          });
        }
      });

      // ====================================================================
      // SCENE 1: MACHINE ENTRANCE
      // ====================================================================
      tl.to([machineArmRef.current, machineBedRef.current], {
        x: 0,
        opacity: 1,
        duration: 1.1,
        ease: 'power3.out',
        onStart: () => setStage('entering')
      });

      // Digital controller powers on
      tl.to({}, {
        duration: 0.5,
        onStart: () => {
          setStage('running');
          setSpeedSPM(1800);
        }
      }, '-=0.3');

      // ====================================================================
      // SCENE 2: MACHINE STARTS RUNNING (Needle, Thread, Flywheel, Vibration)
      // ====================================================================
      const flywheelTween = gsap.to(flywheelRef.current, {
        rotation: 360,
        repeat: -1,
        duration: 0.4,
        ease: 'none',
        transformOrigin: 'center center'
      });

      const machineVibeTween = gsap.to([machineArmRef.current, machineBedRef.current], {
        y: '+=0.5',
        repeat: -1,
        yoyo: true,
        duration: 0.045,
        ease: 'sine.inOut'
      });

      const needleStrokeTween = gsap.to(needleBarRef.current, {
        y: 24,
        repeat: -1,
        yoyo: true,
        duration: 0.075,
        ease: 'power1.inOut',
        onRepeat: () => {
          playStitchTick();
        }
      });

      const takeUpTween = gsap.to(takeUpLeverRef.current, {
        rotation: -30,
        repeat: -1,
        yoyo: true,
        duration: 0.075,
        ease: 'sine.inOut'
      });

      tl.add(() => {
        setStage('stitching');
        setSpeedSPM(4800);
      });

      // ====================================================================
      // SCENE 3: PROGRESSIVELY STITCHING "NARESH SYNDICATES"
      // ====================================================================
      const needleStationX = 436; // Needle strike coordinate in SVG

      BRAND_LETTERS.forEach((letter, index) => {
        if (letter.char === ' ') {
          tl.to(fabricGroupRef.current, {
            x: -(letter.x - needleStationX + 15),
            duration: 0.12,
            ease: 'linear'
          });
          return;
        }

        const letterTargetShift = -(letter.x - needleStationX);

        tl.add(`stitch-${letter.id}`);

        // Fabric glides so letter meets needle point
        tl.to(fabricGroupRef.current, {
          x: letterTargetShift,
          duration: 0.25,
          ease: 'power1.inOut',
          onStart: () => {
            setActiveLetterIdx(index);
          }
        }, `stitch-${letter.id}`);

        // Golden lockstitches emerge on fabric
        const letterPaths = stitchPathsRef.current.filter(p => p && p.dataset.letterId === letter.id);
        if (letterPaths.length > 0) {
          letterPaths.forEach((pathEl, pIdx) => {
            tl.to(pathEl, {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.22 / letterPaths.length,
              ease: 'power1.out',
              onStart: () => {
                gsap.fromTo(sparkRef.current, 
                  { opacity: 0.9, scale: 0.4 },
                  { opacity: 0, scale: 1.3, duration: 0.08, ease: 'power2.out' }
                );
              }
            }, `stitch-${letter.id}+=${pIdx * (0.22 / letterPaths.length)}`);
          });
        }
      });

      tl.add('finishStitching');

      // ====================================================================
      // SCENE 4: FINAL HERO DISPLAY (Machine parks, Brand Shines, Buttons)
      // ====================================================================
      tl.to({}, {
        duration: 0.5,
        onStart: () => {
          setSpeedSPM(1600);
        },
        onComplete: () => {
          needleStrokeTween.kill();
          takeUpTween.kill();
          machineVibeTween.kill();
          flywheelTween.kill();
          gsap.to(needleBarRef.current, { y: 0, duration: 0.35, ease: 'power2.out' });
          gsap.to(takeUpLeverRef.current, { rotation: 0, duration: 0.35, ease: 'power2.out' });
          gsap.to([machineArmRef.current, machineBedRef.current], { y: 0, duration: 0.2 });
          setSpeedSPM(0);
        }
      }, 'finishStitching');

      // Center the complete stitched fabric banner in hero display
      tl.to(fabricGroupRef.current, {
        x: -95,
        duration: 0.85,
        ease: 'power3.inOut'
      }, 'finishStitching+=0.2');

      // Golden thread luster sheen
      tl.to('.stitch-path-letter', {
        stroke: '#FDE68A',
        duration: 0.45,
        stagger: 0.015,
        ease: 'power1.inOut'
      }, 'finishStitching+=0.5');

      // Final Hero Display smoothly cascades in
      tl.to(finalDisplayRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        onStart: () => setStage('complete')
      }, 'finishStitching+=0.7');

      // Staggered reveal for action buttons & trust badges
      tl.fromTo('.hero-action-buttons, .hero-trust-metrics', 
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' },
        'finishStitching+=0.95'
      );
    }, containerRef);

    return () => ctx.revert();
  }, [isReducedMotion]);

  const handleSkipAnimation = () => {
    if (timelineRef.current) {
      timelineRef.current.progress(1);
    }
    setStage('complete');
    setSpeedSPM(0);
    setActiveLetterIdx(BRAND_LETTERS.length - 1);
  };

  const handleReplayAnimation = () => {
    setStage('entering');
    setActiveLetterIdx(-1);
    if (timelineRef.current) {
      timelineRef.current.restart();
    }
  };

  return (
    <section 
      className="cinematic-hero-section" 
      id="home"
      ref={containerRef}
      aria-label="Naresh Syndicates Cinematic Sewing Machine Hero"
    >
      <div className="cinematic-canvas-wrapper">
        {/* Top Operational Status Bar & Control Strip */}
        <div className="cinematic-control-bar">
          <div className="cinematic-status-pill">
            <span className={`cinematic-status-dot ${stage}`} />
            <span>
              {stage === 'entering' && 'Industrial Lockstitch System // Initializing'}
              {stage === 'running' && `High-Speed Direct Drive // Calibrating [${speedSPM} SPM]`}
              {stage === 'stitching' && `Automated Lockstitch // Stitching Brand Lockup [${speedSPM} SPM]`}
              {stage === 'complete' && 'Brand Calibration Verified // Direct-Drive Ready'}
            </span>
          </div>

          <div className="cinematic-actions-group">
            <button 
              className="cinematic-pill-btn"
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute Mechanical Audio' : 'Enable Mechanical Sound FX'}
              aria-label={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            >
              {soundEnabled ? <Volume2 size={13} color="#F59E0B" /> : <VolumeX size={13} />}
              <span>{soundEnabled ? 'Audio On' : 'Audio Off'}</span>
            </button>

            {stage !== 'complete' && (
              <button 
                className="cinematic-pill-btn"
                onClick={handleSkipAnimation}
                title="Skip to Hero Content"
              >
                <span>Skip Intro</span>
                <ChevronRight size={13} />
              </button>
            )}

            {stage === 'complete' && (
              <button 
                className="cinematic-pill-btn"
                onClick={handleReplayAnimation}
                title="Replay Stitching Animation"
              >
                <RotateCcw size={13} />
                <span>Replay Animation</span>
              </button>
            )}
          </div>
        </div>

        {/* Cinematic SVG Stage */}
        <svg 
          className="cinematic-svg-stage" 
          viewBox="0 0 1200 590" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="cinematicStageGlow" cx="45%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#1E293B" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#0B1323" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#050811" stopOpacity="1" />
            </radialGradient>

            <linearGradient id="taskLampBeamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE8B6" stopOpacity="0.26" />
              <stop offset="40%" stopColor="#F59E0B" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="needleWorkLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="35%" stopColor="#FDE68A" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="chassisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#E2E8F0" />
              <stop offset="85%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>

            <linearGradient id="chassisDarkTrim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            <linearGradient id="chromeSteelGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="30%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>

            <linearGradient id="goldThreadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="85%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            <linearGradient id="lcdScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>

            {/* Premium Woven Textile Texture */}
            <pattern id="fabricWeavePattern" width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill="#141E33" />
              <path d="M 0 2.5 L 10 2.5 M 0 7.5 L 10 7.5" stroke="#1E293B" strokeWidth="0.7" />
              <path d="M 2.5 0 L 2.5 10 M 7.5 0 L 7.5 10" stroke="#0F172A" strokeWidth="0.7" />
              <circle cx="5" cy="5" r="0.5" fill="#334155" opacity="0.5" />
            </pattern>

            <linearGradient id="workbenchGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="20%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#080C14" />
            </linearGradient>

            <filter id="machineShadow" x="-10%" y="-10%" width="130%" height="140%">
              <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#000000" floodOpacity="0.55" />
            </filter>
            <filter id="fabricShadow" x="-5%" y="-10%" width="115%" height="135%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000000" floodOpacity="0.45" />
            </filter>
            <filter id="threadGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.5" floodColor="#F59E0B" floodOpacity="0.85" />
            </filter>
          </defs>

          {/* Background Ambient Stage */}
          <rect width="1200" height="590" fill="url(#cinematicStageGlow)" />

          {/* Workbench Table Top */}
          <g id="workbenchGroup">
            <rect x="60" y="475" width="1080" height="105" rx="6" fill="url(#workbenchGrad)" stroke="#334155" strokeWidth="1" />
            <rect x="60" y="570" width="1080" height="10" fill="url(#chromeSteelGrad)" />
            {Array.from({ length: 45 }).map((_, i) => (
              <line 
                key={`ruler-${i}`} 
                x1={100 + i * 22} 
                y1={570} 
                x2={100 + i * 22} 
                y2={i % 5 === 0 ? 578 : 574} 
                stroke="#0F172A" 
                strokeWidth={i % 5 === 0 ? "1.4" : "0.8"} 
              />
            ))}
          </g>

          {/* Overhead Industrial Task Lamp & Conic Light Beam */}
          <g id="overheadLampGroup">
            <line x1="436" y1="0" x2="436" y2="40" stroke="#64748B" strokeWidth="3" />
            <path d="M 401 52 C 401 42, 471 42, 471 52 L 481 64 L 391 64 Z" fill="url(#chromeSteelGrad)" stroke="#334155" strokeWidth="1" />
            <rect x="424" y="40" width="24" height="4" fill="#D97706" />
            <circle cx="436" cy="62" r="6" fill="#FDE68A" />
            <polygon points="436,64 260,530 612,530" fill="url(#taskLampBeamGrad)" className="task-lamp-beam" />
            <ellipse cx="436" cy="460" rx="190" ry="60" fill="url(#needleWorkLight)" pointerEvents="none" />
          </g>

          {/* ================================================================
              LAYER 1: MACHINE BED (Located beneath the fabric runner)
              ================================================================ */}
          <g id="machineBedLayer" ref={machineBedRef} filter="url(#machineShadow)">
            {/* Base Casting */}
            <path 
              d="M 330 460 L 910 460 C 920 460, 925 464, 925 472 L 920 488 L 320 488 L 315 472 C 315 464, 320 460, 330 460 Z" 
              fill="url(#chassisGrad)" 
              stroke="#64748B" 
              strokeWidth="1.2" 
            />
            {/* Stainless Steel Needle Throat Plate */}
            <rect x="408" y="456" width="56" height="8" rx="1.5" fill="url(#chromeSteelGrad)" stroke="#475569" strokeWidth="0.8" />
            <ellipse cx="436" cy="460" rx="2.5" ry="1.5" fill="#020617" />
          </g>

          {/* ================================================================
              LAYER 2: FABRIC RUNNER (Rests on top of the bed plate)
              ================================================================ */}
          <g id="fabricContainer" ref={fabricGroupRef}>
            {/* Premium Woven Cloth Piece */}
            <rect 
              x="130" 
              y="446" 
              width="940" 
              height="68" 
              rx="4" 
              fill="url(#fabricWeavePattern)" 
              stroke="#334155" 
              strokeWidth="1.2" 
              filter="url(#fabricShadow)" 
            />

            {/* Perimeter Hem Stitching */}
            <line x1="140" y1="452" x2="1060" y2="452" stroke="#D97706" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.75" />
            <line x1="140" y1="508" x2="1060" y2="508" stroke="#D97706" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.75" />

            {/* Stitched Letters: "NARESH SYNDICATES" */}
            <g id="brandStitchesGroup">
              {BRAND_LETTERS.map((letter, lIdx) => {
                if (letter.char === ' ') return null;
                const isCurrentActive = lIdx === activeLetterIdx;
                const isPassed = activeLetterIdx > lIdx;

                return (
                  <g key={letter.id} transform={`translate(${letter.x}, 460)`}>
                    {/* Puncture Marks */}
                    <circle cx="0" cy="0" r="1.4" className="stitch-puncture" />
                    <circle cx="0" cy="38" r="1.4" className="stitch-puncture" />
                    <circle cx="30" cy="0" r="1.4" className="stitch-puncture" />
                    <circle cx="30" cy="38" r="1.4" className="stitch-puncture" />

                    {/* Letter Embroidery Lockstitch Paths */}
                    {letter.paths.map((d, pIdx) => (
                      <path
                        key={`${letter.id}-p-${pIdx}`}
                        ref={(el) => {
                          if (el && !stitchPathsRef.current.includes(el)) {
                            stitchPathsRef.current.push(el);
                          }
                        }}
                        data-letter-id={letter.id}
                        d={d}
                        className={`stitch-path-letter ${isPassed || stage === 'complete' ? 'stitched' : ''}`}
                        strokeWidth="3.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}

                    {/* Active letter indicator */}
                    {isCurrentActive && (
                      <rect 
                        x="-3" 
                        y="-3" 
                        width={letter.width + 6} 
                        height="44" 
                        rx="3" 
                        fill="rgba(245, 158, 11, 0.08)" 
                        stroke="rgba(251, 191, 36, 0.3)" 
                        strokeWidth="1" 
                        strokeDasharray="2 2"
                      />
                    )}
                  </g>
                );
              })}
            </g>
          </g>

          {/* ================================================================
              LAYER 3: MACHINE ARM, NEEDLE & OPERATING COMPONENTS (Above fabric)
              ================================================================ */}
          <g id="sewingMachineArmLayer" ref={machineArmRef} filter="url(#machineShadow)">
            {/* Machine Pillar (Right Column) */}
            <path 
              d="M 750 460 L 890 460 C 900 460, 908 440, 906 385 L 892 210 C 890 190, 875 180, 855 180 L 775 180 C 755 180, 742 195, 742 220 L 748 460 Z" 
              fill="url(#chassisGrad)" 
              stroke="#94A3B8" 
              strokeWidth="1.2" 
            />
            <path d="M 760 210 L 760 450" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />

            {/* Horizontal Casting Arm */}
            <path 
              d="M 865 180 L 420 180 C 395 180, 385 195, 385 220 L 385 320 C 385 332, 395 338, 410 338 L 475 338 C 485 338, 492 332, 495 320 L 510 260 C 518 240, 535 235, 560 235 L 775 235 L 865 180 Z" 
              fill="url(#chassisGrad)" 
              stroke="#94A3B8" 
              strokeWidth="1.2" 
            />

            {/* Brushed Chrome Left Faceplate */}
            <path d="M 385 200 L 415 200 L 415 336 L 385 336 Z" fill="url(#chromeSteelGrad)" stroke="#64748B" strokeWidth="1" />
            <rect x="399" y="215" width="4" height="60" rx="2" fill="#0F172A" />

            {/* Brand Emblem Badge on Arm: NARESH SYNDICATES */}
            <g transform="translate(560, 192)">
              <rect x="0" y="0" width="165" height="30" rx="3" fill="#0F172A" stroke="#D97706" strokeWidth="1" />
              <text x="12" y="17" fill="#F8FAFC" fontSize="10.5" fontWeight="800" letterSpacing="0.08em" fontFamily="'Outfit', sans-serif">
                NARESH SYNDICATES
              </text>
              <text x="12" y="26" fill="#F59E0B" fontSize="6.5" fontWeight="700" letterSpacing="0.1em">
                DIRECT DRIVE DDL-9000C
              </text>
              <circle cx="150" cy="15" r="7" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="0.8" />
              <text x="146.5" y="18" fill="#FFFFFF" fontSize="7" fontWeight="bold">N</text>
            </g>

            {/* Digital Control Panel on Pillar */}
            <g id="digitalLcdPanel" transform="translate(770, 245)">
              <rect x="0" y="0" width="105" height="120" rx="4" fill="url(#lcdScreenGrad)" stroke="#334155" strokeWidth="1.5" />
              <rect x="6" y="6" width="93" height="18" rx="2" fill="#0F172A" />
              <text x="12" y="18" fill="#38BDF8" fontSize="7.5" fontWeight="700" fontFamily="monospace">
                SERVO 450W
              </text>
              <circle cx="88" cy="15" r="3.5" fill={stage === 'complete' ? '#3B82F6' : '#10B981'} />

              {/* Speed RPM Display */}
              <text x="12" y="52" fill="#F8FAFC" fontSize="24" fontWeight="900" fontFamily="'Outfit', monospace">
                {String(speedSPM).padStart(4, '0')}
              </text>
              <text x="74" y="52" fill="#94A3B8" fontSize="8" fontWeight="600">
                SPM
              </text>

              {/* Status Readout */}
              <rect x="6" y="64" width="93" height="22" rx="2" fill="#1E293B" />
              <text x="12" y="78" fill="#FBBF24" fontSize="8.5" fontWeight="600">
                {stage === 'stitching' ? '● EMBROIDERY LOCK' : stage === 'complete' ? '✔ LOCKED & PARKED' : 'READY TO RUN'}
              </text>

              {/* Keypads */}
              <rect x="8" y="94" width="26" height="16" rx="2" fill="#334155" />
              <text x="14" y="105" fill="#E2E8F0" fontSize="7" fontWeight="bold">P1</text>
              <rect x="39" y="94" width="26" height="16" rx="2" fill="#334155" />
              <text x="45" y="105" fill="#E2E8F0" fontSize="7" fontWeight="bold">P2</text>
              <rect x="70" y="94" width="26" height="16" rx="2" fill="#B45309" />
              <text x="74" y="105" fill="#FFFFFF" fontSize="7" fontWeight="bold">CUT</text>
            </g>

            {/* Reverse Feed Lever & Stitch Length Dial */}
            <g transform="translate(755, 385)">
              <circle cx="20" cy="20" r="18" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
              <circle cx="20" cy="20" r="12" fill="url(#chromeSteelGrad)" />
              <text x="17" y="24" fill="#0F172A" fontSize="10" fontWeight="bold">4</text>
              <rect x="-18" y="32" width="46" height="8" rx="2" fill="#334155" stroke="#64748B" strokeWidth="0.8" />
              <circle cx="-16" cy="36" r="6" fill="url(#chromeSteelGrad)" />
            </g>

            {/* Spinning Flywheel */}
            <g id="flywheelGroup" ref={flywheelRef} transform="translate(895, 225)">
              <rect x="-6" y="-45" width="24" height="90" rx="3" fill="url(#chassisDarkTrim)" stroke="#475569" strokeWidth="1.2" />
              <circle cx="6" cy="0" r="32" fill="none" stroke="url(#chromeSteelGrad)" strokeWidth="6" />
              <line x1="-18" y1="0" x2="30" y2="0" stroke="#64748B" strokeWidth="3" />
              <line x1="6" y1="-26" x2="6" y2="26" stroke="#64748B" strokeWidth="3" />
              <circle cx="6" cy="0" r="8" fill="url(#chromeSteelGrad)" />
            </g>

            {/* Spool Stand with Golden Industrial Thread Cone */}
            <g id="threadSpoolGroup" transform="translate(830, 95)">
              <line x1="15" y1="0" x2="15" y2="85" stroke="#94A3B8" strokeWidth="2.5" />
              <ellipse cx="15" cy="85" rx="18" ry="4" fill="#475569" />
              <path d="M 3 84 L 27 84 L 22 25 L 8 25 Z" fill="url(#goldThreadGrad)" stroke="#B45309" strokeWidth="1" filter="url(#threadGlow)" />
              <line x1="7" y1="40" x2="23" y2="40" stroke="#FEF08A" strokeWidth="1" opacity="0.6" />
              <line x1="5" y1="60" x2="25" y2="60" stroke="#FEF08A" strokeWidth="1" opacity="0.6" />
              <path d="M 15 0 C 15 -18, -20 -15, -40 -5" fill="none" stroke="#94A3B8" strokeWidth="2" />
              <circle cx="-40" cy="-5" r="2.5" fill="none" stroke="#D97706" strokeWidth="1.5" />
            </g>

            {/* Rotary Thread Tension Disks Assembly */}
            <g id="tensionAssembly" transform="translate(470, 255)">
              <circle cx="0" cy="0" r="14" fill="url(#chromeSteelGrad)" stroke="#475569" strokeWidth="1" />
              <circle cx="0" cy="0" r="9" fill="#1E293B" />
              <circle cx="0" cy="0" r="5" fill="#D97706" />
              <rect x="-1" y="-12" width="2" height="24" fill="#FFFFFF" opacity="0.7" />
            </g>

            {/* Dynamic Oscillating Thread Take-Up Lever */}
            <g id="takeUpLeverGroup" ref={takeUpLeverRef} transform="translate(402, 235)">
              <path d="M 0 0 C 10 -15, 28 -28, 36 -32 C 40 -34, 44 -30, 42 -25 C 36 -15, 20 -4, 0 8 Z" fill="url(#chromeSteelGrad)" stroke="#475569" strokeWidth="0.8" />
              <circle cx="37" cy="-30" r="2.5" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1" />
            </g>

            {/* Presser Foot Resting Firmly on Top of Fabric */}
            <g id="presserFootGroup" transform="translate(432, 330)">
              <rect x="-3" y="0" width="6" height="116" fill="url(#chromeSteelGrad)" stroke="#475569" strokeWidth="0.8" />
              <rect x="-8" y="55" width="16" height="8" rx="1.5" fill="#334155" stroke="#94A3B8" strokeWidth="0.6" />
              <path d="M -12 112 L 16 112 L 22 116 L -16 116 Z" fill="url(#chromeSteelGrad)" stroke="#334155" strokeWidth="1" />
              <rect x="2" y="110" width="5" height="7" fill="#0F172A" />
            </g>

            {/* Dynamic Reciprocating Needle Bar & Needle */}
            <g id="needleBarGroup" ref={needleBarRef} transform="translate(436, 318)">
              <rect x="-2" y="0" width="4" height="105" fill="url(#chromeSteelGrad)" stroke="#475569" strokeWidth="0.7" />
              <rect x="-5" y="90" width="10" height="9" rx="1" fill="#334155" stroke="#94A3B8" strokeWidth="0.6" />
              <circle cx="4" cy="94.5" r="2" fill="url(#chromeSteelGrad)" />

              <g id="needle" transform="translate(0, 99)">
                <rect x="-1" y="0" width="2" height="18" fill="url(#chromeSteelGrad)" />
                <path d="M -1 18 L 1 18 L 0 35 Z" fill="url(#chromeSteelGrad)" stroke="#64748B" strokeWidth="0.4" />
                <ellipse cx="0" cy="28" rx="0.8" ry="1.8" fill="#020617" />
              </g>
            </g>

            {/* Dynamic Golden Thread Line */}
            <path 
              id="activeThread" 
              ref={dynamicThreadRef}
              d="M 790 90 C 650 90, 485 180, 470 255 C 455 260, 430 220, 439 205 C 445 250, 436 380, 436 448" 
              className="stitch-thread-active" 
            />

            {/* Needle Puncture Spark Effect */}
            <g id="needleSpark" ref={sparkRef} transform="translate(436, 448)" pointerEvents="none">
              <circle cx="0" cy="0" r="14" fill="url(#needleWorkLight)" />
              <polygon points="0,-12 3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3" fill="#FDE68A" />
            </g>
          </g>
        </svg>

        {/* ==================================================================
            SCENE 4: FINAL HERO DISPLAY CONTENT & CALL-TO-ACTIONS
            ================================================================== */}
        <div 
          className={`cinematic-final-display ${stage === 'complete' ? 'active' : ''}`} 
          ref={finalDisplayRef}
        >
          <div className="hero-brand-lockup">
            <div className="hero-brand-badge">
              <Sparkles size={14} color="#FBBF24" />
              <span>Precision Garment Engineering Since 1998</span>
            </div>

            {/* Exact Company Name: NARESH SYNDICATES */}
            <h1 className="hero-brand-title">
              NARESH SYNDICATES
            </h1>

            {/* Professional Tagline */}
            <p className="hero-brand-tagline">
              Pioneering Industrial Garment Machinery, Automated Lockstitch & Computerized Sewing Solutions
            </p>

            <p className="hero-brand-subtext">
              Authorized Sales, Precision Calibration & Genuine Spares for High-Speed Apparel Manufacturers in Tirupur & Global Garment Hubs.
            </p>
          </div>

          {/* Smoothly Animated CTA Buttons */}
          <div className="hero-action-buttons">
            <button 
              className="btn-hero-primary"
              onClick={onExploreClick}
              id="heroExploreBtn"
            >
              <span>Explore Machines</span>
              <ArrowRight size={18} />
            </button>

            <button 
              className="btn-hero-secondary"
              onClick={onScheduleVisitClick}
              id="heroVisitBtn"
            >
              <Calendar size={18} color="#FBBF24" />
              <span>Schedule a Visit</span>
            </button>
          </div>

          {/* Core Trust Metrics */}
          <div className="hero-trust-metrics">
            <div className="hero-metric-item">
              <CheckCircle2 size={24} color="#F59E0B" />
              <div>
                <div className="hero-metric-value">28+</div>
                <div className="hero-metric-label">Years Industry Trust</div>
              </div>
            </div>

            <div className="hero-metric-item">
              <CheckCircle2 size={24} color="#F59E0B" />
              <div>
                <div className="hero-metric-value">40+</div>
                <div className="hero-metric-label">Calibrated Machine Models</div>
              </div>
            </div>

            <div className="hero-metric-item">
              <CheckCircle2 size={24} color="#F59E0B" />
              <div>
                <div className="hero-metric-value">100%</div>
                <div className="hero-metric-label">Genuine Spares & Support</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
