/** Per-session settings: answer placement, quiz mechanics, graph tools, auto extraction, prompt override status. */
import { React, h } from './runtime'
import type { ChangeEvent, CSSProperties } from 'react'
import { errorMessage, saveSettings } from './api'
import { useSessionState } from './state-store'
import type { Settings, SettingsPatch } from './types'
import { Badge, Hint, MONO, Note, T, cardStyle, sectionTitle } from './ui'

const MECHANICS: Array<{ value: 'choice' | 'free'; title: string; description: string }> = [
  { value: 'choice', title: '选择题', description: '老师用选择题检查理解，作答时选择选项并给出信心。' },
  { value: 'free', title: '自由回忆', description: '老师让你用自己的话解释，训练主动回忆。' },
]

const PLACEMENTS: Array<{ value: 'sidebar' | 'inline'; title: string; description: string }> = [
  { value: 'sidebar', title: '侧边作答', description: '题目显示在右侧边栏「答题记录」页签顶部，阅读对话的同时即可作答；有新题时会自动展开侧栏。' },
  { value: 'inline', title: '会话内作答', description: '题目显示在输入框上方的作答卡片中，提交后结果仍在对话原位展示。' },
]

const dividerStyle: CSSProperties = { height: 1, background: T.borderSoft }
const optionTitleStyle: CSSProperties = { fontSize: 13.5, fontWeight: 600, color: T.text, lineHeight: 1.5 }
const optionDescStyle: CSSProperties = { fontSize: 12, color: T.text2, lineHeight: 1.55 }

function CheckRow(props: {
  id: string
  checked: boolean
  disabled: boolean
  title: string
  code: string
  description: string
  onChange: (checked: boolean) => void
}) {
  return h('label', {
    htmlFor: props.id,
    style: {
      display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px', borderRadius: 8,
      border: '1px solid ' + T.borderSoft, background: T.base,
      cursor: props.disabled ? 'not-allowed' : 'pointer', opacity: props.disabled ? 0.75 : 1,
    },
  },
    h('input', {
      id: props.id, type: 'checkbox', checked: props.checked, disabled: props.disabled,
      onChange: (event: ChangeEvent<HTMLInputElement>) => props.onChange(event.target.checked),
      style: { margin: '2px 0 0', accentColor: T.accent, flex: '0 0 auto' },
    }),
    h('span', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } },
      h('span', { style: optionTitleStyle },
        props.title,
        h('span', { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, props.code),
      ),
      h('span', { style: optionDescStyle }, props.description),
    ),
  )
}

export function SettingsPanel(props: { sessionId?: string }) {
  const sessionId = typeof props.sessionId === 'string' ? props.sessionId : ''
  const { snapshot, store } = useSessionState(sessionId)
  const state = snapshot.state
  const settings: Settings = state && state.settings && typeof state.settings === 'object' ? state.settings : {}
  const placement: 'sidebar' | 'inline' = settings.answerPlacement === 'inline' ? 'inline' : 'sidebar'
  const mechanics: 'choice' | 'free' = settings.quizMechanics === 'free' ? 'free' : 'choice'
  const graphTools = settings.graphTools !== false
  const autoExtract = settings.autoExtract !== false
  const overrides = settings.promptOverrides && typeof settings.promptOverrides === 'object' ? settings.promptOverrides : {}
  const overrideKeys = Object.keys(overrides)
  const [saving, setSaving] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const mounted = React.useRef(true)
  const uid = React.useId()

  React.useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  async function patch(update: SettingsPatch, label: string): Promise<void> {
    if (!sessionId || saving) return
    setSaving(label)
    setNotice(null)
    try {
      const response = await saveSettings(sessionId, update)
      if (!mounted.current) return
      if (response.state && store) store.applyState(response.state)
      if (store) await store.refresh()
      if (mounted.current) setNotice({ tone: 'success', text: '已保存：' + label })
    } catch (caught) {
      if (mounted.current) setNotice({ tone: 'error', text: '保存失败：' + errorMessage(caught) })
    } finally {
      if (mounted.current) setSaving(null)
    }
  }

  if (!state) {
    return h(Hint, null, '正在加载设置…')
  }

  const locked = saving !== null

  return h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 } },
    h('div', { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 } },
      h('h3', { style: sectionTitle }, '设置'),
      saving ? h('span', { role: 'status', style: { fontSize: 12, color: T.text3 } }, '保存中…') : null,
    ),
    notice ? h(Note, { tone: notice.tone }, notice.text) : null,
    h('div', { style: { ...cardStyle, display: 'flex', flexDirection: 'column', gap: 12 } },
      h('fieldset', { style: { border: 'none', padding: 0, margin: 0, minWidth: 0 } },
        h('legend', { style: { padding: 0, fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 6 } }, '作答区位置（answerPlacement）'),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          PLACEMENTS.map((option) => {
            const checked = placement === option.value
            return h('label', {
              key: option.value,
              style: {
                display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px', borderRadius: 8,
                border: '1px solid ' + (checked ? T.accent : T.borderSoft),
                background: checked ? T.ghostActive : T.base,
                cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.75 : 1,
              },
            },
              h('input', {
                type: 'radio', name: uid + '-placement', value: option.value, checked, disabled: locked,
                onChange: () => { if (!checked && !saving) void patch({ answerPlacement: option.value }, '作答区位置：' + option.title) },
                style: { margin: '2px 0 0', accentColor: T.accent, flex: '0 0 auto' },
              }),
              h('span', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } },
                h('span', { style: optionTitleStyle }, option.title, h('span', { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, option.value)),
                h('span', { style: optionDescStyle }, option.description),
              ),
            )
          }),
        ),
      ),
      h('div', { style: dividerStyle }),
      h('fieldset', { style: { border: 'none', padding: 0, margin: 0, minWidth: 0 } },
        h('legend', { style: { padding: 0, fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 6 } }, '测验方式（quizMechanics）'),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
          MECHANICS.map((option) => {
            const checked = mechanics === option.value
            return h('label', {
              key: option.value,
              style: {
                display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 10px', borderRadius: 8,
                border: '1px solid ' + (checked ? T.accent : T.borderSoft),
                background: checked ? T.ghostActive : T.base,
                cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.75 : 1,
              },
            },
              h('input', {
                type: 'radio', name: uid + '-mechanics', value: option.value, checked, disabled: locked,
                onChange: () => { if (!checked && !saving) void patch({ quizMechanics: option.value }, '测验方式：' + option.title) },
                style: { margin: '2px 0 0', accentColor: T.accent, flex: '0 0 auto' },
              }),
              h('span', { style: { display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 } },
                h('span', { style: optionTitleStyle }, option.title, h('span', { style: { marginLeft: 6, fontFamily: MONO, fontSize: 11, fontWeight: 400, color: T.text3 } }, option.value)),
                h('span', { style: optionDescStyle }, option.description),
              ),
            )
          }),
        ),
      ),
      h('div', { style: dividerStyle }),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
        h('div', { style: { fontSize: 13, fontWeight: 650, color: T.text } }, '教学工具与提取'),
        h(CheckRow, {
          id: uid + '-autox', checked: autoExtract, disabled: locked, title: '自动提取知识', code: 'autoExtract',
          description: '每轮教学后自动从对话中提取命题与推理链，写入知识图谱。',
          onChange: (checked: boolean) => { if (!saving) void patch({ autoExtract: checked }, '自动提取知识：' + (checked ? '开' : '关')) },
        }),
        h(CheckRow, {
          id: uid + '-graph', checked: graphTools, disabled: locked, title: '知识图谱工具', code: 'graphTools',
          description: '允许老师在教学中使用知识图谱工具（查询与记录命题）。关闭后仍会显示已有图谱。',
          onChange: (checked: boolean) => { if (!saving) void patch({ graphTools: checked }, '知识图谱工具：' + (checked ? '开' : '关')) },
        }),
      ),
      h('div', { style: dividerStyle }),
      h('div', null,
        h('div', { style: { fontSize: 13, fontWeight: 650, color: T.text, marginBottom: 4 } }, '提示词覆盖状态（promptOverrides）'),
        overrideKeys.length === 0
          ? h('div', { style: { fontSize: 12, color: T.text3, lineHeight: 1.55 } }, '暂无已记录的自定义提示词开关。可在「提示词」标签页中逐项编辑或启停。')
          : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 4 } },
              overrideKeys.map((key) => h('div', {
                key,
                style: {
                  display: 'flex', alignItems: 'center', gap: 6, padding: '4px 8px', borderRadius: 6,
                  background: T.base, border: '1px solid ' + T.borderSoft, minWidth: 0,
                },
              },
                h('span', { style: { fontFamily: MONO, fontSize: 11.5, color: T.text, wordBreak: 'break-all', flex: '1 1 auto' } }, key),
                h(Badge, { tone: overrides[key] ? 'success' : 'neutral' }, overrides[key] ? '自定义启用' : '自定义关闭'),
              )),
            ),
        h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.5, marginTop: 4 } }, '在「提示词」标签页中逐项开关；这里只显示设置中的状态。'),
      ),
    ),
    h('div', { style: { fontSize: 11.5, color: T.text3, lineHeight: 1.55 } }, '设置修改后立即生效，并只作用于当前 LearnHarness 会话。'),
  )
}
