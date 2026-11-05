import React from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function Reveal({ 
  children, 
  direction = 'up', 
  delay = 0, 
  duration = 700,
  className = '',
  style = {} 
}) {
  const [ref, isVisible] = useScrollReveal();

  let transformInitial = 'translateY(32px)';
  if (direction === 'left') transformInitial = 'translateX(-32px)';
  if (direction === 'right') transformInitial = 'translateX(32px)';
  if (direction === 'scale') transformInitial = 'scale(0.94)';
  if (direction === 'none') transformInitial = 'none';

  return (
    <div
      ref={ref}
      className={`scroll-reveal-box ${className}`}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'none' : transformInitial,
        transition: `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'opacity, transform',
        ...style
      }}
    >
      {children}
    </div>
  );
}
