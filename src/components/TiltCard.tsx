import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

type TiltCardProps = {
  children: ReactNode;
  maxTilt?: number;
  paused?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function TiltCard({
  children,
  maxTilt = 4,
  paused = false,
  className = '',
  style,
}: TiltCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const noHoverMq = window.matchMedia('(hover: none)');
    const sync = () => {
      setIsCoarsePointer(coarseMq.matches || noHoverMq.matches);
    };
    sync();
    coarseMq.addEventListener('change', sync);
    noHoverMq.addEventListener('change', sync);
    return () => {
      coarseMq.removeEventListener('change', sync);
      noHoverMq.removeEventListener('change', sync);
    };
  }, []);

  const enabled = !prefersReducedMotion && !isCoarsePointer && !paused;

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  const smoothX = useSpring(normX, { stiffness: 260, damping: 24, mass: 0.6 });
  const smoothY = useSpring(normY, { stiffness: 260, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [-1, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [-1, 1], [-maxTilt, maxTilt]);

  const sheenX = useTransform(smoothX, [-1, 1], [28, -28]);
  const sheenY = useTransform(smoothY, [-1, 1], [22, -22]);
  const shadowX = useTransform(smoothX, [-1, 1], [10, -10]);
  const shadowY = useTransform(smoothY, [-1, 1], [8, -8]);

  const resetPointer = () => {
    setIsHovering(false);
    normX.set(0);
    normY.set(0);
  };

  useEffect(() => {
    if (!enabled) {
      resetPointer();
    }
  }, [enabled]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const px = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const py = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    normX.set(Math.max(-1, Math.min(1, px)));
    normY.set(Math.max(-1, Math.min(1, py)));
  };

  const activeTilt = enabled && isHovering;

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => {
        if (enabled) setIsHovering(true);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetPointer}
      className="relative"
      style={activeTilt ? { perspective: '1100px' } : undefined}
    >
      {/* Separate transform-driven shadow layer */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-3 -bottom-3 rounded-[18px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 0.18) 55%, transparent 78%)',
          opacity: activeTilt ? 1 : 0,
          x: activeTilt ? shadowX : 0,
          y: activeTilt ? shadowY : 0,
        }}
      />

      <motion.div
        className={`relative overflow-hidden ${className}`}
        style={{
          ...style,
          ...(activeTilt
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : {}),
        }}
      >
        {/* Static paper grain strictly behind text */}
        <div aria-hidden="true" className="paper-card-grain" />

        {/* Opposite-moving paper sheen strictly behind text */}
        {enabled && (
          <motion.div
            aria-hidden="true"
            className="paper-sheen pointer-events-none absolute -inset-10 z-0 transition-opacity duration-200"
            style={{
              opacity: isHovering ? 0.45 : 0,
              x: sheenX,
              y: sheenY,
            }}
          />
        )}

        <div className="relative z-10">{children}</div>
      </motion.div>
    </div>
  );
}
