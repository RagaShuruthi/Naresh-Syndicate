import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowRight, Calendar } from 'lucide-react';
import '../styles/cinematic-hero.css';

// Exact letter definitions for "NARESH SYNDICATES"
const BRAND_LETTERS = [
  { id: 'l-0', char: 'N', x: 140, width: 38, paths: ['M 0 34 L 0 0', 'M 0 0 L 26 34', 'M 26 34 L 26 0'] },
  { id: 'l-1', char: 'A', x: 182, width: 38, paths: ['M 0 34 L 13 0', 'M 13 0 L 26 34', 'M 5 22 L 21 22'] },
  { id: 'l-2', char: 'R', x: 224, width: 38, paths: ['M 0 34 L 0 0', 'M 0 0 C 20 0, 26 8, 20 17 C 14 21, 8 21, 0 21', 'M 11 21 L 26 34'] },
  { id: 'l-3', char: 'E', x: 266, width: 34, paths: ['M 24 0 L 0 0', 'M 0 0 L 0 34', 'M 0 34 L 24 34', 'M 0 17 L 18 17'] },
  { id: 'l-4', char: 'S', x: 304, width: 34, paths: ['M 24 6 C 20 0, 7 0, 3 6 C 0 13, 23 18, 23 26 C 23 34, 7 36, 0 28'] },
  { id: 'l-5', char: 'H', x: 342, width: 38, paths: ['M 0 0 L 0 34', 'M 0 17 L 26 17', 'M 26 0 L 26 34'] },
  { id: 'l-6', char: ' ', x: 384, width: 22, paths: [] }, // Space
  { id: 'l-7', char: 'S', x: 410, width: 34, paths: ['M 24 6 C 20 0, 7 0, 3 6 C 0 13, 23 18, 23 26 C 23 34, 7 36, 0 28'] },
  { id: 'l-8', char: 'Y', x: 448, width: 36, paths: ['M 0 0 L 14 17', 'M 28 0 L 14 17', 'M 14 17 L 14 34'] },
  { id: 'l-9', char: 'N', x: 488, width: 38, paths: ['M 0 34 L 0 0', 'M 0 0 L 26 34', 'M 26 34 L 26 0'] },
  { id: 'l-10', char: 'D', x: 530, width: 38, paths: ['M 0 34 L 0 0', 'M 0 0 C 22 0, 28 13, 26 17 C 24 24, 20 34, 0 34'] },
  { id: 'l-11', char: 'I', x: 572, width: 16, paths: ['M 6 0 L 6 34', 'M 0 0 L 12 0', 'M 0 34 L 12 34'] },
  { id: 'l-12', char: 'C', x: 592, width: 36, paths: ['M 26 8 C 23 0, 7 0, 3 10 C 0 20, 5 30, 15 34 C 23 36, 28 29, 28 25'] },
  { id: 'l-13', char: 'A', x: 632, width: 38, paths: ['M 0 34 L 13 0', 'M 13 0 L 26 34', 'M 5 22 L 21 22'] },
  { id: 'l-14', char: 'T', x: 674, width: 36, paths: ['M 0 0 L 30 0', 'M 15 0 L 15 34'] },
  { id: 'l-15', char: 'E', x: 714, width: 34, paths: ['M 24 0 L 0 0', 'M 0 0 L 0 34', 'M 0 34 L 24 34', 'M 0 17 L 18 17'] },
  { id: 'l-16', char: 'S', x: 752, width: 34, paths: ['M 24 6 C 20 0, 7 0, 3 6 C 0 13, 23 18, 23 26 C 23 34, 7 36, 0 28'] }
];

export default function CinematicTailoringHero({ onExploreClick, onScheduleVisitClick }) {
  const heroRef = useRef(null);
  const headRef = useRef(null);
  const spoolRef = useRef(null);
  const needleRef = useRef(null);
  const fabricRef = useRef(null);
  const threadPathRef = useRef(null);
  const stitchPathsRef = useRef([]);

  useEffect(() => {
    // Check reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      if (fabricRef.current) gsap.set(fabricRef.current, { x: -60 });
      stitchPathsRef.current.forEach((path) => {
        if (path) gsap.set(path, { strokeDashoffset: 0, opacity: 1 });
      });
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Thread Spool continuous rotation atop the head
      gsap.to(spoolRef.current, {
        rotation: 360,
        repeat: -1,
        duration: 2.4,
        ease: 'none',
        transformOrigin: 'center center'
      });

      // 2. Machine Head subtle character-like movement (playful breathing & curiosity tilt)
      gsap.to(headRef.current, {
        y: -6,
        rotation: -1.2,
        repeat: -1,
        yoyo: true,
        duration: 1.8,
        ease: 'sine.inOut',
        transformOrigin: '280px 100px'
      });

      // 3. Needle reciprocating up & down
      const needleTween = gsap.to(needleRef.current, {
        y: 18,
        repeat: -1,
        yoyo: true,
        duration: 0.08,
        ease: 'power1.inOut'
      });

      // 4. Initial setup for stitch paths
      stitchPathsRef.current.forEach((pathEl) => {
        if (pathEl) {
          const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 70;
          gsap.set(pathEl, {
            strokeDasharray: '4 2.5',
            strokeDashoffset: len,
            opacity: 0.15
          });
        }
      });

      // 5. Main timeline: Fabric moves horizontally while letters are stitched
      const needleStationX = 350; // Coordinates where the needle hits the fabric

      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 2.5
      });

      // Initial fabric entrance
      tl.set(fabricRef.current, { x: 220 });

      BRAND_LETTERS.forEach((letter) => {
        if (letter.char === ' ') {
          tl.to(fabricRef.current, {
            x: -(letter.x - needleStationX + 12),
            duration: 0.12,
            ease: 'linear'
          });
          return;
        }

        const letterTargetShift = -(letter.x - needleStationX);

        // Move fabric so active letter aligns under needle
        tl.to(fabricRef.current, {
          x: letterTargetShift,
          duration: 0.22,
          ease: 'power1.inOut'
        });

        // Stitch this letter's vector paths
        const letterPaths = stitchPathsRef.current.filter(p => p && p.dataset.letterId === letter.id);
        if (letterPaths.length > 0) {
          letterPaths.forEach((pathEl) => {
            tl.to(pathEl, {
              strokeDashoffset: 0,
              opacity: 1,
              duration: 0.18 / letterPaths.length,
              ease: 'power1.out'
            }, '<');
          });
        }
      });

      // Completed all letters: fabric pauses in center showcase position
      tl.to(fabricRef.current, {
        x: -60,
        duration: 0.8,
        ease: 'power2.inOut'
      });

      // Subtle celebration nod from the 3D puppet head
      tl.to(headRef.current, {
        y: 3,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      }, '-=0.2');

      // Reset for loop
      tl.to({}, { duration: 2 });
      tl.to(stitchPathsRef.current, {
        opacity: 0.15,
        strokeDashoffset: 70,
        duration: 0.5
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      className="corporate-hero-section" 
      id="home"
      ref={heroRef}
      aria-label="Naresh Syndicates Corporate Hero Section"
    >
      <div className="corporate-hero-container">
        {/* ================================================================
            EXACT ORDER REQUESTED:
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

          {/* 4 & 5. Buttons */}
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
            3D PUPPET SEWING MACHINE
            Shows ONLY:
            - Upper machine head (with charming puppet movement)
            - Needle (moving up & down)
            - Thread spool (rotating)
            - Presser foot
            - Fabric (moving horizontally)
            No table, no stand, no complete machine body.
            ================================================================ */}
        <div className="puppet-machine-wrapper">
          <svg 
            className="puppet-machine-svg" 
            viewBox="0 0 880 340" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Soft 3D Puppet Shading Gradients */}
              <linearGradient id="puppetHeadBody" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="35%" stopColor="#F8FAFC" />
                <stop offset="80%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#CBD5E1" />
              </linearGradient>

              <linearGradient id="puppetSpoolWood" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="40%" stopColor="#EF4444" />
                <stop offset="85%" stopColor="#B91C1C" />
                <stop offset="100%" stopColor="#991B1B" />
              </linearGradient>

              <linearGradient id="puppetChromeSteel" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F1F5F9" />
                <stop offset="45%" stopColor="#FFFFFF" />
                <stop offset="75%" stopColor="#CBD5E1" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>

              <filter id="puppetSoftShadow" x="-10%" y="-10%" width="125%" height="130%">
                <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0F172A" floodOpacity="0.08" />
              </filter>
            </defs>

            {/* LAYER 1: FABRIC RIBBON (Moves Horizontally) */}
            <g id="puppetFabricGroup" ref={fabricRef} className="puppet-fabric-shadow">
              {/* Luxury Crisp Woven Fabric Strip */}
              <rect 
                x="80" 
                y="226" 
                width="840" 
                height="62" 
                rx="6" 
                fill="#FFFFFF" 
                stroke="#E2E8F0" 
                strokeWidth="1.2" 
              />
              {/* Top and Bottom Subtle Tailoring Stitch Hem Lines */}
              <line x1="90" y1="232" x2="910" y2="232" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.6" />
              <line x1="90" y1="282" x2="910" y2="282" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.6" />

              {/* STITCHED LETTERS: NARESH SYNDICATES */}
              <g id="brandStitches">
                {BRAND_LETTERS.map((letter) => {
                  if (letter.char === ' ') return null;
                  return (
                    <g key={letter.id} transform={`translate(${letter.x}, 242)`}>
                      {letter.paths.map((d, pIdx) => (
                        <path
                          key={`${letter.id}-${pIdx}`}
                          ref={(el) => {
                            if (el && !stitchPathsRef.current.includes(el)) {
                              stitchPathsRef.current.push(el);
                            }
                          }}
                          data-letter-id={letter.id}
                          d={d}
                          className="puppet-stitch-path"
                        />
                      ))}
                    </g>
                  );
                })}
              </g>
            </g>

            {/* LAYER 2: 3D PUPPET UPPER MACHINE HEAD (Floating Character) */}
            <g id="puppetHeadGroup" ref={headRef} className="puppet-head-shadow">
              {/* Main Machine Head Casting (Upper Head Only) */}
              <path 
                d="M 280 90 C 280 65, 300 50, 330 50 L 560 50 C 585 50, 600 68, 600 95 L 600 170 C 600 185, 585 192, 570 192 L 340 192 C 320 192, 305 180, 295 160 L 280 120 Z" 
                fill="url(#puppetHeadBody)" 
                stroke="#CBD5E1" 
                strokeWidth="1.5" 
              />

              {/* Puppet Head Snout Bevel & Nose Highlight */}
              <path d="M 330 52 L 310 120 C 305 138, 315 155, 330 160" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2" />
              
              {/* Subtle Red Accent Stripe along the Head */}
              <rect x="340" y="80" width="220" height="4" rx="2" fill="#DC2626" opacity="0.85" />

              {/* Charming Brand Badge: NARESH */}
              <rect x="410" y="98" width="95" height="22" rx="4" fill="#0F172A" />
              <text x="424" y="113" fill="#FFFFFF" fontSize="9" fontWeight="800" letterSpacing="0.1em" fontFamily="'Outfit', sans-serif">
                NARESH
              </text>

              {/* Charming Friendly Chrome Control Dial */}
              <circle cx="545" cy="130" r="14" fill="url(#puppetChromeSteel)" stroke="#94A3B8" strokeWidth="1" />
              <circle cx="545" cy="130" r="8" fill="#FFFFFF" />
              <circle cx="545" cy="130" r="3" fill="#DC2626" />

              {/* THREAD SPOOL (Rotating on top pin) */}
              <g id="puppetSpool" ref={spoolRef} transform="translate(520, 26)">
                {/* Spool Pin */}
                <line x1="0" y1="-12" x2="0" y2="24" stroke="#94A3B8" strokeWidth="2" />
                {/* Spool Top Rim */}
                <ellipse cx="0" cy="-6" rx="14" ry="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />
                {/* Thread Body wound with vibrant red thread */}
                <rect x="-12" y="-5" width="24" height="22" rx="3" fill="url(#puppetSpoolWood)" />
                {/* Thread texture rings */}
                <line x1="-12" y1="2" x2="12" y2="2" stroke="#FCA5A5" strokeWidth="0.8" />
                <line x1="-12" y1="8" x2="12" y2="8" stroke="#FCA5A5" strokeWidth="0.8" />
                {/* Spool Bottom Rim */}
                <ellipse cx="0" cy="17" rx="14" ry="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />
              </g>

              {/* Dynamic Red Thread Path */}
              <path 
                ref={threadPathRef}
                d="M 508 30 C 440 25, 360 60, 350 140 C 345 165, 350 190, 350 220" 
                stroke="#DC2626" 
                strokeWidth="1.6" 
                strokeLinecap="round" 
                fill="none" 
              />

              {/* PRESSER FOOT (Articulated split-toe foot resting over fabric) */}
              <g id="puppetPresserFoot" transform="translate(346, 175)">
                <rect x="-2" y="0" width="4" height="58" fill="url(#puppetChromeSteel)" stroke="#94A3B8" strokeWidth="0.6" />
                {/* Foot Plate */}
                <path d="M -10 54 L 14 54 L 18 57 L -12 57 Z" fill="url(#puppetChromeSteel)" stroke="#64748B" strokeWidth="0.8" />
                <rect x="1" y="52" width="3" height="4" fill="#0F172A" />
              </g>

              {/* NEEDLE (Moving Up and Down into fabric) */}
              <g id="puppetNeedle" ref={needleRef} transform="translate(350, 168)">
                <rect x="-1.5" y="0" width="3" height="52" fill="url(#puppetChromeSteel)" stroke="#64748B" strokeWidth="0.5" />
                {/* Needle Clamp */}
                <rect x="-4" y="42" width="8" height="6" rx="1" fill="#334155" />
                {/* Tapered Blade & Point */}
                <path d="M -1 48 L 1 48 L 0 66 Z" fill="url(#puppetChromeSteel)" />
                <ellipse cx="0" cy="60" rx="0.6" ry="1.2" fill="#0F172A" />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
