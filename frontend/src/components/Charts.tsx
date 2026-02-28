"use client";

import { cn, formatNumber } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

// ─── Animated Number ─────────────────────────────────────────────────────────

interface AnimatedNumberProps {
  value: number;
  duration?: number;
  formatFn?: (n: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 1000,
  formatFn = formatNumber,
  className,
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const startValue = displayValue;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (value - startValue) * eased;
      
      setDisplayValue(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return <span className={className}>{formatFn(Math.round(displayValue))}</span>;
}

// ─── Bar Chart ───────────────────────────────────────────────────────────────

interface BarChartProps {
  data: ChartDataPoint[];
  height?: number;
  showValues?: boolean;
  animate?: boolean;
  className?: string;
}

const BAR_COLORS = [
  "bg-brand-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
  "bg-pink-500",
  "bg-indigo-500",
];

export function BarChart({
  data,
  height = 200,
  showValues = true,
  animate = true,
  className,
}: BarChartProps) {
  const [mounted, setMounted] = useState(false);
  const maxValue = useMemo(() => Math.max(...data.map((d) => d.value), 1), [data]);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex items-end justify-between gap-2"
        style={{ height }}
      >
        {data.map((item, idx) => {
          const heightPercent = (item.value / maxValue) * 100;
          const color = item.color ?? BAR_COLORS[idx % BAR_COLORS.length];

          return (
            <div key={idx} className="flex-1 flex flex-col items-center">
              <div className="w-full flex justify-center mb-1">
                {showValues && mounted && (
                  <span className="text-xs font-medium text-gray-600 hidden sm:block">
                    {formatNumber(item.value)}
                  </span>
                )}
              </div>
              <div
                className={cn(
                  "w-full rounded-t-lg transition-all duration-1000 ease-out",
                  color,
                  animate && !mounted && "!h-0"
                )}
                style={{
                  height: mounted ? `${heightPercent}%` : "0%",
                  minHeight: item.value > 0 ? 4 : 0,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-2 border-t border-gray-100 pt-2">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 text-center">
            <span className="text-xs text-gray-500 truncate block">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Line Chart (Simple) ─────────────────────────────────────────────────────

interface LineChartProps {
  data: ChartDataPoint[];
  height?: number;
  color?: string;
  showDots?: boolean;
  showArea?: boolean;
  showGrid?: boolean;
  showYAxis?: boolean;
  className?: string;
}

export function LineChart({
  data,
  height = 200,
  color = "#6366f1",
  showDots = true,
  showArea = true,
  showGrid = true,
  showYAxis = true,
  className,
}: LineChartProps) {
  const [mounted, setMounted] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  const { points, areaPath, maxValue, yAxisValues } = useMemo(() => {
    const max = Math.max(...data.map((d) => d.value), 1);
    const paddingLeft = showYAxis ? 12 : 0;
    const width = 100 - paddingLeft;
    const h = height - 40;
    
    const pts = data.map((item, idx) => ({
      x: paddingLeft + (idx / (data.length - 1 || 1)) * width,
      y: h - (item.value / max) * h + 5,
      ...item,
    }));
    
    const pathData = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
    const area = `${pathData} L ${paddingLeft + width} ${h + 5} L ${paddingLeft} ${h + 5} Z`;
    
    // Y-axis values (5 steps)
    const yVals = [0, max * 0.25, max * 0.5, max * 0.75, max].reverse();
    
    return { points: pts, areaPath: area, linePath: pathData, maxValue: max, yAxisValues: yVals };
  }, [data, height, showYAxis]);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={cn("w-full relative", className)}>
      <svg
        viewBox={`0 0 100 ${height}`}
        className="w-full overflow-visible"
        preserveAspectRatio="none"
      >
        {/* Grid lines */}
        {showGrid && (
          <g className="text-gray-100">
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
              <line
                key={i}
                x1={showYAxis ? 12 : 0}
                y1={5 + (height - 45) * ratio}
                x2="100"
                y2={5 + (height - 45) * ratio}
                stroke="currentColor"
                strokeWidth="0.3"
                strokeDasharray="2,2"
              />
            ))}
          </g>
        )}
        
        {/* Area fill */}
        {showArea && (
          <path
            d={areaPath}
            fill={`url(#gradient-${color.replace('#', '')})`}
            className={cn(
              "transition-opacity duration-1000",
              mounted ? "opacity-100" : "opacity-0"
            )}
          />
        )}
        
        {/* Gradient definition */}
        <defs>
          <linearGradient id={`gradient-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        
        {/* Line */}
        <polyline
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke={color}
          strokeWidth="0.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "transition-all duration-1000",
            mounted ? "opacity-100" : "opacity-0"
          )}
        />
        
        {/* Dots */}
        {showDots &&
          points.map((p, idx) => (
            <g key={idx}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIndex === idx ? "1.5" : "1"}
                fill={color}
                className={cn(
                  "transition-all duration-300 cursor-pointer",
                  mounted ? "opacity-100" : "opacity-0"
                )}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              />
              {/* Hover tooltip */}
              {hoveredIndex === idx && (
                <g>
                  <rect
                    x={p.x - 8}
                    y={p.y - 12}
                    width="16"
                    height="8"
                    rx="1"
                    fill="#1f2937"
                  />
                  <text
                    x={p.x}
                    y={p.y - 6}
                    textAnchor="middle"
                    fill="white"
                    fontSize="3"
                    fontWeight="500"
                  >
                    {formatNumber(p.value)}
                  </text>
                </g>
              )}
            </g>
          ))}
      </svg>
      
      {/* Labels */}
      <div className="flex justify-between mt-2 border-t border-gray-100 pt-2">
        {data.map((item, idx) => (
          <div key={idx} className="text-center" style={{ flex: 1 }}>
            <span className="text-xs text-gray-500">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Donut / Pie Chart ───────────────────────────────────────────────────────

interface DonutChartProps {
  data: ChartDataPoint[];
  size?: number;
  thickness?: number;
  showLegend?: boolean;
  centerLabel?: string;
  centerValue?: string;
  className?: string;
}

const DONUT_COLORS = [
  "#6366f1", // brand
  "#22c55e", // green
  "#eab308", // yellow
  "#ef4444", // red
  "#8b5cf6", // purple
  "#06b6d4", // cyan
  "#f97316", // orange
];

export function DonutChart({
  data,
  size = 160,
  thickness = 24,
  showLegend = true,
  centerLabel,
  centerValue,
  className,
}: DonutChartProps) {
  const [mounted, setMounted] = useState(false);
  
  const { segments, total } = useMemo(() => {
    const t = data.reduce((sum, d) => sum + d.value, 0);
    const radius = (size - thickness) / 2;
    const circumference = 2 * Math.PI * radius;
    
    let currentOffset = 0;
    const segs = data.map((item, idx) => {
      const percentage = t > 0 ? item.value / t : 0;
      const dashLength = circumference * percentage;
      const offset = currentOffset;
      currentOffset += dashLength;
      
      return {
        ...item,
        color: item.color ?? DONUT_COLORS[idx % DONUT_COLORS.length],
        percentage,
        dashArray: `${dashLength} ${circumference - dashLength}`,
        dashOffset: -offset,
        radius,
      };
    });
    
    return { segments: segs, total: t };
  }, [data, size, thickness]);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const center = size / 2;

  return (
    <div className={cn("flex items-center gap-6", className)}>
      {/* Chart */}
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={center}
            cy={center}
            r={segments[0]?.radius ?? (size - thickness) / 2}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={thickness}
          />
          
          {/* Data segments */}
          {segments.map((seg, idx) => (
            <circle
              key={idx}
              cx={center}
              cy={center}
              r={seg.radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              strokeLinecap="round"
              className={cn(
                "transition-all duration-1000 ease-out",
                mounted ? "opacity-100" : "opacity-0"
              )}
              style={{
                transitionDelay: `${idx * 150}ms`,
              }}
            />
          ))}
        </svg>
        
        {/* Center content */}
        {(centerLabel || centerValue) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {centerValue && (
              <span className="text-2xl font-bold text-gray-900">
                {centerValue}
              </span>
            )}
            {centerLabel && (
              <span className="text-xs text-gray-500">{centerLabel}</span>
            )}
          </div>
        )}
      </div>
      
      {/* Legend */}
      {showLegend && (
        <div className="space-y-2">
          {segments.map((seg, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-sm text-gray-600">{seg.label}</span>
              <span className="text-sm font-medium text-gray-900 ml-auto">
                {formatNumber(seg.value)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Progress Bar ────────────────────────────────────────────────────────────

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  color = "bg-brand-500",
  showLabel = true,
  size = "md",
  className,
}: ProgressBarProps) {
  const [mounted, setMounted] = useState(false);
  const percentage = Math.min((value / max) * 100, 100);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

  return (
    <div className={cn("w-full", className)}>
      <div className={cn("w-full bg-gray-100 rounded-full overflow-hidden", heights[size])}>
        <div
          className={cn(
            "h-full rounded-full transition-all duration-1000 ease-out",
            color
          )}
          style={{ width: mounted ? `${percentage}%` : "0%" }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500">{formatNumber(value)}</span>
          <span className="text-xs text-gray-400">{percentage.toFixed(0)}%</span>
        </div>
      )}
    </div>
  );
}

// ─── Mini Sparkline ──────────────────────────────────────────────────────────

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
}

export function Sparkline({
  data,
  width = 80,
  height = 24,
  color = "#6366f1",
  className,
}: SparklineProps) {
  const points = useMemo(() => {
    if (data.length === 0) return "";
    const max = Math.max(...data, 1);
    const min = Math.min(...data, 0);
    const range = max - min || 1;
    
    return data
      .map((val, idx) => {
        const x = (idx / (data.length - 1 || 1)) * width;
        const y = height - ((val - min) / range) * height;
        return `${x},${y}`;
      })
      .join(" ");
  }, [data, width, height]);

  return (
    <svg
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Stat with Trend ─────────────────────────────────────────────────────────

interface StatWithTrendProps {
  label: string;
  value: number;
  previousValue?: number;
  formatFn?: (n: number) => string;
  sparklineData?: number[];
  className?: string;
}

export function StatWithTrend({
  label,
  value,
  previousValue,
  formatFn = formatNumber,
  sparklineData,
  className,
}: StatWithTrendProps) {
  const trend = previousValue ? ((value - previousValue) / previousValue) * 100 : 0;
  const isPositive = trend >= 0;

  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-sm text-gray-500">{label}</p>
      <div className="flex items-end gap-3">
        <AnimatedNumber
          value={value}
          formatFn={formatFn}
          className="text-2xl font-bold text-gray-900"
        />
        {sparklineData && sparklineData.length > 0 && (
          <Sparkline
            data={sparklineData}
            color={isPositive ? "#22c55e" : "#ef4444"}
          />
        )}
      </div>
      {previousValue !== undefined && (
        <p
          className={cn(
            "text-xs font-medium",
            isPositive ? "text-green-600" : "text-red-600"
          )}
        >
          {isPositive ? "↑" : "↓"} {Math.abs(trend).toFixed(1)}% from last period
        </p>
      )}
    </div>
  );
}
