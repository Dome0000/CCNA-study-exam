import { createElement, type ComponentType } from 'react';
import { Network } from 'lucide-react';
import type { DiagramId } from '../../types';
import { AclDirectionDiagram } from './AclDirectionDiagram';
import { NatPacketFlowDiagram } from './NatPacketFlowDiagram';
import { OsiEncapsulationDiagram } from './OsiEncapsulationDiagram';
import { OspfNeighborDiagram } from './OspfNeighborDiagram';
import { SdnRestApiDiagram } from './SdnRestApiDiagram';
import { StpElectionDiagram } from './StpElectionDiagram';
import { VlanTrunkDiagram } from './VlanTrunkDiagram';

export interface DiagramRendererProps {
  diagramId: DiagramId;
  className?: string;
}

interface DiagramMeta {
  titleEn: string;
  titleTh: string;
  layerTag: string;
  Component: ComponentType;
}

const DIAGRAM_REGISTRY: Record<DiagramId, DiagramMeta> = {
  'osi-encapsulation': {
    titleEn: 'OSI & TCP/IP Encapsulation Flow',
    titleTh: 'กระบวนการ Encapsulation / De-encapsulation ระดับชั้น OSI',
    layerTag: 'Domain 1 • L1–L7 PDU',
    Component: OsiEncapsulationDiagram,
  },
  'vlan-trunk': {
    titleEn: 'VLAN Segmentation & 802.1Q Trunking',
    titleTh: 'การแบ่ง VLAN และ 802.1Q Trunk Tagging',
    layerTag: 'Domain 2 • 802.1Q',
    Component: VlanTrunkDiagram,
  },
  'stp-election': {
    titleEn: 'Rapid-PVST+ Root Bridge & Port Roles',
    titleTh: 'การคัดเลือก Root Bridge และสถานะพอร์ต STP',
    layerTag: 'Domain 2 • Rapid-PVST+',
    Component: StpElectionDiagram,
  },
  'ospf-neighbor': {
    titleEn: 'Single-Area OSPFv2 Neighbor Adjacency',
    titleTh: 'ลำดับสถานะ OSPFv2 Neighbor (Down → Full)',
    layerTag: 'Domain 3 • OSPFv2',
    Component: OspfNeighborDiagram,
  },
  'nat-packet-flow': {
    titleEn: 'Inside Local/Global NAT & PAT Translation',
    titleTh: 'การแปลงแอดเดรส NAT / PAT Overload',
    layerTag: 'Domain 4 • NAT/PAT',
    Component: NatPacketFlowDiagram,
  },
  'acl-direction': {
    titleEn: 'Standard & Extended ACL Placement (In/Out)',
    titleTh: 'ทิศทางและการวางตำแหน่ง ACL บน Router Interface',
    layerTag: 'Domain 5 • IPv4 ACL',
    Component: AclDirectionDiagram,
  },
  'sdn-rest-api-flow': {
    titleEn: 'SDN Controller & Northbound REST API Flow',
    titleTh: 'สถาปัตยกรรม SDN Controller และการสื่อสารผ่าน REST API',
    layerTag: 'Domain 6 • SDN / REST',
    Component: SdnRestApiDiagram,
  },
};

/**
 * Renders the interactive inline SVG network diagram for a given `DiagramId`
 * inside a consistent Enterprise NOC frame header.
 */
export function DiagramRenderer({
  diagramId,
  className = '',
}: DiagramRendererProps) {
  const { titleEn, titleTh, layerTag, Component } = DIAGRAM_REGISTRY[diagramId];

  return createElement(
    'section',
    {
      'aria-label': titleEn,
      className: [
        'noc-grid-bg rounded-xl border border-slate-200 bg-slate-50/90 p-4 shadow-sm sm:p-5 dark:border-slate-800 dark:bg-slate-900/75',
        className,
      ]
        .filter(Boolean)
        .join(' '),
    },
    createElement(
      'header',
      {
        className:
          'mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-3.5 dark:border-slate-800',
      },
      createElement(
        'div',
        { className: 'flex items-start gap-3' },
        createElement(
          'div',
          {
            className:
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
          },
          createElement(Network, { className: 'h-5 w-5', 'aria-hidden': true }),
        ),
        createElement(
          'div',
          null,
          createElement(
            'p',
            {
              className:
                'font-mono text-[11px] font-medium uppercase tracking-wider text-cyan-700 dark:text-cyan-300',
            },
            layerTag,
          ),
          createElement(
            'h4',
            {
              className:
                'mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100',
            },
            titleEn,
          ),
          createElement(
            'p',
            {
              className:
                'mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400',
            },
            titleTh,
          ),
        ),
      ),
      createElement(
        'div',
        { className: 'flex items-center gap-2' },
        createElement(
          'span',
          {
            className:
              'rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300',
          },
          'Interactive SVG',
        ),
        createElement(
          'span',
          { className: 'sr-only' },
          `SVG Slot: ${diagramId}`,
        ),
      ),
    ),
    createElement(Component),
  );
}

export {
  OsiEncapsulationDiagram,
  VlanTrunkDiagram,
  StpElectionDiagram,
  OspfNeighborDiagram,
  NatPacketFlowDiagram,
  AclDirectionDiagram,
  SdnRestApiDiagram,
};
