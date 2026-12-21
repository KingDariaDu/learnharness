/** Layered dependency graph for state.plan (HTML cards + SVG edges + a list view). */
import { React, h } from './runtime'
import type { CSSProperties } from 'react'
import type { Plan } from './types'
import { Button, MONO, T } from './ui'

interface LayoutNode { id: string; title: string; x: number; y: number; w: number; h: number; lines: number }
interface LayoutEdge { from: string; to: string }
interface PlanLayout { nodes: LayoutNode[]; edges: LayoutEdge[]; width: number; height: number; hasCycle: boolean }

const NODE_W = 208
const COL_GAP = 64
const ROW_GAP = 14
const LINE_H = 18
const ID_LINE_H = 16
const PAD_Y = 9
const MAX_TITLE_LINES = 4
const MAX_UNITS = 25

const smallStyle: CSSProperties = { fontSize: 12, lineHeight: 1.55, color: T.text2, wordBreak: 'break-word' }
const compactButton: CSSProperties = { padding: '3px 10px', fontSize: 12 }

function textUnits(text: string): number {
  let units = 0
  for (const ch of text) units += /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch) ? 2 : 1
  return units
}

function estimateLines(text: string): number {
  let lines = 0
  for (const line of String(text ?? '').split(/\r?\n/)) {
    lines += Math.max(1, Math.ceil(textUnits(line) / MAX_UNITS))
  }
  return Math.max(1, Math.min(MAX_TITLE_LINES, lines))
}

function computeLayout(plan: Plan): PlanLayout {
  const rawNodes: any[] = Array.isArray(plan && plan.nodes) ? plan.nodes : []
  const rawEdges: any[] = Array.isArray(plan && plan.edges) ? plan.edges : []
  const seen = new Set<string>()
  const titles = new Map<string, string>()
  const order: string[] = []
  for (const node of rawNodes) {
    if (!node || typeof node.id !== 'string' || !node.id) continue
    if (seen.has(node.id)) continue
    seen.add(node.id)
    order.push(node.id)
    titles.set(node.id, typeof node.title === 'string' && node.title.trim() ? node.title : node.id)
  }
  const edges: LayoutEdge[] = []
  const seenEdges = new Set<string>()
  for (const edge of rawEdges) {
    if (!edge || typeof edge.from !== 'string' || typeof edge.to !== 'string') continue
    if (!seen.has(edge.from) || !seen.has(edge.to) || edge.from === edge.to) continue
    const key = edge.from + ' -> ' + edge.to
    if (seenEdges.has(key)) continue
    seenEdges.add(key)
    edges.push({ from: edge.from, to: edge.to })
  }
  const indegree = new Map<string, number>()
  const outgoing = new Map<string, string[]>()
  for (const id of order) indegree.set(id, 0)
  for (const edge of edges) {
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1)
    const list = outgoing.get(edge.from)
    if (list) list.push(edge.to)
    else outgoing.set(edge.from, [edge.to])
  }
  const layerOf = new Map<string, number>()
  const queue: string[] = []
  for (const id of order) {
    if ((indegree.get(id) ?? 0) === 0) { layerOf.set(id, 0); queue.push(id) }
  }
  let head = 0
  while (head < queue.length) {
    const id = queue[head++]
    const base = layerOf.get(id) ?? 0
    for (const target of outgoing.get(id) ?? []) {
      const current = layerOf.get(target)
      if (current === undefined || current < base + 1) layerOf.set(target, base + 1)
      const remaining = (indegree.get(target) ?? 0) - 1
      indegree.set(target, remaining)
      if (remaining === 0) queue.push(target)
    }
  }
  let maxLayer = 0
  for (const layer of layerOf.values()) if (layer > maxLayer) maxLayer = layer
  let hasCycle = false
  const cycleLayer = maxLayer + 1
  for (const id of order) {
    if (!layerOf.has(id)) { layerOf.set(id, cycleLayer); hasCycle = true }
  }
  const usedLayers = Array.from(new Set(Array.from(layerOf.values()))).sort((a, b) => a - b)
  const columnOf = new Map<number, number>()
  usedLayers.forEach((layer, index) => columnOf.set(layer, index))
  const columns: string[][] = usedLayers.map(() => [])
  for (const id of order) {
    const columnIndex = columnOf.get(layerOf.get(id) ?? 0) ?? 0
    columns[columnIndex]!.push(id)
  }
  const lineCount = new Map<string, number>()
  for (const id of order) lineCount.set(id, estimateLines(titles.get(id) ?? id))
  const heightOf = (id: string): number => PAD_Y * 2 + ID_LINE_H + (lineCount.get(id) ?? 1) * LINE_H
  const columnHeights = columns.map((column) => column.reduce((sum, id) => sum + heightOf(id), 0) + ROW_GAP * Math.max(0, column.length - 1))
  const height = Math.max(40, ...columnHeights)
  const nodes: LayoutNode[] = []
  columns.forEach((column, columnIndex) => {
    let y = Math.max(0, (height - (columnHeights[columnIndex] ?? 0)) / 2)
    for (const id of column) {
      const nodeHeight = heightOf(id)
      nodes.push({
        id, title: titles.get(id) ?? id, x: columnIndex * (NODE_W + COL_GAP), y,
        w: NODE_W, h: nodeHeight, lines: lineCount.get(id) ?? 1,
      })
      y += nodeHeight + ROW_GAP
    }
  })
  const width = columns.length * NODE_W + Math.max(0, columns.length - 1) * COL_GAP
  return { nodes, edges, width, height, hasCycle }
}

function PlanList(props: { layout: PlanLayout }) {
  const names = new Map(props.layout.nodes.map((node) => [node.id, node.title]))
  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
    props.layout.nodes.map((node) => {
      const incoming = props.layout.edges.filter((edge) => edge.to === node.id).map((edge) => edge.from)
      const outgoing = props.layout.edges.filter((edge) => edge.from === node.id).map((edge) => edge.to)
      return h('div', {
        key: node.id,
        style: { padding: '8px 10px', borderRadius: 8, border: '1px solid ' + T.borderSoft, background: T.bg, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
      },
        h('div', { style: { fontSize: 13.5, fontWeight: 600, lineHeight: 1.5, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: T.text } }, node.title),
        h('div', { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: 'break-all' } }, node.id),
        incoming.length > 0 ? h('div', { style: smallStyle }, '前置：' + incoming.map((id) => names.get(id) ?? id).join('、')) : null,
        outgoing.length > 0 ? h('div', { style: smallStyle }, '后续：' + outgoing.map((id) => names.get(id) ?? id).join('、')) : null,
      )
    }),
  )
}

export function PlanGraph(props: { plan: Plan }) {
  const layout = React.useMemo(() => computeLayout(props.plan), [props.plan])
  const [view, setView] = React.useState<'graph' | 'list'>('graph')
  const rawId = React.useId()
  const markerId = 'lh-arrow-' + rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  if (layout.nodes.length === 0) return null

  const positions = new Map(layout.nodes.map((node) => [node.id, node]))
  const graphView = h('div', { style: { overflowX: 'auto', overflowY: 'hidden', maxWidth: '100%', paddingBottom: 4 } },
    h('div', { style: { position: 'relative', width: layout.width, height: layout.height, minWidth: layout.width } },
      h('svg', {
        width: layout.width, height: layout.height, viewBox: '0 0 ' + layout.width + ' ' + layout.height,
        style: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' },
        'aria-hidden': true,
      },
        h('defs', null,
          h('marker', { id: markerId, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
            h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: T.text3 }),
          ),
        ),
        layout.edges.map((edge, index) => {
          const source = positions.get(edge.from)
          const target = positions.get(edge.to)
          if (!source || !target) return null
          const x1 = source.x + source.w
          const y1 = source.y + source.h / 2
          const x2 = target.x
          const y2 = target.y + target.h / 2
          const reach = Math.max(24, Math.abs(x2 - x1) / 2)
          const d = 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + reach) + ' ' + y1 + ', ' + (x2 - reach) + ' ' + y2 + ', ' + x2 + ' ' + y2
          return h('path', {
            key: index, d, fill: 'none', stroke: T.text3, strokeWidth: 1.5, strokeLinecap: 'round',
            markerEnd: 'url(#' + markerId + ')', opacity: 0.85,
          })
        }),
      ),
      layout.nodes.map((node) => h('div', {
        key: node.id, title: node.title,
        style: {
          position: 'absolute', left: node.x, top: node.y, width: node.w, height: node.h,
          boxSizing: 'border-box', padding: PAD_Y + 'px 12px', borderRadius: 10,
          border: '1px solid ' + T.border, background: T.bg, boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
          overflow: 'hidden', display: 'flex', flexDirection: 'column',
        },
      },
        h('div', {
          style: {
            height: ID_LINE_H, lineHeight: ID_LINE_H + 'px', fontFamily: MONO, fontSize: 10.5,
            color: T.text3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          },
        }, node.id),
        h('div', {
          style: {
            fontSize: 13, lineHeight: LINE_H + 'px', fontWeight: 500, color: T.text,
            whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: '-webkit-box',
            WebkitLineClamp: MAX_TITLE_LINES, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          },
        }, node.title),
      )),
    ),
  )

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 } },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('span', { style: { fontSize: 12, color: T.text3 } }, layout.nodes.length + ' 个节点 · ' + layout.edges.length + ' 条依赖'),
      h('div', { style: { marginLeft: 'auto', display: 'flex', gap: 6 } },
        h(Button, { variant: view === 'graph' ? 'primary' : 'secondary', onClick: () => setView('graph'), style: compactButton }, '依赖图'),
        h(Button, { variant: view === 'list' ? 'primary' : 'secondary', onClick: () => setView('list'), style: compactButton }, '列表'),
      ),
    ),
    view === 'graph' ? graphView : h(PlanList, { layout }),
    layout.hasCycle ? h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, '检测到循环依赖：循环中的节点已归到同一列展示，请结合列表视图阅读。') : null,
    view === 'graph' ? h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, '箭头从先修节点指向后续节点；窄窗口可横向滚动查看。') : null,
  )
}
