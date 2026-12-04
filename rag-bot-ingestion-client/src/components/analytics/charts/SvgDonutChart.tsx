import React, { useState } from 'react';

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
  secondaryText?: string;
}

interface SvgDonutChartProps {
  data: DonutSegment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string | number;
  emptyMessage?: string;
  showCenterText?: boolean;
  hoverTooltip?: boolean;
}

export const SvgDonutChart: React.FC<SvgDonutChartProps> = ({
  data,
  size = 200,
  thickness = 32,
  centerLabel = 'Total',
  centerValue,
  emptyMessage = 'No data recorded',
  showCenterText = true,
  hoverTooltip,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isRingHovered, setIsRingHovered] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const enableHoverTooltip = hoverTooltip ?? !showCenterText;

  const total = data.reduce((acc, seg) => acc + (seg.value > 0 ? seg.value : 0), 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  const displayTotal = centerValue !== undefined ? centerValue : total;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
        flexWrap: 'wrap',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* Donut Graphic Container with strictly defined dimensions to prevent overflow */}
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          minWidth: size,
          minHeight: size,
          flexShrink: 0,
        }}
        onMouseEnter={() => setIsRingHovered(true)}
        onMouseLeave={() => {
          setIsRingHovered(false);
          setTooltipPos(null);
        }}
        onMouseMove={(e) => {
          if (!enableHoverTooltip) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setTooltipPos({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          });
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: 'rotate(-90deg)', display: 'block' }}
        >
          {/* Base track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border, #e2e8f0)"
            strokeWidth={thickness}
            opacity={total === 0 ? 0.35 : 0.2}
          />
          {total > 0 &&
            data.map((seg, idx) => {
              if (seg.value <= 0) return null;
              const fraction = seg.value / total;
              const strokeDasharray = `${fraction * circumference} ${circumference}`;
              const strokeDashoffset = -cumulativeOffset;
              cumulativeOffset += fraction * circumference;
              const isHovered = hoveredIdx === idx;

              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? thickness + 4 : thickness}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="butt"
                  style={{
                    transition: 'all 0.25s ease',
                    cursor: 'pointer',
                    opacity: hoveredIdx !== null && !isHovered ? 0.6 : 1,
                  }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              );
            })}
        </svg>

        {/* Center label (absolutely positioned over circle, prevents any layout overflow) */}
        {showCenterText && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: size,
            height: size,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            textAlign: 'center',
            padding: 8,
            boxSizing: 'border-box',
          }}
        >
          {total === 0 ? (
            <>
              <span
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#64748b',
                  lineHeight: 1.2,
                }}
              >
                {centerLabel}
              </span>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: 'var(--text, #1e293b)',
                  margin: '2px 0',
                }}
              >
                {typeof displayTotal === 'number' ? displayTotal.toLocaleString() : displayTotal}
              </span>
              <span style={{ fontSize: 10, color: '#94a3b8', lineHeight: 1.2 }}>
                {emptyMessage}
              </span>
            </>
          ) : hoveredIdx !== null ? (
            <>
              <span
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#64748b',
                  lineHeight: 1.2,
                }}
              >
                {data[hoveredIdx].label}
              </span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: 'var(--text, #1e293b)',
                  margin: '2px 0',
                }}
              >
                {data[hoveredIdx].value.toLocaleString()}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: data[hoveredIdx].color }}>
                {Math.round((data[hoveredIdx].value / total) * 100)}%
              </span>
            </>
          ) : (
            <>
              <span
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: '#64748b',
                  lineHeight: 1.2,
                }}
              >
                {centerLabel}
              </span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: 'var(--text, #1e293b)',
                  margin: '2px 0',
                }}
              >
                {typeof displayTotal === 'number' ? displayTotal.toLocaleString() : displayTotal}
              </span>
            </>
          )}
        </div>
        )}

        {/* Hover Tooltip */}
        {enableHoverTooltip && ((total > 0 && hoveredIdx !== null) || (total === 0 && isRingHovered)) && (
          <div
            style={{
              position: 'absolute',
              left: tooltipPos ? tooltipPos.x : size / 2,
              top: tooltipPos ? Math.max(0, tooltipPos.y - 12) : size / 2,
              transform: 'translate(-50%, -100%)',
              backgroundColor: '#0f172a',
              color: '#f8fafc',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '8px 12px',
              borderRadius: 8,
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.22)',
              fontSize: 12,
              pointerEvents: 'none',
              zIndex: 20,
              whiteSpace: 'nowrap',
            }}
          >
            {total === 0 ? (
              <div style={{ color: '#cbd5e1', fontWeight: 500 }}>
                {emptyMessage}
              </div>
            ) : (
              hoveredIdx !== null && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: data[hoveredIdx].color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                      {data[hoveredIdx].label}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#ffffff' }}>
                      {data[hoveredIdx].value.toLocaleString()}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: data[hoveredIdx].color }}>
                      {Math.round((data[hoveredIdx].value / total) * 100)}%
                    </span>
                  </div>
                  {displayTotal !== undefined && (
                    <div style={{ fontSize: 10, color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 3, marginTop: 1 }}>
                      {centerLabel}: {typeof displayTotal === 'number' ? displayTotal.toLocaleString() : displayTotal}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      {data.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 160 }}>
          {data.map((seg, idx) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={seg.label}
                onMouseEnter={() => total > 0 && setHoveredIdx(idx)}
                onMouseLeave={() => total > 0 && setHoveredIdx(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  cursor: total > 0 ? 'pointer' : 'default',
                  padding: '4px 8px',
                  borderRadius: 6,
                  backgroundColor: isHovered ? 'var(--hover-bg, #f1f5f9)' : 'transparent',
                  transition: 'background 0.2s',
                  opacity: total === 0 ? 0.75 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: seg.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text, #334155)' }}>
                    {seg.label}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text, #0f172a)' }}>
                    {seg.value.toLocaleString()}
                  </span>
                  <span style={{ fontSize: 12, color: '#64748b', minWidth: 32, textAlign: 'right' }}>
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

