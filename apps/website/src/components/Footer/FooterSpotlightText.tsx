import React, { useCallback, useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

const BRAND_TEXT = 'PIRATESESPORTS';
const VIEWBOX_W = 1600;
const VIEWBOX_H = 200;
const SPOTLIGHT_RADIUS = 235;

const CURSOR_SPRING = {
  stiffness: 230,
  damping: 30,
  mass: 0.4,
};

const OPACITY_SPRING = {
  stiffness: 170,
  damping: 26,
  mass: 0.5,
};

/**
 * Full-width hollow geometric outline SVG wordmark matching the tight overlapping
 * stroke aesthetic, paired with a deep midnight indigo-violet cursor spotlight
 * (zero React re-renders during pointer movement).
 */
export const FooterSpotlightText: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(-999);
  const rawY = useMotionValue(VIEWBOX_H / 2);
  const rawOpacity = useMotionValue(0);

  const smoothX = useSpring(rawX, CURSOR_SPRING);
  const smoothY = useSpring(rawY, CURSOR_SPRING);
  const smoothOpacity = useSpring(rawOpacity, OPACITY_SPRING);

  const toSvgCoords = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEWBOX_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEWBOX_H,
    };
  };

  const handlePointerEnter = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse') return;
      const pt = toSvgCoords(event);
      if (!pt) return;

      if (smoothOpacity.get() < 0.05) {
        rawX.jump(pt.x);
        rawY.jump(pt.y);
        smoothX.jump(pt.x);
        smoothY.jump(pt.y);
      } else {
        rawX.set(pt.x);
        rawY.set(pt.y);
      }
      rawOpacity.set(1);
    },
    [prefersReducedMotion, rawOpacity, rawX, rawY, smoothOpacity, smoothX, smoothY]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse') return;
      const pt = toSvgCoords(event);
      if (!pt) return;

      rawX.set(pt.x);
      rawY.set(pt.y);
      rawOpacity.set(1);
    },
    [prefersReducedMotion, rawOpacity, rawX, rawY]
  );

  const handlePointerLeave = useCallback(() => {
    rawOpacity.set(0);
  }, [rawOpacity]);

  return (
    <div className="footer-spotlight-section" aria-hidden="true">
      <div className="footer-spotlight-stage">
        <div className="footer-spotlight-text-box">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
            preserveAspectRatio="xMidYMid meet"
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="footer-spotlight-svg"
          >
            <defs>
              {/* Deep dark royal-indigo spotlight (replaces pale whitish glow) */}
              <motion.radialGradient
                id="pirates-footer-fill-spot"
                gradientUnits="userSpaceOnUse"
                cx={smoothX}
                cy={smoothY}
                r={SPOTLIGHT_RADIUS}
              >
                <stop offset="0%" stopColor="#6366E5" stopOpacity="0.96" />
                <stop offset="34%" stopColor="#3D3FA3" stopOpacity="0.86" />
                <stop offset="68%" stopColor="#1D235A" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#090D1F" stopOpacity="0" />
              </motion.radialGradient>

              <motion.radialGradient
                id="pirates-footer-stroke-spot"
                gradientUnits="userSpaceOnUse"
                cx={smoothX}
                cy={smoothY}
                r={SPOTLIGHT_RADIUS + 60}
              >
                <stop offset="0%" stopColor="#818CF8" stopOpacity="0.95" />
                <stop offset="48%" stopColor="#4F46E5" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#334155" stopOpacity="0" />
              </motion.radialGradient>
            </defs>

            {/* Base hollow geometric outline with visible overlapping letter strokes */}
            <text
              x="50%"
              y="162"
              textAnchor="middle"
              fontSize="200"
              letterSpacing="-12"
              fill="transparent"
              stroke="rgba(130, 145, 182, 0.24)"
              strokeWidth="1.25"
            >
              {BRAND_TEXT}
            </text>

            {/* Deep indigo spotlight fill + luminous edge stroke on hover */}
            {!prefersReducedMotion && (
              <motion.text
                x="50%"
                y="162"
                textAnchor="middle"
                fontSize="200"
                letterSpacing="-12"
                style={{ opacity: smoothOpacity }}
                fill="url(#pirates-footer-fill-spot)"
                stroke="url(#pirates-footer-stroke-spot)"
                strokeWidth="1.4"
              >
                {BRAND_TEXT}
              </motion.text>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
