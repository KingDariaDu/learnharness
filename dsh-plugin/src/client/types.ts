/** Learner-facing data shapes returned by the LearnHarness host API. */

export type Mode = 'learn' | 'practice'
export type Phase = 'probe' | 'plan' | 'teach' | 'practice'

export interface PublicOption {
  label: string
  value: string
  description?: string
}

export interface PublicQuestion {
  id: string
  kind: 'quiz' | 'explain' | 'ask'
  questionType?: string
  question: string
  context?: string
  mode: 'single-select' | 'multi-select' | 'text' | string
  options?: PublicOption[]
  optionOrder?: Record<string, number>
  createdAt?: string
}

export interface PendingQuestion {
  callId: string
  tool: string
  questionId: string
  askedAt: string
  question: PublicQuestion
}

export interface AnswerItem {
  label: string
  value?: string
  index: number
}

export interface AnswerRecord {
  kind: string
  tool?: string
  questionType?: string
  questionText?: string
  options?: Array<{ index: number; label: string }>
  optionOrder?: Record<string, number>
  dontKnow?: boolean
  answers?: AnswerItem[]
  other?: string
  text?: string
  thinking?: string
  note?: string
  readingThinking?: string
  confidence?: number
  correct?: boolean
  correctIndices?: number[]
  explanation?: string
  committed?: string
  dismissed?: boolean
  answeredAt?: string
}

export interface QuestionRecord {
  callId: string
  questionId: string
  tool: string
  askedAt: string
  question: PublicQuestion
  answer?: AnswerRecord
  answeredAt?: string
}

export interface PlanNode {
  id: string
  title: string
}

export interface PlanEdge {
  from: string
  to: string
}

export interface Plan {
  nodes: PlanNode[]
  edges: PlanEdge[]
  version?: number
}

export interface Settings {
  answerPlacement?: 'sidebar' | 'inline' | string
  quizMechanics?: 'choice' | 'free' | string
  graphTools?: boolean
  autoExtract?: boolean
  promptOverrides?: Record<string, boolean>
}

export interface PracticeAttempt {
  at?: string
  text: string
}

export interface PracticeProblem {
  id?: string
  statement: string
  mode?: string
  target?: string[]
  createdAt?: string
}

export interface PracticeActive {
  problem: PracticeProblem
  attempts?: PracticeAttempt[]
}

export interface PracticeConclusion {
  at?: string
  problemId?: string
  outcome?: string
  verdict?: string
  rung?: string | null
  missClass?: string | null
  retest?: boolean
  statement?: string
  modelSolution?: string
  attempts?: PracticeAttempt[]
  dismissed?: boolean
}

export interface PracticeState {
  active?: PracticeActive | null
  concluded?: PracticeConclusion[]
}

export interface Artifact {
  id: string
  kind: string
  title?: string
  brief?: string
  createdAt?: string
}

export interface SessionState {
  sessionId?: string
  mode?: Mode | string
  phase?: Phase | string
  title?: string
  goal?: string
  probeAssessment?: unknown
  plan?: Plan | null
  practice?: PracticeState
  settings?: Settings
  pending?: PendingQuestion | null
  questions?: QuestionRecord[]
  artifacts?: Artifact[]
  updatedAt?: string
  createdAt?: string
}

export interface GraphNode {
  id: string
  name?: string
  statement?: string
  aliases?: string[]
  createdAt?: string
  sources?: string[]
}

export interface GraphChain {
  id?: string
  premises?: string[]
  conclusion?: string
  premiseNames?: string[]
  conclusionName?: string
}

export interface GraphEdge {
  from?: string
  to?: string
  chainId?: string
}

export interface GraphSource {
  id: string
  label?: string
  kind?: string
  filePath?: string
  addedAt?: string
  updatedAt?: string
}

export interface GraphStats {
  propositions?: number
  chains?: number
  sources?: number
  updatedAt?: string
}

export interface GraphView {
  nodes?: GraphNode[]
  chains?: GraphChain[]
  edges?: GraphEdge[]
  sources?: GraphSource[]
  stats?: GraphStats
}

export interface PromptSegment {
  key: string
  phase?: string
  default?: string
  override?: string
  enabled?: boolean
  overrideExists?: boolean
  effective?: string
}

export interface SubmitAnswerInput {
  callId: string
  values?: string[]
  other?: string
  text?: string
  thinking?: string
  readingThinking?: string
  confidence?: number
  dontKnow?: boolean
  dismissed?: boolean
}

export interface SettingsPatch {
  answerPlacement?: 'sidebar' | 'inline'
  quizMechanics?: 'choice' | 'free'
  graphTools?: boolean
  autoExtract?: boolean
}

export interface StateResponse {
  ok: true
  state?: SessionState | null
}

export interface AnswerResponse {
  ok: true
  answer?: AnswerRecord
  woken?: boolean
}

export interface SettingsResponse {
  ok: true
  state?: SessionState
}

export interface PracticeSubmitResponse {
  ok: true
  woken?: boolean
  error?: string
  state?: SessionState
}

export interface PracticeDismissResponse {
  ok: true
  woken?: boolean
  error?: string
  state?: SessionState
}

export interface GraphResponse {
  ok: true
  graph?: GraphView
}

export interface ExtractResponse {
  ok: true
  summary?: unknown
  graph?: GraphView
  error?: string
  [key: string]: unknown
}

export interface PromptsResponse {
  ok: true
  segments?: PromptSegment[]
}
