/** Knowledge graph: stats, search, propositions, reasoning chains and sources. */
import { React, h } from './runtime'
import type { ChangeEvent, CSSProperties } from 'react'
import { errorMessage, extractGraph, fetchGraph, graphExtractSummary } from './api'
import type { GraphChain, GraphNode, GraphSource, GraphView } from './types'
import {
  Badge, Button, ErrorNote, Hint, MONO, Note, T, cardStyle, formatDateTime, inputStyle,
  labelStyle, sectionTitle,
} from './ui'

const subTitle: CSSProperties = { margin: 0, fontSize: 13, fontWeight: 650, color: T.text, lineHeight: 1.4 }
const smallText: CSSProperties = { fontSize: 12, lineHeight: 1.55, color: T.text3 }
const chipStyle: CSSProperties = {
  display: 'inline-block', maxWidth: '100%', padding: '3px 8px', borderRadius: 8, background: T.codeBg,
  border: '1px solid ' + T.borderSoft, fontSize: 12.5, lineHeight: 1.5, color: T.text2,
  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
}

function GraphNodeCard(props: { node: GraphNode; sourceLabels: Map<string, string> }) {
  const node = props.node || ({} as GraphNode)
  const id = typeof node.id === 'string' ? node.id : ''
  const name = typeof node.name === 'string' && node.name ? node.name : id
  const statement = typeof node.statement === 'string' ? node.statement : ''
  const aliases = Array.isArray(node.aliases) ? node.aliases.filter((alias): alias is string => typeof alias === 'string' && alias.length > 0) : []
  const sourceIds = Array.isArray(node.sources) ? node.sources.filter((source): source is string => typeof source === 'string' && source.length > 0) : []
  return h('article', {
    style: {
      boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid ' + T.borderSoft,
      background: T.base, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0,
    },
  },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 6 } },
      h('h5', { style: { margin: 0, fontSize: 14, fontWeight: 650, color: T.text, wordBreak: 'break-word', lineHeight: 1.4 } }, name),
      id ? h('span', { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: 'break-all' } }, id) : null,
    ),
    statement ? h('p', { style: { margin: 0, fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: T.text2 } }, statement) : null,
    aliases.length > 0
      ? h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, fontSize: 11.5, color: T.text3 } },
          h('span', null, '别名：'),
          aliases.map((alias, index) => h('span', {
            key: index,
            style: { padding: '1px 6px', borderRadius: 6, background: T.codeBg, color: T.text2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
          }, alias)),
        )
      : null,
    sourceIds.length > 0
      ? h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5, wordBreak: 'break-word' } },
          '来源：' + sourceIds.map((sourceId) => props.sourceLabels.get(sourceId) ?? sourceId).join('、'))
      : null,
  )
}

function ChainCard(props: { chain: GraphChain }) {
  const chain = props.chain || ({} as GraphChain)
  const premises = Array.isArray(chain.premiseNames) ? chain.premiseNames.filter((name): name is string => typeof name === 'string' && name.length > 0) : []
  const conclusion = typeof chain.conclusionName === 'string' && chain.conclusionName
    ? chain.conclusionName
    : (typeof chain.conclusion === 'string' && chain.conclusion ? chain.conclusion : '（结论）')
  const parts: any[] = []
  premises.forEach((name, index) => {
    parts.push(h('span', { key: 'p' + index, style: chipStyle }, name))
    if (index < premises.length - 1) parts.push(h('span', { key: 'and' + index, 'aria-hidden': true, style: { color: T.text3, fontWeight: 600 } }, '且'))
  })
  if (parts.length > 0) parts.push(h('span', { key: 'implies', 'aria-hidden': true, style: { color: T.text3, fontWeight: 700, fontSize: 14 } }, '⇒'))
  parts.push(h('span', { key: 'conclusion', style: { ...chipStyle, background: T.ghostActive, color: T.text, fontWeight: 600 } }, conclusion))
  return h('div', {
    style: {
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, padding: '8px 10px',
      borderRadius: 10, border: '1px solid ' + T.borderSoft, background: T.base, minWidth: 0,
    },
  }, parts)
}

function SourceRow(props: { source: GraphSource }) {
  const source = props.source || ({} as GraphSource)
  const kind = typeof source.kind === 'string' ? source.kind : ''
  const kindLabel = kind === 'session' ? '会话' : kind === 'notes' ? '笔记' : kind
  const stamp = source.updatedAt ?? source.addedAt
  return h('div', {
    style: {
      display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 6, padding: '5px 8px',
      borderRadius: 8, background: T.base, border: '1px solid ' + T.borderSoft, fontSize: 12, minWidth: 0,
    },
  },
    h('span', { style: { fontWeight: 500, color: T.text, wordBreak: 'break-word' } }, source.label || source.id || '（未命名来源）'),
    kindLabel ? h(Badge, { tone: 'neutral' }, kindLabel) : null,
    source.filePath ? h('span', { style: { fontFamily: MONO, fontSize: 10.5, color: T.text3, wordBreak: 'break-all' } }, source.filePath) : null,
    stamp ? h('span', { style: { marginLeft: 'auto', fontSize: 11, color: T.text3, whiteSpace: 'nowrap' } }, formatDateTime(stamp)) : null,
  )
}

export function GraphPanel(props: { sessionId?: string; active?: boolean }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const active = props.active !== false
  const [graph, setGraph] = React.useState<GraphView | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [manualBusy, setManualBusy] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [extracting, setExtracting] = React.useState(false)
  const [extractNote, setExtractNote] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const requestSeq = React.useRef(0)
  const mounted = React.useRef(true)
  const uid = React.useId()

  React.useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const load = React.useCallback(async (manual: boolean): Promise<void> => {
    const seq = ++requestSeq.current
    if (manual) setManualBusy(true)
    try {
      const next = await fetchGraph()
      if (seq !== requestSeq.current || !mounted.current) return
      setGraph(next && typeof next === 'object' ? next : {})
      setError(null)
    } catch (caught) {
      if (seq !== requestSeq.current || !mounted.current) return
      setError(errorMessage(caught))
    } finally {
      if (seq === requestSeq.current && mounted.current && manual) setManualBusy(false)
    }
  }, [])

  React.useEffect(() => {
    if (!active) return
    void load(true)
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState !== 'hidden') void load(false)
    }, 5000)
    const onVisibility = (): void => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') void load(false)
    }
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)
    return () => {
      clearInterval(timer)
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [active, load])

  async function extract(): Promise<void> {
    if (!sessionId || extracting) return
    setExtracting(true)
    setExtractNote(null)
    try {
      const response = await extractGraph(sessionId)
      if (!mounted.current) return
      if (response && response.graph && typeof response.graph === 'object') {
        setGraph(response.graph)
        setError(null)
      } else {
        void load(false)
      }
      if (response && typeof response.error === 'string' && response.error) {
        setExtractNote({ tone: 'error', text: '提取失败：' + response.error })
      } else {
        const summary = graphExtractSummary(response)
        setExtractNote({ tone: 'success', text: summary ? '已从本会话提取：' + summary : '已从本会话提取知识。' })
      }
    } catch (caught) {
      if (mounted.current) setExtractNote({ tone: 'error', text: '提取失败：' + errorMessage(caught) })
    } finally {
      if (mounted.current) setExtracting(false)
    }
  }

  const allNodes: GraphNode[] = graph && Array.isArray(graph.nodes) ? graph.nodes.filter((node): node is GraphNode => !!node && typeof node === 'object') : []
  const allChains: GraphChain[] = graph && Array.isArray(graph.chains) ? graph.chains.filter((chain): chain is GraphChain => !!chain && typeof chain === 'object') : []
  const allSources: GraphSource[] = graph && Array.isArray(graph.sources) ? graph.sources.filter((source): source is GraphSource => !!source && typeof source === 'object') : []
  const stats = graph && graph.stats && typeof graph.stats === 'object' ? graph.stats : {}
  const propositions = typeof stats.propositions === 'number' ? stats.propositions : allNodes.length
  const chainCount = typeof stats.chains === 'number' ? stats.chains : allChains.length
  const sourceCount = typeof stats.sources === 'number' ? stats.sources : allSources.length
  const updatedAt = typeof stats.updatedAt === 'string' ? stats.updatedAt : ''
  const sourceLabels = new Map<string, string>()
  allSources.forEach((source, index) => {
    const id = typeof source.id === 'string' ? source.id : String(index)
    sourceLabels.set(id, typeof source.label === 'string' && source.label ? source.label : id)
  })
  const needle = query.trim().toLowerCase()
  const matches = (value: unknown): boolean => {
    if (!needle) return true
    return typeof value === 'string' && value.toLowerCase().includes(needle)
  }
  const shownNodes = allNodes.filter((node) =>
    matches(node.name) || matches(node.statement) || matches(node.id) ||
    (Array.isArray(node.aliases) && node.aliases.some((alias) => matches(alias))))
  const shownChains = allChains.filter((chain) =>
    matches(chain.conclusionName) || matches(chain.conclusion) ||
    (Array.isArray(chain.premiseNames) && chain.premiseNames.some((name) => matches(name))))
  const isEmpty = graph !== null && allNodes.length === 0 && allChains.length === 0 && allSources.length === 0

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 } },
    h('section', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 10 } },
      h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 2, flex: '1 1 240px', minWidth: 0 } },
          h('h3', { style: sectionTitle }, '知识图谱'),
          h('div', { style: { fontSize: 12, color: T.text3, lineHeight: 1.5 } },
            '命题 ' + propositions + ' · 推理链 ' + chainCount + ' · 来源 ' + sourceCount + (updatedAt ? ' · 更新于 ' + formatDateTime(updatedAt) : '')),
        ),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
          h(Button, { variant: 'secondary', disabled: manualBusy, onClick: () => { void load(true) } }, manualBusy ? '刷新中…' : '刷新'),
          h(Button, {
            variant: 'secondary', disabled: extracting || !sessionId, onClick: () => { void extract() },
            title: '让老师现在从本会话再提取一次命题与推理链',
          }, extracting ? '正在提取…' : '立即从本会话提取'),
        ),
      ),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
        h('label', { htmlFor: uid + '-graph-search', style: labelStyle }, '搜索知识图谱'),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
          h('input', {
            id: uid + '-graph-search', type: 'search', value: query, placeholder: '按名称、命题或别名过滤…',
            onChange: (event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value),
            style: { ...inputStyle, flex: '1 1 220px', width: 'auto', minWidth: 0 },
          }),
          query ? h(Button, { variant: 'ghost', onClick: () => setQuery(''), style: { padding: '4px 8px', fontSize: 12 } }, '清除') : null,
        ),
      ),
      extractNote ? h(Note, { tone: extractNote.tone }, extractNote.text) : null,
    ),
    error ? h(ErrorNote, { message: '知识图谱加载失败：' + error, onRetry: () => { void load(true) } }) : null,
    graph === null && error === null
      ? h(Hint, null, '正在读取知识图谱…')
      : isEmpty
        ? h(Hint, null,
            h('div', { style: { fontSize: 13.5, fontWeight: 600, color: T.text, marginBottom: 4 } }, '知识图谱还是空的'),
            '老师在教学中记录下来的命题与推理链会出现在这里。也可以点击上方的「立即从本会话提取」，让老师现在就从本会话中整理知识。',
          )
        : graph !== null
          ? h(React.Fragment, null,
              h('section', null,
                h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
                  h('h4', { style: subTitle }, '命题'),
                  h(Badge, { tone: 'neutral' }, needle ? shownNodes.length + ' / ' + allNodes.length : String(allNodes.length)),
                ),
                shownNodes.length === 0
                  ? h('div', { style: smallText }, needle ? '没有匹配搜索的命题。' : '还没有命题。')
                  : h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 10 } },
                      shownNodes.map((node, index) => h(GraphNodeCard, { key: (node.id || 'node') + ':' + index, node, sourceLabels })),
                    ),
              ),
              allChains.length > 0
                ? h('section', null,
                    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
                      h('h4', { style: subTitle }, '推理链'),
                      h(Badge, { tone: 'neutral' }, needle ? shownChains.length + ' / ' + allChains.length : String(allChains.length)),
                    ),
                    shownChains.length === 0
                      ? h('div', { style: smallText }, needle ? '没有匹配搜索的推理链。' : '还没有推理链。')
                      : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                          shownChains.map((chain, index) => h(ChainCard, { key: (chain.id || 'chain') + ':' + index, chain })),
                        ),
                  )
                : null,
              allSources.length > 0
                ? h('section', null,
                    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 } },
                      h('h4', { style: subTitle }, '来源'),
                      h(Badge, { tone: 'neutral' }, String(allSources.length)),
                    ),
                    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 200, overflow: 'auto' } },
                      allSources.map((source, index) => h(SourceRow, { key: (source.id || 'source') + ':' + index, source })),
                    ),
                  )
                : null,
              needle && shownNodes.length === 0 && shownChains.length === 0
                ? h(Hint, null, '没有匹配「' + query.trim() + '」的命题或推理链。')
                : null,
            )
          : null,
  )
}

