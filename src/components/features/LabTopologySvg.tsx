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

export function LabTopologySvg({
  devices,
  links,
  activeDeviceId,
  onSelectDevice,
  dirtyDeviceIds,
}: LabTopologySvgProps) {
  const deviceMap = new Map<string, LabDeviceNode>();
  for (const device of devices) {
    deviceMap.set(device.id, device);
  }

  // Compute safe viewBox padding around device coordinates so every lab layout scales cleanly
  const xs = devices.map((d) => d.x);
  const ys = devices.map((d) => d.y);
  const minX = xs.length > 0 ? Math.min(0, Math.min(...xs) - 90) : 0;
  const maxX = xs.length > 0 ? Math.max(560, Math.max(...xs) + 90) : 560;
  const minY = ys.length > 0 ? Math.min(0, Math.min(...ys) - 65) : 0;
  const maxY = ys.length > 0 ? Math.max(260, Math.max(...ys) + 85) : 260;

  const width = Math.max(400, maxX - minX);
  const height = Math.max(220, maxY - minY);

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
        className="h-auto max-h-[290px] w-full select-none"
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

          const midX = (fromNode.x + toNode.x) / 2;
          const midY = (fromNode.y + toNode.y) / 2;
          const fromPortX = fromNode.x + (toNode.x - fromNode.x) * 0.24;
          const fromPortY = fromNode.y + (toNode.y - fromNode.y) * 0.24;
          const toPortX = toNode.x + (fromNode.x - toNode.x) * 0.24;
          const toPortY = toNode.y + (fromNode.y - toNode.y) * 0.24;

          return (
            <g key={`${link.from}-${link.to}-${index}`}>
              <line
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={link.isTrunk ? '#06b6d4' : '#475569'}
                strokeWidth={link.isTrunk ? 3 : 2}
                strokeDasharray={link.isTrunk ? '6 3' : undefined}
              />

              {/* Port labels */}
              <rect
                x={fromPortX - 24}
                y={fromPortY - 9}
                width={48}
                height={16}
                rx={4}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth={0.8}
              />
              <text
                x={fromPortX}
                y={fromPortY + 3}
                textAnchor="middle"
                className="fill-slate-300 font-mono text-[9px]"
              >
                {link.fromPort}
              </text>

              <rect
                x={toPortX - 24}
                y={toPortY - 9}
                width={48}
                height={16}
                rx={4}
                fill="#0f172a"
                stroke="#334155"
                strokeWidth={0.8}
              />
              <text
                x={toPortX}
                y={toPortY + 3}
                textAnchor="middle"
                className="fill-slate-300 font-mono text-[9px]"
              >
                {link.toPort}
              </text>

              {/* Center link label */}
              {link.label && (
                <g>
                  <rect
                    x={midX - Math.max(36, link.label.length * 3.4)}
                    y={midY - 19}
                    width={Math.max(72, link.label.length * 6.8)}
                    height={16}
                    rx={4}
                    fill={link.isTrunk ? '#083344' : '#1e293b'}
                    stroke={link.isTrunk ? '#06b6d4' : '#475569'}
                    strokeWidth={0.9}
                  />
                  <text
                    x={midX}
                    y={midY - 8}
                    textAnchor="middle"
                    className={
                      link.isTrunk
                        ? 'fill-cyan-300 font-mono text-[9px] font-medium'
                        : 'fill-slate-300 font-mono text-[9px]'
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
        {devices.map((device) => {
          const isActive = device.id === activeDeviceId;
          const isDirty = dirtyDeviceIds?.has(device.id) ?? false;

          return (
            <g
              key={device.id}
              transform={`translate(${device.x}, ${device.y})`}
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
                y={38}
                textAnchor="middle"
                className={
                  isActive
                    ? 'fill-cyan-300 font-mono text-[12px] font-bold'
                    : 'fill-slate-100 font-mono text-[11px] font-semibold'
                }
              >
                {device.hostname}
              </text>

              {/* IP Summary */}
              {device.ipSummary && (
                <text
                  x={0}
                  y={52}
                  textAnchor="middle"
                  className="fill-slate-400 font-mono text-[9.5px]"
                >
                  {device.ipSummary}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
