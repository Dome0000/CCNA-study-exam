import { Network } from 'lucide-react';
import type { DiagramId } from '../../types';

export interface DiagramRendererProps {
  diagramId: DiagramId;
  className?: string;
}

const DIAGRAM_METADATA: Record<
  DiagramId,
  { titleEn: string; titleTh: string; layerTag: string }
> = {
  'osi-encapsulation': {
    titleEn: 'OSI & TCP/IP Encapsulation Flow',
    titleTh: 'กระบวนการ Encapsulation / De-encapsulation ระดับชั้น OSI',
    layerTag: 'Domain 1 • L1–L7 PDU',
  },
  'vlan-trunk': {
    titleEn: 'VLAN Segmentation & 802.1Q Trunking',
    titleTh: 'การแบ่ง VLAN และ 802.1Q Trunk Tagging',
    layerTag: 'Domain 2 • 802.1Q',
  },
  'stp-election': {
    titleEn: 'Rapid-PVST+ Root Bridge & Port Roles',
    titleTh: 'การคัดเลือก Root Bridge และสถานะพอร์ต STP',
    layerTag: 'Domain 2 • Rapid-PVST+',
  },
  'ospf-neighbor': {
    titleEn: 'Single-Area OSPFv2 Neighbor Adjacency',
    titleTh: 'ลำดับสถานะ OSPFv2 Neighbor (Down → Full)',
    layerTag: 'Domain 3 • OSPFv2',
  },
  'nat-packet-flow': {
    titleEn: 'Inside Local/Global NAT & PAT Translation',
    titleTh: 'การแปลงแอดเดรส NAT / PAT Overload',
    layerTag: 'Domain 4 • NAT/PAT',
  },
  'acl-direction': {
    titleEn: 'Standard & Extended ACL Placement (In/Out)',
    titleTh: 'ทิศทางและการวางตำแหน่ง ACL บน Router Interface',
    layerTag: 'Domain 5 • IPv4 ACL',
  },
  'sdn-rest-api-flow': {
    titleEn: 'SDN Controller & Northbound REST API Flow',
    titleTh: 'สถาปัตยกรรม SDN Controller และการสื่อสารผ่าน REST API',
    layerTag: 'Domain 6 • SDN / REST',
  },
};

/**
 * Maps every locked `DiagramId` to its interactive inline SVG network diagram.
 * Phase 1 provides an Enterprise NOC blueprint placeholder ready for Phase 2 SVG components.
 */
export function DiagramRenderer({
  diagramId,
  className = '',
}: DiagramRendererProps) {
  const meta = DIAGRAM_METADATA[diagramId];

  return (
    <div
      className={[
        'noc-grid-bg rounded-xl border border-dashed border-cyan-500/40 bg-slate-50/80 p-5 dark:border-cyan-400/30 dark:bg-slate-900/60',
        className,
      ].join(' ')}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300">
            <Network className="h-5 w-5" />
          </div>
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              {meta.layerTag}
            </p>
            <h4 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
              {meta.titleEn}
            </h4>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {meta.titleTh}
            </p>
          </div>
        </div>
        <span className="rounded-md border border-slate-300 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          SVG Slot: {diagramId}
        </span>
      </div>
    </div>
  );
}
