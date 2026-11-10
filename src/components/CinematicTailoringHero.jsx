import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Calendar } from 'lucide-react';
import '../styles/cinematic-hero.css';

// Exact letter stops across "NARESH SYNDICATES" (X: 380 to 1005 in 1376x768 coordinates)
const STITCH_STOPS = [
  { char: 'N', x: 450, cx: 428 },
  { char: 'A', x: 498, cx: 474 },
  { char: 'R', x: 536, cx: 512 },
  { char: 'E', x: 567, cx: 546 },
  { char: 'S', x: 597, cx: 582 },
  { char: 'H', x: 642, cx: 618 },
  { char: ' ', x: 653, cx: 648 },
  { char: 'S', x: 685, cx: 668 },
  { char: 'Y', x: 724, cx: 704 },
  { char: 'N', x: 764, cx: 744 },
  { char: 'D', x: 803, cx: 784 },
  { char: 'I', x: 827, cx: 814 },
  { char: 'C', x: 861, cx: 844 },
  { char: 'A', x: 904, cx: 882 },
  { char: 'T', x: 924, cx: 914 },
  { char: 'E', x: 963, cx: 944 },
  { char: 'S', x: 1010, cx: 984 }
];

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const containerRef = useRef(null);
  const puppetRigRef = useRef(null);
  const spoolDiscRef = useRef(null);
  const sparkRef = useRef(null);
  const dynamicThreadRef = useRef(null);
  const clipRectRef = useRef(null);
  const shimmerRef = useRef(null);

  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    // Respect accessibility settings
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsCompleted(true);
      if (clipRectRef.current) {
        gsap.set(clipRectRef.current, { attr: { width: 630 } });
      }
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Organic 3D Puppet Floating & Inquisitive Tilt
      gsap.to(puppetRigRef.current, {
        y: -12,
        rotation: -2.0,
        duration: 2.2,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut'
      });

      // 2. Continuous Thread Spool Rotation (Center: 757, 100)
      gsap.to(spoolDiscRef.current, {
        rotation: 360,
        duration: 1.2,
        repeat: -1,
        ease: 'none',
        transformOrigin: '757px 100px'
      });

      // 3. Dynamic Red Thread Vibration
      gsap.to(dynamicThreadRef.current, {
        attr: { d: 'M 757 100 C 720 120, 642 195, 636 215 C 625 250, 606 315, 616 532' },
        duration: 0.075,
        repeat: -1,
        yoyo: true,
        ease: 'power1.inOut'
      });

      // 4. Master Progressive Brand Stitching Sequence
      const masterTimeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 3.5,
        onRepeat: () => {
          setIsCompleted(false);
          gsap.set(clipRectRef.current, { attr: { width: 0 } });
        }
      });

      // Start with blank unstitched fabric
      masterTimeline.set(clipRectRef.current, { attr: { width: 0 } });
      masterTimeline.set(sparkRef.current, { opacity: 0, scale: 0.5 });
      masterTimeline.set(shimmerRef.current, { x: -200, opacity: 0 });

      // Progressive letter stitching
      STITCH_STOPS.forEach((stop) => {
        const targetWidth = stop.x - 380;

        if (stop.char === ' ') {
          masterTimeline.to(clipRectRef.current, {
            attr: { width: targetWidth },
            duration: 0.12,
            ease: 'linear'
          });
          return;
        }

        masterTimeline.to(clipRectRef.current, {
          attr: { width: targetWidth },
          duration: 0.15,
          ease: 'power1.out',
          onStart: () => {
            // Tactile puncture micro-spark at letter stitch point
            gsap.set(sparkRef.current, {
              attr: { cx: stop.cx, cy: 572 }
            });
            gsap.fromTo(sparkRef.current,
              { opacity: 0.95, scale: 0.6 },
              { opacity: 0, scale: 1.5, duration: 0.1, ease: 'power2.out' }
            );
          }
        });
      });

      // Fully stitched: reveal full 630px width
      masterTimeline.to(clipRectRef.current, {
        attr: { width: 630 },
        duration: 0.1,
        onComplete: () => setIsCompleted(true)
      });

      // Shimmer sweep across completed "NARESH SYNDICATES"
      masterTimeline.fromTo(shimmerRef.current,
        { x: 370, opacity: 0.85 },
        { x: 1030, opacity: 0, duration: 0.85, ease: 'power2.out' }
      );

      // Charming puppet head nod of pride & joy
      masterTimeline.to(puppetRigRef.current, {
        y: 4,
        rotation: 0.8,
        duration: 0.24,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      }, '-=0.5');

      // Hold completed view before repeat
      masterTimeline.to({}, { duration: 3.2 });

      // Clean fade reset
      masterTimeline.to(clipRectRef.current, {
        attr: { width: 0 },
        duration: 0.35,
        ease: 'power2.inOut'
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      ref={containerRef}
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="corporate-hero-container">
        {/* ================================================================
            EXACT 5-TIER LAYOUT ORDER:
            1. Small elegant company tagline
            2. Large NARESH SYNDICATES heading
            3. Short business description
            4. Explore Machines button
            5. Schedule a Visit button
            ================================================================ */}
        <div className="hero-text-block">
          {/* 1. Small elegant company tagline */}
          <div className="hero-tagline">
            <span className="hero-tagline-dot" />
            <span>Industrial Garment Machinery • Established 1998</span>
          </div>

          {/* 2. Large NARESH SYNDICATES heading */}
          <h1 className="hero-heading">
            NARESH SYNDICATES
          </h1>

          {/* 3. Short business description */}
          <p className="hero-description">
            Authorized industrial sewing machines, automated lockstitch systems, and genuine calibration spares for high-speed apparel manufacturers in Tirupur and worldwide.
          </p>

          {/* 4 & 5. Action Buttons Group */}
          <div className="hero-cta-group">
            {/* 4. Explore Machines */}
            <button 
              className="btn-hero-explore"
              onClick={onExploreClick}
              id="heroExploreBtn"
            >
              <span>Explore Machines</span>
              <ArrowRight size={17} />
            </button>

            {/* 5. Schedule a Visit */}
            <button 
              className="btn-hero-visit"
              onClick={onScheduleVisitClick}
              id="heroVisitBtn"
            >
              <Calendar size={17} color="#DC2626" />
              <span>Schedule a Visit</span>
            </button>
          </div>
        </div>

        {/* ================================================================
            CHARMING 3D ANIMATED PUPPET INDUSTRIAL SEWING MACHINE
            Features:
            - Stylized 3D animated movie puppet character (Pixar style)
            - Exaggerated rounded chubby proportions, oversized cute head
            - Soft toy-like pearl-white body with brushed silver details & navy rim
            - Suspended in mid-air above a clean white fabric ribbon
            - Stitches "NARESH SYNDICATES" progressively onto the fabric
            - Rotating thread spool, dynamic red thread
            - Organic tilt, bob, and proud puppet nod
            - Pure white studio environment with soft contact shadows
            - ONLY the upper head, needle mechanism, spool & presser foot
            ================================================================ */}
        <div className="puppet-stage-container">
          {/* 3D Animated Puppet Character Rig */}
          <div className="puppet-character-rig" ref={puppetRigRef}>
            {/* Base Layer: 3D Puppet with clean unstitched white fabric */}
            <img 
              src="/assets/hero/puppet_character_blank.png" 
              alt="Naresh Syndicates 3D Puppet Sewing Machine" 
              className="puppet-render-img"
            />

            {/* Interactive Vector Animation Layer & Progressive Stitching Reveal */}
            <svg 
              className="puppet-interactive-overlay"
              viewBox="0 0 1376 768" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Needle Puncture Glow */}
                <radialGradient id="stitchPunctureGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#DC2626" stopOpacity="0.9" />
                  <stop offset="45%" stopColor="#EF4444" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
                </radialGradient>

                {/* Rotating Spool Rim Gradient */}
                <linearGradient id="puppetSpoolGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DC2626" />
                  <stop offset="50%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#991B1B" />
                </linearGradient>

                {/* Progressive Stitching Reveal Clip Path */}
                <clipPath id="brandStitchClip">
                  <rect 
                    ref={clipRectRef} 
                    x="380" 
                    y="535" 
                    width="0" 
                    height="95" 
                  />
                </clipPath>

                {/* Shimmer Highlight Gradient */}
                <linearGradient id="stitchShimmerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* 1. PROGRESSIVE STITCHED LETTERS LAYER */}
              <g clipPath="url(#brandStitchClip)">
                <image 
                  href="/assets/hero/puppet_character_letters.png" 
                  x="0" 
                  y="0" 
                  width="1376" 
                  height="768" 
                />
              </g>

              {/* Shimmer sweep bar on completed text */}
              <rect 
                ref={shimmerRef} 
                x="0" 
                y="550" 
                width="80" 
                height="65" 
                fill="url(#stitchShimmerGrad)" 
                pointerEvents="none" 
              />

              {/* 2. ROTATING THREAD SPOOL (Center: 757, 100) */}
              <g ref={spoolDiscRef} transform="translate(757, 100)">
                <circle cx="0" cy="0" r="15" fill="url(#puppetSpoolGrad)" stroke="#B91C1C" strokeWidth="1" opacity="0.95" />
                <line x1="-11" y1="0" x2="11" y2="0" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="0" y1="-11" x2="0" y2="11" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
              </g>

              {/* 3. DYNAMIC RED THREAD (Spool -> Guide Eyelet -> Needle Eye) */}
              <path 
                ref={dynamicThreadRef}
                d="M 757 100 C 720 120, 642 195, 636 215 C 625 250, 606 315, 616 525" 
                stroke="#DC2626" 
                strokeWidth="2.2" 
                strokeLinecap="round" 
                fill="none" 
              />

              {/* 4. TACTILE PUNCTURE MICRO-SPARK */}
              <circle 
                ref={sparkRef} 
                cx="616" 
                cy="560" 
                r="14" 
                fill="url(#stitchPunctureGlow)" 
                pointerEvents="none" 
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}

