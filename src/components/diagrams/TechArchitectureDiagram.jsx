import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useSiteData } from '../../context/SiteDataContext';

/**
 * Interactive layered engineering diagram illustrating UK TekHood's architecture flow.
 */
export default function TechArchitectureDiagram() {
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const prefersReduced = useReducedMotion();
  const { websiteContent } = useSiteData();
  const TECH_ECOSYSTEM = websiteContent.techEcosystem;

  const nodes = [
    { id: 'client', label: 'Client & Edge Layer', sub: 'React · Next.js · WebGL', x: 70, y: 55, color: '#E61626' },
    { id: 'gateway', label: 'API & Identity Mesh', sub: 'OAuth 2.1 · Rate Limiter', x: 320, y: 55, color: '#FF6B00' },
    { id: 'data', label: 'Tenant Data & Events', sub: 'PostgreSQL RLS · Kafka', x: 570, y: 55, color: '#FFD400' },
    { id: 'cloud', label: 'Cloud & SRE Control', sub: 'Kubernetes · OpenTelemetry', x: 320, y: 185, color: '#1E2B3E' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
      {/* Left Interactive Layer Selector */}
      <div className="lg:col-span-5 space-y-3">
        {TECH_ECOSYSTEM.map((item, idx) => {
          const isActive = activeLayerIdx === idx;
          return (
            <button
              key={item.layer}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveLayerIdx(idx)}
              className={`w-full min-h-[56px] text-left rounded-xl border p-4 transition-all active:scale-[0.99] cursor-pointer ${
                isActive
                  ? 'border-[#E61626] bg-white shadow-sm'
                  : 'border-[#E7DEC9] bg-[#FAF5EC]/70 hover:bg-white hover:border-[#0C131F]/30'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-base font-bold text-[#0C131F]">
                  {item.layer}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                    isActive
                      ? 'bg-[#E61626] text-white'
                      : 'bg-[#E7DEC9] text-[#4C5766]'
                  }`}
                >
                  L0{idx + 1}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4C5766]">{item.purpose}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2 py-0.5 text-[11px] font-medium text-[#0C131F]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Animated SVG Architecture Topology (with readable mobile node grid on < sm screens) */}
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-[#E7DEC9] bg-[#0C131F] p-5 sm:p-8 text-white shadow-lg overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 mb-5 sm:mb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD400]">
                System Topology Blueprint
              </p>
              <h3 className="font-display text-lg font-bold text-white mt-0.5">
                {TECH_ECOSYSTEM[activeLayerIdx].layer}
              </h3>
            </div>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              Active Layer L0{activeLayerIdx + 1}
            </span>
          </div>

          {/* Mobile-Readable Interactive Node Grid (< 640px) */}
          <div className="grid grid-cols-1 sm:hidden gap-2.5">
            {nodes.map((node, i) => {
              const selected = activeLayerIdx === i;
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveLayerIdx(i)}
                  className={`min-h-[56px] w-full text-left rounded-xl border p-3.5 transition-all active:scale-[0.99] cursor-pointer ${
                    selected
                      ? 'bg-[#192538] border-[#FFD400]'
                      : 'bg-[#121B2B] border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: node.color }}
                    />
                    <span className="font-display text-sm font-bold text-white">{node.label}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">{node.sub}</p>
                </button>
              );
            })}
          </div>

          {/* Tablet/Desktop SVG Diagram (>= 640px) */}
          <svg
            viewBox="0 0 740 270"
            className="hidden sm:block w-full h-auto"
            role="img"
            aria-label="UK TekHood layered software architecture diagram"
          >
            <defs>
              <pattern id="diag-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="740" height="270" rx="12" fill="url(#diag-grid)" />

            {/* Connection Paths */}
            <path
              d="M 190 90 L 320 90"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <path
              d="M 440 90 L 570 90"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            <path
              d="M 130 125 L 130 220 L 320 220"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.75"
            />
            <path
              d="M 380 125 L 380 185"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="2"
            />
            <path
              d="M 630 125 L 630 220 L 440 220"
              fill="none"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.75"
            />

            {/* Animated Pulse Packets */}
            {!prefersReduced && (
              <>
                <motion.circle
                  r="4.5"
                  fill="#FF6B00"
                  animate={{ cx: [190, 320], cy: [90, 90] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                />
                <motion.circle
                  r="4.5"
                  fill="#FFD400"
                  animate={{ cx: [440, 570], cy: [90, 90] }}
                  transition={{ duration: 1.8, delay: 0.6, repeat: Infinity, ease: 'linear' }}
                />
                <motion.circle
                  r="4"
                  fill="#E61626"
                  animate={{ cx: [380, 380], cy: [125, 185] }}
                  transition={{ duration: 1.5, delay: 0.3, repeat: Infinity, ease: 'linear' }}
                />
              </>
            )}

            {/* Interactive Nodes */}
            {nodes.map((node, i) => {
              const selected = activeLayerIdx === i;
              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.label}`}
                  aria-pressed={selected}
                  onClick={() => setActiveLayerIdx(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveLayerIdx(i);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <rect
                    x={node.x - 50}
                    y={node.y}
                    width="180"
                    height="70"
                    rx="10"
                    fill={selected ? '#192538' : '#121B2B'}
                    stroke={selected ? node.color : 'rgba(255,255,255,0.16)'}
                    strokeWidth={selected ? '2' : '1'}
                  />
                  <circle cx={node.x - 32} cy={node.y + 24} r="5" fill={node.color} />
                  <text
                    x={node.x - 20}
                    y={node.y + 28}
                    fill="#FFFFFF"
                    fontSize="12.5"
                    fontWeight="700"
                    fontFamily="Manrope, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x - 32}
                    y={node.y + 50}
                    fill="#CBD5E1"
                    fontSize="10.5"
                    fontFamily="Inter, sans-serif"
                  >
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="mt-4 text-xs text-slate-300 leading-relaxed">
            Select any layer or node to inspect how UK TekHood separates client surfaces, authentication boundaries, tenant-isolated persistence, and telemetry.
          </p>
        </div>
      </div>
    </div>
  );
}
