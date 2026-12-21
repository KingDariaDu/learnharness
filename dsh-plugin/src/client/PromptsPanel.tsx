/** Prompt customisation for the current session: grouped list, default text, override editor. */
import { React, h } from './runtime'
import type { ChangeEvent, CSSProperties } from 'react'
import { errorMessage, fetchPrompts, savePrompt } from './api'
import { useSessionState } from './state-store'
import type { PromptSegment } from './types'
import { Badge, Button, ErrorNote, Hint, MONO, Note, T, labelStyle, sectionTitle, textareaStyle } from './ui'

const PHASE_ORDER = ['prober', 'teacher', 'practice']
const PHASE_LABELS: Record<string, string> = {
  prober: '探底阶段提示词',
  teacher: '教学阶段提示词',
  practice: '练习阶段提示词',
}

function phaseGroupLabel(phase: string): string {
  return PHASE_LABELS[phase] ?? (phase || '其他提示词')
}

function hasOverrideText(segment: PromptSegment | null | undefined): boolean {
  if (!segment) return false
  return segment.overrideExists === true || (typeof segment.override === 'string' && segment.override.length > 0)
}

function textFor(segments: PromptSegment[], key: string | null): string {
  if (!key) return ''
  const segment = segments.find((item) => item.key === key)
  if (!segment) return ''
  return typeof segment.override === 'string' ? segment.override : (typeof segment.default === 'string' ? segment.default : '')
}

function normalizeSegments(input: unknown): PromptSegment[] {
  if (!Array.isArray(input)) return []
  return input.filter((item): item is PromptSegment => !!item && typeof item === 'object' && typeof (item as PromptSegment).key === 'string')
}

export function PromptsPanel(props: { sessionId?: string; active?: boolean }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const active = props.active !== false
  const { store } = useSessionState(sessionId)
  const [segments, setSegments] = React.useState<PromptSegment[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null)
  const [editorFor, setEditorFor] = React.useState<string | null>(null)
  const [editorText, setEditorText] = React.useState('')
  const [busy, setBusy] = React.useState<'save' | 'reset' | 'toggle' | null>(null)
  const [notice, setNotice] = React.useState<{ tone: 'success' | 'error' | 'info'; text: string } | null>(null)
  const mounted = React.useRef(true)
  const loadedOnce = React.useRef(false)
  const selectedRef = React.useRef<string | null>(null)
  const uid = React.useId()
  selectedRef.current = selectedKey

  React.useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const applySegments = React.useCallback((input: unknown, preferredKey?: string | null): void => {
    const list = normalizeSegments(input)
    setSegments(list)
    setLoadError(null)
    const wanted = preferredKey !== undefined ? preferredKey : selectedRef.current
    const chosen = wanted && list.some((item) => item.key === wanted) ? wanted : (list[0]?.key ?? null)
    setSelectedKey(chosen)
    setEditorFor(chosen)
    setEditorText(textFor(list, chosen))
  }, [])

  async function load(manual: boolean): Promise<void> {
    if (!sessionId) return
    setLoading(true)
    try {
      const list = normalizeSegments(await fetchPrompts(sessionId))
      if (!mounted.current) return
      applySegments(list)
      if (manual) setNotice(null)
    } catch (caught) {
      if (mounted.current) setLoadError(errorMessage(caught))
    } finally {
      if (mounted.current) setLoading(false)
    }
  }

  React.useEffect(() => {
    if (!active || loadedOnce.current) return
    loadedOnce.current = true
    void load(true)
  }, [active])

  const selected = segments && selectedKey ? (segments.find((item) => item.key === selectedKey) ?? null) : null
  const defaultText = selected && typeof selected.default === 'string' ? selected.default : ''
  const baseEditorText = selected
    ? (typeof selected.override === 'string' ? selected.override : defaultText)
    : ''
  const dirty = !!selected && editorFor === selected.key && editorText !== baseEditorText
  const selectedOverride = hasOverrideText(selected)

  function selectSegment(segment: PromptSegment): void {
    if (busy || segment.key === selectedKey) return
    setSelectedKey(segment.key)
    setEditorFor(segment.key)
    setEditorText(textFor(segments ?? [], segment.key))
    setNotice(null)
  }

  async function save(): Promise<void> {
    if (!sessionId || !selected || busy) return
    if (!editorText.trim()) { setNotice({ tone: 'error', text: '自定义提示词不能为空。' }); return }
    const key = selected.key
    setBusy('save')
    setNotice(null)
    try {
      const response = await savePrompt(sessionId, { key, text: editorText, enabled: true })
      if (!mounted.current) return
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, key)
      else void load(false)
      setNotice({ tone: 'success', text: '已保存并启用自定义提示词：' + key })
      if (store) void store.refresh()
    } catch (caught) {
      if (mounted.current) setNotice({ tone: 'error', text: '保存失败：' + errorMessage(caught) })
    } finally {
      if (mounted.current) setBusy(null)
    }
  }

  async function reset(): Promise<void> {
    if (!sessionId || !selected || busy) return
    const key = selected.key
    setBusy('reset')
    setNotice(null)
    try {
      const response = await savePrompt(sessionId, { key, reset: true })
      if (!mounted.current) return
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, key)
      else void load(false)
      setNotice({ tone: 'success', text: '已恢复默认提示词：' + key })
      if (store) void store.refresh()
    } catch (caught) {
      if (mounted.current) setNotice({ tone: 'error', text: '恢复默认失败：' + errorMessage(caught) })
    } finally {
      if (mounted.current) setBusy(null)
    }
  }

  async function toggleEnabled(segment: PromptSegment, next: boolean): Promise<void> {
    if (!sessionId || busy) return
    if (next && !hasOverrideText(segment)) {
      setNotice({ tone: 'info', text: '这个提示词还没有自定义文本：请先编辑并保存，保存后会自动启用。' })
      return
    }
    const key = segment.key
    setBusy('toggle')
    setNotice(null)
    try {
      const response = await savePrompt(sessionId, { key, enabled: next })
      if (!mounted.current) return
      if (Array.isArray(response.segments) && response.segments.length > 0) applySegments(response.segments, selectedRef.current)
      else void load(false)
      setNotice({ tone: 'success', text: (next ? '已启用自定义提示词：' : '已改用默认提示词：') + key })
      if (store) void store.refresh()
    } catch (caught) {
      if (mounted.current) setNotice({ tone: 'error', text: '切换失败：' + errorMessage(caught) })
    } finally {
      if (mounted.current) setBusy(null)
    }
  }

  const list = segments ?? []
  const byPhase = new Map<string, PromptSegment[]>()
  for (const segment of list) {
    const phase = typeof segment.phase === 'string' && segment.phase ? segment.phase : 'other'
    const existing = byPhase.get(phase)
    if (existing) existing.push(segment)
    else byPhase.set(phase, [segment])
  }
  const phases = Array.from(byPhase.keys()).sort((a, b) => {
    const ia = PHASE_ORDER.indexOf(a)
    const ib = PHASE_ORDER.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
  })

  const listColumn = h('div', { style: { flex: '1 1 280px', minWidth: 0, maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 10 } },
    phases.map((phase) => h('div', { key: phase },
      h('div', { style: { fontSize: 11.5, fontWeight: 600, color: T.text3, marginBottom: 4, paddingLeft: 2 } }, phaseGroupLabel(phase)),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
        (byPhase.get(phase) ?? []).map((segment) => {
          const isSelected = selectedKey === segment.key
          const override = hasOverrideText(segment)
          const enabled = segment.enabled === true
          const toggleDisabled = busy !== null || (!override && !enabled)
          const switchHint = !override && !enabled
            ? '先保存自定义文本后才能启用'
            : (enabled ? '关闭后使用默认提示词（自定义文本会保留）' : '启用已保存的自定义文本')
          return h('div', {
            key: segment.key,
            style: {
              display: 'flex', alignItems: 'center', gap: 6, padding: '4px 6px 4px 0', borderRadius: 8,
              border: '1px solid ' + (isSelected ? T.accent : T.borderSoft),
              background: isSelected ? T.ghostActive : T.card, minWidth: 0,
            },
          },
            h('button', {
              type: 'button', onClick: () => selectSegment(segment), 'aria-pressed': isSelected, title: segment.key,
              style: {
                flex: '1 1 auto', minWidth: 0, textAlign: 'left', padding: '4px 6px', border: 'none',
                background: 'transparent', color: 'inherit', cursor: busy ? 'default' : 'pointer',
                font: 'inherit', borderRadius: 6,
              },
            },
              h('span', { style: { display: 'block', fontFamily: MONO, fontSize: 11.5, lineHeight: 1.5, color: T.text, wordBreak: 'break-all' } }, segment.key),
              h('span', { style: { display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 } },
                h(Badge, { tone: enabled ? 'success' : 'neutral' }, enabled ? '已启用' : '使用默认'),
                override ? h(Badge, { tone: 'info' }, '自定义') : null,
              ),
            ),
            h('button', {
              type: 'button', role: 'switch', 'aria-checked': enabled, 'aria-label': '启用自定义：' + segment.key,
              disabled: toggleDisabled, title: switchHint, onClick: () => { void toggleEnabled(segment, !enabled) },
              style: {
                flex: '0 0 auto', width: 34, height: 18, borderRadius: 999,
                border: '1px solid ' + (enabled ? T.accentFill : T.border),
                background: enabled ? T.accentFill : 'transparent', position: 'relative', padding: 0,
                cursor: toggleDisabled ? 'not-allowed' : 'pointer', opacity: toggleDisabled ? 0.5 : 1,
              },
            },
              h('span', {
                'aria-hidden': true,
                style: {
                  position: 'absolute', top: 1, left: enabled ? 17 : 1, width: 14, height: 14, borderRadius: '50%',
                  background: enabled ? T.onAccent : T.text3, transition: 'left 120ms ease',
                },
              }),
            ),
          )
        }),
      ),
    )),
  )

  const editorColumn = h('div', { style: { flex: '2 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 } },
    selected
      ? h(React.Fragment, null,
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
            h('span', { style: { fontFamily: MONO, fontSize: 12, fontWeight: 600, color: T.text, wordBreak: 'break-all' } }, selected.key),
            h(Badge, { tone: selected.enabled ? 'success' : 'neutral' }, selected.enabled ? '已启用自定义' : '当前使用默认'),
            selectedOverride ? h(Badge, { tone: 'info' }, '已有自定义文本') : null,
            dirty ? h(Badge, { tone: 'warn' }, '有未保存修改') : null,
          ),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
            h('div', { style: { fontSize: 11.5, fontWeight: 600, color: T.text2 } }, '默认文本'),
            h('pre', {
              style: {
                margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: MONO, fontSize: 11.5,
                lineHeight: 1.6, color: T.text2, background: T.codeBg, border: '1px solid ' + T.borderSoft,
                borderRadius: 8, padding: '8px 10px', maxHeight: 200, overflow: 'auto',
              },
            }, defaultText || '（默认文本为空）'),
          ),
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 } },
            h('label', { htmlFor: uid + '-prompt-editor', style: labelStyle }, '自定义文本'),
            h('textarea', {
              id: uid + '-prompt-editor', value: editorText, disabled: busy !== null, rows: 12, spellCheck: false,
              onChange: (event: ChangeEvent<HTMLTextAreaElement>) => {
                setEditorText(event.target.value)
                if (notice && notice.tone === 'error') setNotice(null)
              },
              style: { ...textareaStyle, minHeight: 240, maxHeight: '55vh', fontFamily: MONO, fontSize: 12, lineHeight: 1.6 },
            }),
            h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5 } }, '初值为已有自定义文本；没有自定义时初值为默认文本。'),
          ),
          h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
            h(Button, {
              variant: 'primary', disabled: busy !== null || (!dirty && selected.enabled === true),
              onClick: () => { void save() },
            }, busy === 'save' ? '保存中…' : '保存并启用'),
            h(Button, {
              variant: 'secondary', disabled: busy !== null || !selectedOverride,
              onClick: () => { void reset() },
            }, busy === 'reset' ? '正在恢复…' : '恢复默认'),
          ),
          h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55 } },
            selected.enabled
              ? '当前生效：' + (selectedOverride ? '自定义文本' : '默认文本（尚无自定义文本，请保存）')
              : '当前生效：默认文本。' + (selectedOverride ? '自定义文本已保存但未启用，可在清单中用开关重新启用。' : ''),
          ),
        )
      : h(Hint, null, '从左侧选择一个提示词片段以查看和编辑。'),
  )

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 } },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('div', { style: { flex: '1 1 260px', minWidth: 0 } },
        h('h3', { style: sectionTitle }, '提示词自定义'),
        h('div', { style: { fontSize: 12, color: T.text3, lineHeight: 1.55, marginTop: 2 } },
          '这里的修改只影响当前 LearnHarness 会话的老师提示词。默认文本保持不变；保存会写入自定义副本并自动启用。'),
      ),
      h(Button, { variant: 'secondary', disabled: loading, onClick: () => { void load(true) } }, loading ? '刷新中…' : '刷新'),
    ),
    notice ? h(Note, { tone: notice.tone }, notice.text) : null,
    loadError ? h(ErrorNote, { message: '提示词加载失败：' + loadError, onRetry: () => { void load(true) } }) : null,
    segments === null
      ? h(Hint, null, '正在读取提示词…')
      : list.length === 0
        ? h(Hint, null, '这个会话没有可自定义的提示词片段。')
        : h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start', minWidth: 0 } }, listColumn, editorColumn),
  )
}
