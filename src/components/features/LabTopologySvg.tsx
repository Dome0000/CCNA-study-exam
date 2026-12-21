import type { LabDeviceNode, LabTopologyLink } from '../../types';

export interface LabTopologySvgProps {
  devices: readonly LabDeviceNode[];
  links: readonly LabTopologyLink[];
  activeDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  dirtyDeviceIds?: ReadonlySet<string>;
}

const ROLE_LABELS: Record<LabDeviceNode['role'], string> = {
  router: 'RTR',
  switch: 'SW',
  pc: 'PC',
  server: 'SRV',
};

function renderDeviceGlyph(role: LabDeviceNode['role'], isActive: boolean) {
  const stroke = isActive ? '#22d3ee' : '#94a3b8';
  const fill = isActive ? 'rgba(6, 182, 212, 0.2)' : 'rgba(15, 23, 42, 0.85)';

  if (role === 'router') {
    return (
      <g>
        <circle r={24} fill={fill} stroke={stroke} strokeWidth={isActive ? 2.5 : 1.75} />
        <line x1={-11} y1={-11} x2={11} y2={11} stroke={stroke} strokeWidth={1.6} />
        <line x1={11} y1={-11} x2={-11} y2={11} stroke={stroke} strokeWidth={1.6} />
        <circle r={4} fill={isActive ? '#22d3ee' : '#64748b'} />
      </g>
    );
  }

  if (role === 'switch') {
    return (
      <g>
        <rect
          x={-26}
          y={-18}
          width={52}
          height={36}
          rx={6}
          fill={fill}
          stroke={stroke}
          strokeWidth={isActive ? 2.5 : 1.75}
        />
        <line x1={-14} y1={-6} x2={14} y2={-6} stroke={stroke} strokeWidth={1.6} />
        <polyline points="9,-10 14,-6 9,-2" fill="none" stroke={stroke} strokeWidth={1.6} />
        <line x1={14} y1={6} x2={-14} y2={6} stroke={stroke} strokeWidth={1.6} />
        <polyline points="-9,2 -14,6 -9,10" fill="none" stroke={stroke} strokeWidth={1.6} />
      </g>
    );
  }

  if (role === 'server') {
    return (
      <g>
        <rect
          x={-20}
          y={-22}
          width={40}
          height={44}
          rx={5}
          fill={fill}
          stroke={stroke}
          strokeWidth={isActive ? 2.5 : 1.75}
        />
        <line x1={-12} y1={-9} x2={12} y2={-9} stroke={stroke} strokeWidth={1.5} />
        <line x1={-12} y1={0} x2={12} y2={0} stroke={stroke} strokeWidth={1.5} />
        <line x1={-12} y1={9} x2={12} y2={9} stroke={stroke} strokeWidth={1.5} />
        <circle cx={9} cy={-15} r={2} fill="#10b981" />
      </g>
    );
  }

  // PC / endpoint
  return (
    <g>
      <rect
        x={-22}
        y={-18}
        width={44}
        height={28}
        rx={4}
        fill={fill}
        stroke={stroke}
        strokeWidth={isActive ? 2.5 : 1.75}
      />
      <line x1={-10} y1={16} x2={10} y2={16} stroke={stroke} strokeWidth={2} />
      <line x1={0} y1={10} x2={0} y2={16} stroke={stroke} strokeWidth={2} />
    </g>
  );
}

const X_SCALE = 1.48;

function wrapSummaryLines(text: string): string[] {
  if (text.length <= 24) {
    return [text];
  }
  if (text.includes('|')) {
    return text.split('|').map((part) => part.trim()).filter(Boolean).slice(0, 2);
  }
  const parenIndex = text.indexOf('(');
  if (parenIndex > 4 && parenIndex < text.length - 4) {
    return [text.slice(0, parenIndex).trim(), text.slice(parenIndex).trim()];
  }
  const slashIndex = text.indexOf(' / ');
  if (slashIndex > 4) {
    return [text.slice(0, slashIndex).trim(), text.slice(slashIndex + 1).trim()];
  }
  const mid = Math.floor(text.length / 2);
  const splitRight = text.indexOf(' ', mid);
  const splitLeft = text.lastIndexOf(' ', mid);
  const splitAt = splitRight !== -1 ? splitRight : splitLeft;
  if (splitAt > 0) {
    return [text.slice(0, splitAt).trim(), text.slice(splitAt + 1).trim()];
  }
  return [text];
}

export function LabTopologySvg({
  devices,
  links,
  activeDeviceId,
  onSelectDevice,
  dirtyDeviceIds,
}: LabTopologySvgProps) {
  const scaledDevices = devices.map((device) => ({
    ...device,
    sx: device.x * X_SCALE,
    sy: device.y,
  }));

  const deviceMap = new Map<string, (typeof scaledDevices)[number]>();
  for (const device of scaledDevices) {
    deviceMap.set(device.id, device);
  }

  // Compute safe viewBox padding around scaled device coordinates so labels never overlap
  const xs = scaledDevices.map((d) => d.sx);
  const ys = scaledDevices.map((d) => d.sy);
  const minX = xs.length > 0 ? Math.min(...xs) - 82 : 0;
  const maxX = xs.length > 0 ? Math.max(...xs) + 82 : 760;
  const minY = ys.length > 0 ? Math.min(...ys) - 52 : 0;
  const maxY = ys.length > 0 ? Math.max(...ys) + 80 : 270;

  const width = Math.max(540, maxX - minX);
  const height = Math.max(240, maxY - minY);

  return (
    <div className="noc-grid-bg relative overflow-hidden rounded-xl border border-slate-200 bg-[#0b1325] p-3 dark:border-slate-800">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-cyan-300">
          Interactive Topology • คลิกอุปกรณ์เพื่อสลับ Console CLI
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-cyan-400" />
            802.1Q Trunk
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-slate-500" />
            Access / Routed
          </span>
        </div>
      </div>

      <svg
        viewBox={`${minX} ${minY} ${width} ${height}`}
        className="h-auto max-h-[310px] w-full select-none"
        role="img"
        aria-label="Network Lab Topology Diagram"
      >
        {/* Links */}
        {links.map((link, index) => {
          const fromNode = deviceMap.get(link.from);
          const toNode = deviceMap.get(link.to);
          if (!fromNode || !toNode) {
            return null;
          }

          const dx = toNode.sx - fromNode.sx;
          const dy = toNode.sy - fromNode.sy;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;

          const portOffset = Math.min(54, dist * 0.24);
          const midX = (fromNode.sx + toNode.sx) / 2;
          const midY = (fromNode.sy + toNode.sy) / 2;
          const fromPortX = fromNode.sx + ux * portOffset;
          const fromPortY = fromNode.sy + uy * portOffset;
          const toPortX = toNode.sx - ux * portOffset;
          const toPortY = toNode.sy - uy * portOffset;
          const isHorizontal = Math.abs(dy) < 20;
          const linkLabelY = isHorizontal ? midY - 26 : midY - 12;
          const linkLabelWidth = Math.max(76, (link.label?.length ?? 0) * 6.4 + 16);

          return (
            <g key={`${link.from}-${link.to}-${index}`}>
              <line
                x1={fromNode.sx}
                y1={fromNode.sy}
                x2={toNode.sx}
                y2={toNode.sy}
                stroke={link.isTrunk ? '#06b6d4' : '#475569'}
                strokeWidth={link.isTrunk ? 3 : 2}
                strokeDasharray={link.isTrunk ? '6 3' : undefined}
              />

              {/* Port labels */}
              <rect
                x={fromPortX - 24}
                y={fromPortY - 8}
                width={48}
                height={16}
                rx={4}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth={0.9}
              />
              <text
                x={fromPortX}
                y={fromPortY + 3.5}
                textAnchor="middle"
                className="fill-slate-200 font-mono text-[9.5px]"
              >
                {link.fromPort}
              </text>

              <rect
                x={toPortX - 24}
                y={toPortY - 8}
                width={48}
                height={16}
                rx={4}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth={0.9}
              />
              <text
                x={toPortX}
                y={toPortY + 3.5}
                textAnchor="middle"
                className="fill-slate-200 font-mono text-[9.5px]"
              >
                {link.toPort}
              </text>

              {/* Center link label */}
              {link.label && (
                <g>
                  <rect
                    x={midX - linkLabelWidth / 2}
                    y={linkLabelY - 9}
                    width={linkLabelWidth}
                    height={18}
                    rx={4}
                    fill={link.isTrunk ? '#083344' : '#1e293b'}
                    stroke={link.isTrunk ? '#06b6d4' : '#475569'}
                    strokeWidth={0.9}
                  />
                  <text
                    x={midX}
                    y={linkLabelY + 3.5}
                    textAnchor="middle"
                    className={
                      link.isTrunk
                        ? 'fill-cyan-300 font-mono text-[9.5px] font-semibold'
                        : 'fill-slate-200 font-mono text-[9.5px]'
                    }
                  >
                    {link.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Device Nodes */}
        {scaledDevices.map((device) => {
          const isActive = device.id === activeDeviceId;
          const isDirty = dirtyDeviceIds?.has(device.id) ?? false;
          const summaryLines = device.ipSummary
            ? wrapSummaryLines(device.ipSummary)
            : [];

          return (
            <g
              key={device.id}
              transform={`translate(${device.sx}, ${device.sy})`}
              onClick={() => onSelectDevice(device.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelectDevice(device.id);
                }
              }}
              tabIndex={0}
              role="button"
              aria-pressed={isActive}
              aria-label={`Select ${device.hostname} (${device.role})`}
              className="cursor-pointer focus:outline-none"
            >
              {isActive && (
                <circle
                  r={33}
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  opacity={0.9}
                />
              )}

              {renderDeviceGlyph(device.role, isActive)}

              {/* Role chip */}
              <rect
                x={14}
                y={-28}
                width={26}
                height={14}
                rx={4}
                fill={isActive ? '#06b6d4' : '#1e293b'}
              />
              <text
                x={27}
                y={-18}
                textAnchor="middle"
                className={
                  isActive
                    ? 'fill-slate-950 font-mono text-[8px] font-bold'
                    : 'fill-slate-300 font-mono text-[8px] font-semibold'
                }
              >
                {ROLE_LABELS[device.role]}
              </text>

              {/* Dirty config indicator dot */}
              {isDirty && (
                <circle
                  cx={-22}
                  cy={-22}
                  r={4.5}
                  fill="#f59e0b"
                  stroke="#0b1325"
                  strokeWidth={1.5}
                />
              )}

              {/* Hostname */}
              <text
                x={0}
                y={40}
                textAnchor="middle"
                className={
                  isActive
                    ? 'fill-cyan-300 font-mono text-[13px] font-bold'
                    : 'fill-slate-100 font-mono text-[12px] font-semibold'
                }
              >
                {device.hostname}
              </text>

              {/* IP Summary (wrapped cleanly onto up to 2 lines) */}
              {summaryLines.map((line, lineIdx) => (
                <text
                  key={lineIdx}
                  x={0}
                  y={55 + lineIdx * 13}
                  textAnchor="middle"
                  className="fill-slate-300 font-mono text-[10px]"
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
