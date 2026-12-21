import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { dataDir } from './store.ts'

export interface ProvenancePoint { chatId: string; messageId?: string }
export interface GraphNode { id: string; name: string; statement: string; aliases: string[]; createdAt: string; provenance: ProvenancePoint[] }
export interface GraphChain { id: string; premises: string[]; conclusion: string; provenance: ProvenancePoint[]; createdAt: string }
export interface GraphSource { id: string; label: string; kind: 'session' | 'notes'; filePath?: string; addedAt: string; updatedAt?: string }
export interface KnowledgeGraph { version: 1; nodes: GraphNode[]; chains: GraphChain[]; sources: Record<string, GraphSource>; updatedAt: string }
export interface ExtractedProposition { id: string; name: string; statement: string; aliases?: string[]; existingId?: string; messageId?: string }
export interface ExtractedChain { premises: string[]; conclusion: string }
export interface Findings { propositions?: ExtractedProposition[]; chains?: ExtractedChain[] }
export interface MergeStats { nodesAdded: number; nodesLinked: number; chainsAdded: number; chainsLinked: number; skippedChains: number }

export function graphPath(): string { return join(dataDir(), 'graph.json') }

export function emptyGraph(): KnowledgeGraph { return { version: 1, nodes: [], chains: [], sources: {}, updatedAt: new Date().toISOString() } }

export function loadGraph(): KnowledgeGraph {
  const file = graphPath()
  if (!existsSync(file)) return emptyGraph()
  try {
    const raw = JSON.parse(readFileSync(file, 'utf8'))
    return { version: 1, nodes: Array.isArray(raw.nodes) ? raw.nodes : [], chains: Array.isArray(raw.chains) ? raw.chains : [], sources: raw.sources && typeof raw.sources === 'object' ? raw.sources : {}, updatedAt: raw.updatedAt ?? new Date().toISOString() }
  } catch { return emptyGraph() }
}

export function saveGraph(graph: KnowledgeGraph): void {
  graph.updatedAt = new Date().toISOString()
  const file = graphPath()
  mkdirSync(dataDir(), { recursive: true })
  const tmp = file + '.' + process.pid + '.tmp'
  try { writeFileSync(tmp, JSON.stringify(graph, null, 2), 'utf8'); renameSync(tmp, file) }
  catch { try { writeFileSync(file, JSON.stringify(graph, null, 2), 'utf8') } catch {} }
}

function norm(s: string): string { return String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ') }
function hash(s: string, n = 10): string { return createHash('sha1').update(s).digest('hex').slice(0, n) }
function unique<T>(items: T[]): T[] { return [...new Set(items)] }

export function mergeFindings(graph: KnowledgeGraph, findings: Findings, source: { id: string; label?: string; kind?: 'session' | 'notes'; filePath?: string }): MergeStats {
  const stats: MergeStats = { nodesAdded: 0, nodesLinked: 0, chainsAdded: 0, chainsLinked: 0, skippedChains: 0 }
  const now = new Date().toISOString()
  const byStatement = new Map<string, GraphNode>()
  const byId = new Map<string, GraphNode>()
  for (const node of graph.nodes) { byStatement.set(norm(node.statement), node); byId.set(node.id, node) }
  const local = new Map<string, string>()
  const props = Array.isArray(findings?.propositions) ? findings.propositions : []
  for (const p of props) {
    if (!p || typeof p.id !== 'string' || typeof p.statement !== 'string' || !p.statement.trim()) continue
    const statement = p.statement.trim()
    const name = typeof p.name === 'string' && p.name.trim() ? p.name.trim() : statement.slice(0, 60)
    const aliases = Array.isArray(p.aliases) ? p.aliases.map(a => String(a).trim()).filter(Boolean) : []
    let node: GraphNode | undefined = typeof p.existingId === 'string' ? byId.get(p.existingId) : undefined
    if (!node) node = byStatement.get(norm(statement))
    if (node) {
      const mergedAliases = unique([...(node.aliases ?? []), statement, ...aliases]).filter(a => a && a !== node!.statement && a !== node!.name)
      node.aliases = mergedAliases.slice(0, 24)
      if (!node.provenance.some(pt => pt.chatId === source.id)) node.provenance.push({ chatId: source.id, ...(p.messageId ? { messageId: p.messageId } : {}) })
      local.set(p.id, node.id); stats.nodesLinked += 1
    } else {
      let id = 'n_' + hash(norm(statement))
      let suffix = 1
      while (byId.has(id) && norm(byId.get(id)!.statement) !== norm(statement)) { id = 'n_' + hash(norm(statement)) + '_' + suffix; suffix += 1 }
      node = { id, name, statement, aliases: unique(aliases).filter(a => a !== statement), createdAt: now, provenance: [{ chatId: source.id, ...(p.messageId ? { messageId: p.messageId } : {}) }] }
      graph.nodes.push(node); byId.set(id, node); byStatement.set(norm(statement), node); stats.nodesAdded += 1
      local.set(p.id, id); local.set(id, id)
    }
  }
  // Existing graph ids are legal chain endpoints too (mixed namespace).
  for (const id of byId.keys()) if (!local.has(id)) local.set(id, id)
  const chainKeys = new Map<string, GraphChain>()
  for (const chain of graph.chains) chainKeys.set([...chain.premises].sort().join('|') + '=>' + chain.conclusion, chain)
  for (const c of Array.isArray(findings?.chains) ? findings.chains : []) {
    if (!c || !Array.isArray(c.premises) || c.premises.length === 0) { stats.skippedChains += 1; continue }
    const premises = unique(c.premises.map(id => local.get(String(id)))).filter((x): x is string => typeof x === 'string')
    const conclusion = local.get(String(c.conclusion))
    if (!conclusion || premises.length === 0 || premises.includes(conclusion)) { stats.skippedChains += 1; continue }
    const key = [...premises].sort().join('|') + '=>' + conclusion
    const existing = chainKeys.get(key)
    if (existing) {
      if (!existing.provenance.some(pt => pt.chatId === source.id)) existing.provenance.push({ chatId: source.id })
      stats.chainsLinked += 1; continue
    }
    const id = 'arg_' + hash(key + ':' + source.id) + randomUUID().slice(-4)
    const created: GraphChain = { id, premises, conclusion, provenance: [{ chatId: source.id }], createdAt: now }
    graph.chains.push(created); chainKeys.set(key, created); stats.chainsAdded += 1
  }
  const existingSource = graph.sources[source.id]
  graph.sources[source.id] = {
    id: source.id, label: source.label || source.id, kind: source.kind ?? (source.id.startsWith('src_') ? 'notes' : 'session'),
    ...(source.filePath ? { filePath: source.filePath } : {}), addedAt: existingSource?.addedAt ?? now, updatedAt: now,
  }
  saveGraph(graph)
  return stats
}

export interface GraphView {
  nodes: Array<GraphNode & { sources: string[] }>
  chains: Array<GraphChain & { premiseNames: string[]; conclusionName: string }>
  edges: Array<{ from: string; to: string; chainId: string }>
  sources: GraphSource[]
  stats: { propositions: number; chains: number; sources: number; updatedAt: string }
}

export function graphView(graph: KnowledgeGraph): GraphView {
  const nameById = new Map(graph.nodes.map(n => [n.id, n.name]))
  const nodes = graph.nodes.map(n => ({ ...n, sources: unique((n.provenance ?? []).map(p => p.chatId)) }))
  const chains = graph.chains.map(c => ({ ...c, premiseNames: c.premises.map(id => nameById.get(id) ?? id), conclusionName: nameById.get(c.conclusion) ?? c.conclusion }))
  const edges: GraphView['edges'] = []
  for (const c of graph.chains) for (const p of c.premises) edges.push({ from: p, to: c.conclusion, chainId: c.id })
  return { nodes, chains, edges, sources: Object.values(graph.sources).sort((a,b) => String(b.updatedAt ?? b.addedAt).localeCompare(String(a.updatedAt ?? a.addedAt))), stats: { propositions: graph.nodes.length, chains: graph.chains.length, sources: Object.keys(graph.sources).length, updatedAt: graph.updatedAt } }
}

export function sourceDigest(graph: KnowledgeGraph, sourceId?: string, limit = 80): string {
  const nameOf = new Map(graph.nodes.map(n => [n.id, n.name]))
  const nodes = sourceId ? graph.nodes.filter(n => n.provenance.some(p => p.chatId === sourceId)) : graph.nodes
  const chains = sourceId ? graph.chains.filter(c => c.provenance.some(p => p.chatId === sourceId)) : graph.chains
  if (nodes.length === 0 && chains.length === 0) return ''
  const lines: string[] = []
  lines.push(sourceId ? 'THE GRAPH SO FAR — everything already extracted from this source (reference these ids verbatim):' : 'THE EXISTING GLOBAL GRAPH (reuse these ids where the idea is already present):')
  for (const n of nodes.slice(0, limit)) lines.push(`  ${n.id} | ${n.name} | ${n.statement.replace(/\s+/g, ' ')}`)
  if (nodes.length > limit) lines.push(`  … ${nodes.length - limit} more propositions not shown`)
  if (chains.length > 0) {
    lines.push('DERIVATIONS ALREADY RECORDED (build on these; do not re-derive them):')
    for (const c of chains.slice(0, Math.max(20, Math.floor(limit / 3)))) {
      const names = c.premises.map(p => nameOf.get(p) ?? p).join(' ∧ ')
      lines.push(`  [${c.premises.join(' + ')} ⇒ ${c.conclusion}]  ${names} ⇒ ${nameOf.get(c.conclusion) ?? c.conclusion}`)
    }
  }
  return lines.join('\n')
}

export function notesSourceId(filePath: string): string { return 'src_' + hash(filePath.toLowerCase(), 12) }
