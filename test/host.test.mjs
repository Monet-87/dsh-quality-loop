import test from 'node:test'
import assert from 'node:assert/strict'

import { apply } from '../index.js'
import { buildGuide, reviewTool } from '../engine.js'
import { QUALITY_CHECK_TOOL_NAME } from '../verify.js'

/**
 * Minimal, dependency-free model of the rc.4 Host contracts this plugin uses:
 * Cordis-like effect/on disposal, synchronous tools.results, waterfall
 * agent/pre-step, scoped per-agent tools, pending next-step inbox input, and
 * runtime session/event model selection. It is intentionally not a general
 * DSH runtime; it gives each Agent an object identity and a scoped tool layer
 * so cross-agent/global registration leaks fail the assertions below.
 */
class EventBus {
  constructor() {
    this.listeners = new Map()
  }

  on(event, fn) {
    let set = this.listeners.get(event)
    if (!set) {
      set = new Set()
      this.listeners.set(event, set)
    }
    set.add(fn)
    let active = true
    return () => {
      if (!active) return
      active = false
      set.delete(fn)
      if (set.size === 0 && this.listeners.get(event) === set) this.listeners.delete(event)
    }
  }

  count(event) {
    return this.listeners.get(event)?.size ?? 0
  }

  emit(event, ...args) {
    const set = this.listeners.get(event)
    if (!set) return
    for (const fn of [...set]) fn(...args)
  }

  async emitAsync(event, ...args) {
    const set = this.listeners.get(event)
    if (!set) return
    for (const fn of [...set]) await fn(...args)
  }

  async waterfall(event, payload, baseNext) {
    const fns = [...(this.listeners.get(event) ?? [])]
    let index = -1
    const next = async () => {
      index += 1
      if (index >= fns.length) return baseNext()
      return fns[index](payload, next)
    }
    return next()
  }
}

/** Scoped tool layers plus an unscoped/global view that never receives agent tools. */
class FakeTools {
  constructor(bus) {
    this.bus = bus
    this.global = new Map()
    this.scopes = new Map()
    this.views = new WeakMap()
    this.registerCalls = 0
  }

  forAgent(agent) {
    const cached = this.views.get(agent)
    if (cached) return cached
    const view = {
      register: tool => this.registerFor(agent, tool),
      get: name => this.getFor(agent, name),
      getAll: () => this.getAllFor(agent),
    }
    this.views.set(agent, view)
    return view
  }

  registerFor(agent, tool) {
    if (!tool || typeof tool !== 'object' || typeof tool.name !== 'string') {
      throw new TypeError('tools.register requires a ToolDefinition')
    }
    this.registerCalls += 1
    let scope = this.scopes.get(agent)
    if (!scope) {
      scope = new Map()
      this.scopes.set(agent, scope)
    }
    if (this.global.has(tool.name) || scope.has(tool.name)) {
      throw new Error(`tool "${tool.name}" is already registered in this scope`)
    }
    const record = { tool, agent, active: true }
    scope.set(tool.name, record)
    this.bus.emit('tools/change')
    let active = true
    return () => {
      if (!active) return
      active = false
      record.active = false
      if (scope.get(tool.name) === record) scope.delete(tool.name)
      this.bus.emit('tools/change')
    }
  }

  getAllFor(agent) {
    const result = [...this.global.values()]
    const scope = this.scopes.get(agent)
    if (scope) {
      for (const record of scope.values()) if (record.active) result.push(record.tool)
    }
    return result
  }

  getFor(agent, name) {
    return this.getAllFor(agent).find(tool => tool.name === name)
  }

  // Read-only alias used by assertions; matches the service lookup shape.
  getForAgent(agent, name) {
    return this.getFor(agent, name)
  }

  namesFor(agent) {
    return this.getAllFor(agent).map(tool => tool.name)
  }

  globalNames() {
    return [...this.global.keys()]
  }

  clearAgent(agent) {
    const scope = this.scopes.get(agent)
    if (!scope) return
    for (const record of scope.values()) record.active = false
    scope.clear()
    this.scopes.delete(agent)
  }
}

/**
 * Create an isolated fake Host. Every `test()` below gets a fresh bus,
 * warning log, agent registry, and scoped tools registry.
 */
function createHarness() {
  const bus = new EventBus()
  const warnings = []
  const agents = new Map()
  const rootEffects = new Set()
  const tools = new FakeTools(bus)
  let rootClosed = false
  let agentSeq = 0
  let messageSeq = 0
  let eventSeq = 0

  const rootCtx = {
    logger: {
      warn(message) {
        warnings.push(String(message))
      },
    },
    on(event, fn) {
      if (rootClosed) throw new Error('root context is disposed')
      return bus.on(event, fn)
    },
    effect(fn) {
      if (rootClosed) throw new Error('root context is disposed')
      const cleanup = fn()
      let active = true
      const dispose = () => {
        if (!active) return
        active = false
        rootEffects.delete(dispose)
        if (typeof cleanup === 'function') return cleanup()
      }
      rootEffects.add(dispose)
      return dispose
    },
    agents: {
      list: () => [...agents.values()],
      get: id => agents.get(id),
    },
  }

  function userMessage(text, id = `user-${++messageSeq}`) {
    const block = Object.freeze({ type: 'text', text })
    return Object.freeze({
      id,
      role: 'user',
      content: Object.freeze([block]),
      source: Object.freeze({ kind: 'user' }),
    })
  }

  async function createAgent(options = {}) {
    const id = options.id ?? `agent-${++agentSeq}`
    const route = options.route === undefined
      ? { provider: 'deepseek-account', model: 'deepseek-chat' }
      : options.route
    const initialRoute = route === null ? undefined : { ...route }
    let currentRoute = initialRoute ? { ...initialRoute } : undefined
    let requested = options.requestConfig === undefined
      ? (initialRoute ? { ...initialRoute } : undefined)
      : options.requestConfig === null ? undefined : { ...options.requestConfig }

    const agent = {
      id,
      options: { ...(initialRoute ?? {}), ...(options.options ?? {}) },
      status: 'idle',
      injected: [],
      followups: 0,
      steers: 0,
      _pending: new Map(),
      _ctxEffects: new Set(),
      _disposed: false,
    }

    agent.session = {
      id,
      header: { id, ...(options.header ?? {}) },
      requestHeader() {
        return requested ? { config: { ...requested } } : undefined
      },
    }
    agent._setRequestConfig = config => {
      requested = config ? { ...config } : undefined
    }

    agent.model = {
      current() {
        return currentRoute ? { ...currentRoute } : undefined
      },
      select(selection) {
        currentRoute = selection ? { ...selection } : undefined
        eventSeq += 1
        // dsh-session-store rejects append re-entry while session/event is
        // being published. Model this so a listener cannot mutate the inbox
        // synchronously from its model/selection observer.
        agent._publishingSessionEvent = true
        try {
          bus.emit('session/event', agent.session, {
            type: 'model/selection',
            data: selection ? { ...selection } : undefined,
            seq: eventSeq,
          })
        } finally {
          agent._publishingSessionEvent = false
        }
      },
    }

    agent.inject = message => {
      agent.injected.push(message)
      agent._pending.set(message.id, message)
      bus.emit('agent/inbox/inserted', { agent, message })
    }
    agent.followup = () => {
      agent.followups += 1
    }
    agent.steer = () => {
      agent.steers += 1
    }
    agent.inbox = {
      get nextStep() {
        return [...agent._pending.values()]
      },
      get nextTurn() {
        return []
      },
      remove(messageId) {
        if (agent._publishingSessionEvent) {
          throw new Error('session append cannot reenter while another append is being published')
        }
        const message = agent._pending.get(messageId)
        if (!message) return false
        agent._pending.delete(messageId)
        bus.emit('agent/inbox/discarded', { agent, message })
        return true
      },
    }

    let ctxClosed = false
    const ctx = {
      on(event, fn) {
        if (ctxClosed) throw new Error('agent context is disposed')
        return bus.on(event, fn)
      },
      effect(fn) {
        if (ctxClosed) throw new Error('agent context is disposed')
        const cleanup = fn()
        let active = true
        const dispose = () => {
          if (!active) return
          active = false
          agent._ctxEffects.delete(dispose)
          if (typeof cleanup === 'function') return cleanup()
        }
        agent._ctxEffects.add(dispose)
        return dispose
      },
      tools: tools.forAgent(agent),
    }
    agent.ctx = ctx

    agent._dispose = () => {
      if (agent._disposed) return
      agent._disposed = true
      agent.status = 'idle'
      // Scoped registrations unwind before agent/disposed, as in AgentLoop.
      for (const dispose of [...agent._ctxEffects]) {
        try {
          dispose()
        } catch {
          // A fake teardown should not hide the assertion under test.
        }
      }
      agent._ctxEffects.clear()
      ctxClosed = true
      agent._pending.clear()
      tools.clearAgent(agent)
      if (agents.get(id) === agent) agents.delete(id)
      bus.emit('agent/disposed', { agent })
    }

    agents.set(id, agent)
    await bus.emitAsync('agent/created', { agent, source: options.source ?? 'startup' })
    return agent
  }

  function install(config = {}) {
    apply(rootCtx, config)
  }

  function unload() {
    if (rootClosed) return
    rootClosed = true
    for (const dispose of [...rootEffects]) {
      try {
        dispose()
      } catch {
        // Test cleanup must continue through every effect.
      }
    }
    rootEffects.clear()
  }

  function insertUser(agent, text, id) {
    const message = userMessage(text, id)
    bus.emit('agent/inbox/inserted', { agent, message })
    return message
  }

  async function preStep(agent, options = {}) {
    const { messages = [], turn = 1, step = 1 } = options
    const hasSelection = Object.prototype.hasOwnProperty.call(options, 'selection')
    const selection = hasSelection ? options.selection : agent.model.current()
    if (agent.status !== 'running') agent.status = 'running'

    // The real loop claims next-step input before proposing a step. Let the
    // host observe the same claimed/discarded events and pending behavior.
    const pending = [...agent._pending.values()]
    if (pending.length > 0) {
      agent._pending.clear()
      for (const message of pending) bus.emit('agent/inbox/claimed', { agent, message, turn })
    }
    const claimed = [...pending, ...messages]
    const payload = {
      agent,
      messages: claimed,
      turn,
      step,
      signal: new AbortController().signal,
      modelSelection: selection,
    }
    const decision = await bus.waterfall('agent/pre-step', payload, async () => ({
      kind: 'enter',
      messages: [...claimed],
      startsRequestSeries: true,
    }))
    return { decision, payload }
  }

  function toolExecution(agent, name, options = {}) {
    const exec = {
      agent,
      name,
      arguments: {},
      signal: options.signal ?? new AbortController().signal,
    }
    if (options.parent !== undefined) exec.parent = options.parent
    return exec
  }

  function failTool(agent, name, options = {}) {
    const exec = toolExecution(agent, name, options)
    const hasInfo = Object.prototype.hasOwnProperty.call(options, 'info')
    const info = hasInfo ? options.info : { name: 'ToolError', code: 'E_TOOL' }
    const error = { message: options.message ?? `tool ${name} failed` }
    if (info) error.info = info
    const result = {
      isError: true,
      error,
      content: [{ type: 'text', text: options.message ?? `tool ${name} failed` }],
    }
    bus.emit('tools/result', exec, result)
  }

  function succeedTool(agent, name) {
    const exec = toolExecution(agent, name)
    const result = { isError: false, value: { ok: true }, content: [{ type: 'text', text: 'ok' }] }
    bus.emit('tools/result', exec, result)
  }

  function switchRoute(agent, selection) {
    agent.model.select(selection)
  }

  function setRequestConfig(agent, config) {
    agent._setRequestConfig(config)
  }

  function disposeAgent(agent) {
    agent._dispose()
  }

  async function flush() {
    await new Promise(resolve => setImmediate(resolve))
  }

  return {
    bus,
    warnings,
    tools,
    rootCtx,
    agents,
    userMessage,
    createAgent,
    install,
    unload,
    insertUser,
    preStep,
    failTool,
    succeedTool,
    switchRoute,
    setRequestConfig,
    disposeAgent,
    flush,
  }
}

function guideMessages(decision) {
  return decision.messages.filter(message => message?.source?.kind === 'quality-loop')
}

function expectedGuide(text, mode = 'auto', lessons = []) {
  return buildGuide({ text, mode, lessons })
}

test('default target: DeepSeek main agent gets one guide per real task and a scoped quality_check', async () => {
  const env = createHarness()
  env.install({})
  const agent = await env.createAgent({ id: 'main-deepseek' })

  assert.equal(env.tools.globalNames().includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(agent).includes(QUALITY_CHECK_TOOL_NAME), true)

  // Exercise the registered ToolDefinition itself: it is the real verify.js
  // contract and remains a local, pure call.
  const registered = env.tools.getForAgent(agent, QUALITY_CHECK_TOOL_NAME)
  assert.equal(registered.name, QUALITY_CHECK_TOOL_NAME)
  assert.equal(typeof registered.parameters, 'object')
  const report = await registered.execute({ text: 'abc', rules: [{ type: 'char_count', equals: 3 }] })
  assert.equal(report.status, 'pass')
  assert.equal(report.ok, true)

  const firstText = 'ORIGINAL_TASK_SENTINEL: build a deterministic CSV parser and add focused tests.'
  const first = env.insertUser(agent, firstText)
  const { decision } = await env.preStep(agent, { messages: [first], turn: 1, step: 1 })
  const guides = guideMessages(decision)
  assert.equal(guides.length, 1)
  assert.equal(decision.messages.length, 2)
  assert.equal(decision.startsRequestSeries, true, 'decision fields must be preserved')
  assert.equal(decision.messages[1], first, 'the real user task itself is not rewritten')
  assert.equal(guides[0].role, 'user')
  assert.match(guides[0].id, /^[0-9a-f-]{36}$/i)
  assert.equal(guides[0].source.kind, 'quality-loop')
  assert.equal(guides[0].source.kind === 'user', false, 'injected guidance is not a new real user task')
  const expected = expectedGuide(firstText)
  assert.ok(expected.length > 0)
  assert.equal(guides[0].content[0].text, expected)
  assert.equal(guideMessages(decision)[0].content[0].text.includes('ORIGINAL_TASK_SENTINEL'), false,
    'host must not paste the original task into guidance')
  assert.equal(agent.injected.length, 0, 'the first guide belongs to the admitted step, not a wakeup/inject')

  // Same admitted task presented again is still guided at most once.
  const repeat = await env.preStep(agent, { messages: [first], turn: 1, step: 1 })
  assert.equal(guideMessages(repeat.decision).length, 0)
  assert.equal(repeat.decision.messages.length, 1)

  // A mid-turn human steering message is admitted in the same turn, which
  // has already received its one guide; no second guide or wakeup is added.
  const steer = env.insertUser(agent, 'Also add a regression test for CRLF input.')
  const steered = await env.preStep(agent, { messages: [steer], turn: 1, step: 2 })
  assert.equal(guideMessages(steered.decision).length, 0)
  assert.equal(agent.followups, 0)
  assert.equal(agent.steers, 0)

  // The next ordinary user task is a new turn and gets its own single guide.
  const secondText = 'Add property-based tests for malformed input and empty files.'
  const second = env.insertUser(agent, secondText)
  const next = await env.preStep(agent, { messages: [second], turn: 2, step: 1 })
  const nextGuides = guideMessages(next.decision)
  assert.equal(nextGuides.length, 1)
  assert.equal(nextGuides[0].content[0].text, expectedGuide(secondText))
  assert.equal(next.decision.messages[0], nextGuides[0])
  assert.equal(next.decision.messages[1], second)
})

test('routing: explicit DeepSeek model qualifies, non-DeepSeek/unknown/subagents are untouched', async () => {
  const env = createHarness()
  env.install({})

  const modelOnly = await env.createAgent({
    id: 'other-provider-deepseek-model',
    route: { provider: 'openrouter', model: 'deepseek/deepseek-r1' },
  })
  assert.equal(env.tools.namesFor(modelOnly).includes(QUALITY_CHECK_TOOL_NAME), true)
  const text = 'Explain a deterministic retry strategy and compare tradeoffs.'
  const task = env.insertUser(modelOnly, text)
  const { decision } = await env.preStep(modelOnly, { messages: [task], turn: 1, step: 1 })
  assert.equal(guideMessages(decision).length, 1)
  assert.equal(guideMessages(decision)[0].content[0].text, expectedGuide(text))

  const other = await env.createAgent({
    id: 'non-target',
    route: { provider: 'openai', model: 'gpt-4.1' },
  })
  assert.equal(env.tools.namesFor(other).includes(QUALITY_CHECK_TOOL_NAME), false)
  const otherText = 'Refactor this TypeScript service without changing its API.'
  const otherTask = env.insertUser(other, otherText)
  const otherResult = await env.preStep(other, { messages: [otherTask], turn: 1, step: 1 })
  assert.equal(otherResult.decision.messages.length, 1)
  assert.equal(otherResult.decision.messages[0], otherTask)
  assert.equal(guideMessages(otherResult.decision).length, 0)
  env.failTool(other, 'bash')
  assert.equal(other.injected.length, 0)

  const unknown = await env.createAgent({ id: 'unknown-route', route: null })
  assert.equal(env.tools.namesFor(unknown).includes(QUALITY_CHECK_TOOL_NAME), false)
  const unknownText = 'Summarize this repository.'
  const unknownTask = env.insertUser(unknown, unknownText)
  const unknownResult = await env.preStep(unknown, {
    messages: [unknownTask], turn: 1, step: 1, selection: undefined,
  })
  assert.equal(unknownResult.decision.messages.length, 1)
  assert.equal(guideMessages(unknownResult.decision).length, 0)
  env.failTool(unknown, 'read')
  assert.equal(unknown.injected.length, 0)

  const subagent = await env.createAgent({
    id: 'subagent',
    route: { provider: 'deepseek-account', model: 'deepseek-chat' },
    header: { origin: 'subagent', parentSession: 'main-deepseek', delegationDepth: 1 },
  })
  assert.equal(env.tools.namesFor(subagent).includes(QUALITY_CHECK_TOOL_NAME), false)
  const subTask = env.insertUser(subagent, 'Investigate one module for the parent.')
  const subResult = await env.preStep(subagent, { messages: [subTask], turn: 1, step: 1 })
  assert.equal(subResult.decision.messages.length, 1)
  assert.equal(guideMessages(subResult.decision).length, 0)
  env.failTool(subagent, 'bash')
  assert.equal(subagent.injected.length, 0)

  const runtimeChild = await env.createAgent({
    id: 'runtime-depth-child',
    route: { provider: 'deepseek-account', model: 'deepseek-chat' },
    options: { subagentDepth: 1 },
  })
  assert.equal(env.tools.namesFor(runtimeChild).includes(QUALITY_CHECK_TOOL_NAME), false)
  const childTask = env.insertUser(runtimeChild, 'Explore a separate branch of work.')
  const childResult = await env.preStep(runtimeChild, { messages: [childTask], turn: 1, step: 1 })
  assert.equal(guideMessages(childResult.decision).length, 0)
})

test('config: route extensions, mode/lessons pass-through, frozen read-only lessons, and off/fail-closed', async () => {
  const env = createHarness()
  const originalLessons = ['Use executable tests as evidence.', ' Do not reveal private chain-of-thought. ']
  const rawConfig = {
    mode: 'DEEP',
    lessons: originalLessons,
    providers: ['Local-Proxy'],
    models: ['internal-coder-*'],
  }
  env.install(rawConfig)
  // Mutating caller-owned inputs after activation must not change this plugin.
  rawConfig.mode = 'off'
  originalLessons.push('This late lesson must not be seen.')

  const expected = expectedGuide(
    'Write a migration note with explicit compatibility constraints.',
    'deep',
    ['Use executable tests as evidence.', 'Do not reveal private chain-of-thought.'],
  )
  assert.ok(expected.length > 0)

  const byProvider = await env.createAgent({
    id: 'custom-provider',
    route: { provider: 'local-proxy', model: 'v3-opaque' },
  })
  assert.equal(env.tools.namesFor(byProvider).includes(QUALITY_CHECK_TOOL_NAME), true)
  const providerTask = env.insertUser(byProvider, 'Write a migration note with explicit compatibility constraints.')
  const providerDecision = await env.preStep(byProvider, { messages: [providerTask], turn: 1, step: 1 })
  const providerGuides = guideMessages(providerDecision.decision)
  assert.equal(providerGuides.length, 1)
  assert.equal(providerGuides[0].content[0].text, expected)

  const byModel = await env.createAgent({
    id: 'custom-model',
    route: { provider: 'unlisted-provider', model: 'internal-coder-v3' },
  })
  assert.equal(env.tools.namesFor(byModel).includes(QUALITY_CHECK_TOOL_NAME), true)
  const modelTask = env.insertUser(byModel, 'Write a migration note with explicit compatibility constraints.')
  const modelDecision = await env.preStep(byModel, { messages: [modelTask], turn: 1, step: 1 })
  assert.equal(guideMessages(modelDecision.decision)[0].content[0].text, expected)

  const notMatching = await env.createAgent({
    id: 'not-matching',
    route: { provider: 'unlisted-provider', model: 'other-coder-v3' },
  })
  assert.equal(env.tools.namesFor(notMatching).includes(QUALITY_CHECK_TOOL_NAME), false)

  // A valid shallow mode is passed through unchanged.
  const lightEnv = createHarness()
  lightEnv.install({ mode: 'light' })
  const lightAgent = await lightEnv.createAgent({ id: 'light-agent' })
  const lightText = 'Compare two approaches and recommend one.'
  const lightTask = lightEnv.insertUser(lightAgent, lightText)
  const lightDecision = await lightEnv.preStep(lightAgent, { messages: [lightTask], turn: 1, step: 1 })
  const lightGuides = guideMessages(lightDecision.decision)
  assert.ok(lightGuides.length <= 1)
  if (lightGuides.length === 1) assert.equal(lightGuides[0].content[0].text, expectedGuide(lightText, 'light'))

  // mode off and an invalid mode are hard no-ops (invalid is fail-closed).
  for (const [config, label] of [[{ mode: 'off' }, 'off'], [{ mode: 'not-a-mode' }, 'invalid'], [[], 'bad-shape']]) {
    const offEnv = createHarness()
    offEnv.install(config)
    const offAgent = await offEnv.createAgent({ id: `off-${label}` })
    assert.equal(offEnv.tools.namesFor(offAgent).includes(QUALITY_CHECK_TOOL_NAME), false)
    const offTask = offEnv.insertUser(offAgent, 'This must receive no quality guidance.')
    const offDecision = await offEnv.preStep(offAgent, { messages: [offTask], turn: 1, step: 1 })
    assert.equal(offDecision.decision.messages.length, 1)
    assert.equal(guideMessages(offDecision.decision).length, 0)
    offEnv.failTool(offAgent, 'bash')
    assert.equal(offAgent.injected.length, 0)
    assert.equal(offEnv.bus.count('agent/pre-step'), 0)
    assert.equal(offEnv.bus.count('tools/result'), 0)
    if (label === 'invalid') {
      assert.equal(offEnv.warnings.some(message => message.includes('unknown mode')), true)
    }
    if (label === 'bad-shape') {
      assert.equal(offEnv.warnings.some(message => message.includes('config must be an object')), true)
    }
  }
})

test('tool failures: two targeted agent.inject corrections per turn, not per consecutive run, with no wakes or retries', async () => {
  const env = createHarness()
  env.install({})
  const agent = await env.createAgent({ id: 'failure-agent' })
  const task = env.insertUser(agent, 'Debug why the parser drops the final row and fix it.')
  await env.preStep(agent, { messages: [task], turn: 1, step: 1 })

  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 1)
  assert.equal(agent.followups, 0)
  assert.equal(agent.steers, 0)
  assert.equal(agent.inbox.nextStep.length, 1)
  assert.equal(agent.injected[0].source.kind, 'quality-loop')
  assert.equal(agent.injected[0].content[0].text, reviewTool({ name: 'read', failed: true, attempt: 1 }))

  env.failTool(agent, 'edit')
  assert.equal(agent.injected.length, 2)
  assert.equal(agent.injected[1].content[0].text, reviewTool({ name: 'edit', failed: true, attempt: 2 }))
  assert.equal(agent.inbox.nextStep.length, 2)

  // Next model step claims the two corrections; a third failure in the same
  // turn is beyond the cap and cannot inject or retry anything.
  await env.preStep(agent, { turn: 1, step: 2 })
  env.failTool(agent, 'bash')
  assert.equal(agent.injected.length, 2)
  assert.equal(agent.followups, 0)
  assert.equal(agent.steers, 0)

  // A success does not reset the failure order in this turn.
  env.succeedTool(agent, 'bash')
  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 2)

  // A new turn resets the per-round failure order, and its first failure is
  // attempt 1 again. Empty pending input is claimed by this pre-step.
  await env.preStep(agent, { turn: 2, step: 1 })
  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 3)
  assert.equal(agent.injected[2].content[0].text, reviewTool({ name: 'read', failed: true, attempt: 1 }))
  assert.equal(agent.followups, 0)
  assert.equal(agent.steers, 0)
})

test('user rejection, approval cancellation/unavailability, and abort are not counted as ordinary tool failures', async () => {
  const env = createHarness()
  env.install({})
  const agent = await env.createAgent({ id: 'denial-agent' })
  const task = env.insertUser(agent, 'Change this file, respecting the active approval policy.')
  await env.preStep(agent, { messages: [task], turn: 1, step: 1 })

  env.failTool(agent, 'edit', {
    info: { name: 'ApprovalError', code: 'APPROVAL_REJECTED' },
    message: 'the user rejected tool "edit"',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'ApprovalError', code: 'APPROVAL_CANCELLED' },
    message: 'approval for tool "edit" was cancelled',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'ApprovalError', code: 'APPROVAL_UNAVAILABLE' },
    message: 'approval for tool "edit" is unavailable',
  })
  env.failTool(agent, 'edit', {
    info: null,
    message: 'The user denied this action.',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'UserDecision', code: 'USER_REJECTED' },
    message: 'denied',
  })
  env.failTool(agent, 'edit', {
    signal: AbortSignal.abort(),
    info: { name: 'AbortError', code: 'ABORTED' },
    message: 'tool call aborted',
  })
  // DSH cancellation, host-shutdown, and sandbox-policy refusals are not
  // model-correctable tool failures and must not consume the correction cap.
  env.failTool(agent, 'bash', {
    info: { name: 'AbortError', code: 'ABORT_ERR' },
    message: 'tool call aborted',
  })
  env.failTool(agent, 'bash', {
    info: { name: 'AbortError', code: 'ABORTED_BEFORE_DISPATCH' },
    message: 'tool call aborted before dispatch',
  })
  env.failTool(agent, 'read', {
    info: { name: 'FsError', code: 'FS_ABORTED' },
    message: 'read aborted',
  })
  env.failTool(agent, 'bash', {
    info: { name: 'ExecHostError', code: 'EXEC_HOST_RUN_STOPPED' },
    message: 'a wait-end call was cancelled',
  })
  env.failTool(agent, 'bash', {
    info: { name: 'ExecHostError', code: 'EXEC_HOST_DISPOSED' },
    message: 'the execution host was disposed',
  })
  env.failTool(agent, 'bash', {
    info: { name: 'SandboxError', code: 'SANDBOX_DENIED' },
    message: 'sandbox refused the write outside the workspace',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'FsError', code: 'FS_SANDBOX_DENIED' },
    message: 'cannot write: file access denied under workspace-write mode',
  })
  env.failTool(agent, 'bash', {
    info: { name: 'ExecHostError', code: 'SANDBOX_UNAVAILABLE' },
    message: 'the execution host cannot enforce the confined sandbox policy',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'SandboxEscalationError', code: 'SANDBOX_ESCALATION_REJECTED' },
    message: 'approval for escalating the write was declined',
  })
  env.failTool(agent, 'edit', {
    info: { name: 'SandboxEscalationError', code: 'SANDBOX_ESCALATION_CANCELLED' },
    message: 'approval for escalating the write was cancelled',
  })
  env.failTool(agent, 'bash', {
    info: null,
    message: '[sandbox: file access denied under workspace-write mode]',
  })
  assert.equal(agent.injected.length, 0, 'none of these are ordinary failures')
  assert.equal(agent.followups, 0)
  assert.equal(agent.steers, 0)

  // The first ordinary failure is still attempt 1: none of the rejections
  // consumed the correction budget or were treated as model-correctable.
  env.failTool(agent, 'bash', {
    info: { name: 'ToolError', code: 'E_EXIT' },
    message: 'command exited with status 1',
  })
  assert.equal(agent.injected.length, 1)
  assert.equal(agent.injected[0].content[0].text, reviewTool({ name: 'bash', failed: true, attempt: 1 }))
  env.failTool(agent, 'bash', {
    info: { name: 'ToolError', code: 'E_EXIT' },
    message: 'command exited with status 2',
  })
  assert.equal(agent.injected.length, 2)
  assert.equal(agent.injected[1].content[0].text, reviewTool({ name: 'bash', failed: true, attempt: 2 }))
  // A denied call after the cap still cannot inject.
  env.failTool(agent, 'edit', { info: { name: 'ApprovalError', code: 'APPROVAL_REJECTED' } })
  assert.equal(agent.injected.length, 2)
})

test('model switch: scoped tool and pending correction are removed; non-target steps get no DeepSeek guidance', async () => {
  const env = createHarness()
  env.install({})
  const agent = await env.createAgent({ id: 'switch-agent' })
  const other = await env.createAgent({
    id: 'switch-other',
    route: { provider: 'openai', model: 'gpt-4.1' },
  })
  const firstTask = env.insertUser(agent, 'Which ordering guarantees does this queue claim?')
  await env.preStep(agent, { messages: [firstTask], turn: 1, step: 1 })
  assert.equal(env.tools.namesFor(agent).includes(QUALITY_CHECK_TOOL_NAME), true)

  env.failTool(agent, 'bash')
  assert.equal(agent.injected.length, 1)
  assert.equal(agent.inbox.nextStep.length, 1)

  // Model selection is a session/event; the host must immediately drop both
  // the scoped quality_check and the queued DeepSeek correction.
  env.switchRoute(agent, { provider: 'openai', model: 'gpt-4.1' })
  // Tool removal is immediately visible to the next ToolStep.capture. The
  // pending inbox correction is removed right after the model/selection
  // append returns, because dsh-session-store rejects append re-entry from a
  // session/event listener (the fake enforces the same rule).
  assert.equal(env.tools.namesFor(agent).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(other).includes(QUALITY_CHECK_TOOL_NAME), false)
  await env.flush()
  assert.equal(agent.inbox.nextStep.length, 0)

  const nonTargetTask = env.insertUser(agent, 'Explain an unrelated topic in plain language.')
  const nonTarget = await env.preStep(agent, { messages: [nonTargetTask], turn: 2, step: 1 })
  assert.equal(nonTarget.decision.messages.length, 1)
  assert.equal(nonTarget.decision.messages[0], nonTargetTask)
  assert.equal(guideMessages(nonTarget.decision).length, 0)
  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 1, 'a non-target route gets no new correction')

  // The previous request header is non-target. Switching the next-step
  // selection back to DeepSeek may register its scoped tool, but a failure
  // that belongs to the old non-target request must not receive guidance.
  env.setRequestConfig(agent, { provider: 'openai', model: 'gpt-4.1' })
  env.switchRoute(agent, { provider: 'deepseek-account', model: 'deepseek-chat' })
  // Static verify + synchronous scoped registration: quality_check is already
  // offered before any microtask/flush, so the very next ToolStep.capture
  // (first DeepSeek step after switching) cannot miss it.
  assert.equal(env.tools.namesFor(agent).includes(QUALITY_CHECK_TOOL_NAME), true)
  await env.flush()
  assert.equal(env.tools.namesFor(agent).includes(QUALITY_CHECK_TOOL_NAME), true)
  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 1)

  // A new DeepSeek request/turn works normally again.
  env.setRequestConfig(agent, { provider: 'deepseek-account', model: 'deepseek-chat' })
  const deepText = 'Draft a deterministic test plan for the parser.'
  const deepTask = env.insertUser(agent, deepText)
  const deepStep = await env.preStep(agent, { messages: [deepTask], turn: 3, step: 1 })
  const guides = guideMessages(deepStep.decision)
  assert.equal(guides.length, 1)
  assert.equal(guides[0].content[0].text, expectedGuide(deepText))
  env.failTool(agent, 'read')
  assert.equal(agent.injected.length, 2)
  assert.equal(agent.injected[1].content[0].text, reviewTool({ name: 'read', failed: true, attempt: 1 }))
  assert.equal(env.tools.namesFor(other).includes(QUALITY_CHECK_TOOL_NAME), false)
})

test('scope, concurrency, disposal and re-creation: per-agent tools, counters and cleanup stay isolated', async () => {
  const env = createHarness()
  env.install({})
  const a = await env.createAgent({ id: 'scope-a' })
  const b = await env.createAgent({ id: 'scope-b', route: { provider: 'openai', model: 'gpt-4.1' } })
  const c = await env.createAgent({ id: 'scope-c' })

  assert.equal(env.tools.globalNames().includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(a).includes(QUALITY_CHECK_TOOL_NAME), true)
  assert.equal(env.tools.namesFor(b).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(c).includes(QUALITY_CHECK_TOOL_NAME), true)
  const aTool = env.tools.getForAgent(a, QUALITY_CHECK_TOOL_NAME)
  const cTool = env.tools.getForAgent(c, QUALITY_CHECK_TOOL_NAME)
  assert.notEqual(aTool, cTool, 'each scoped registration should receive a fresh ToolDefinition')

  const textA = 'Concurrently design a parser boundary table.'
  const textC = 'Concurrently audit retry behavior for idempotency.'
  const taskA = env.insertUser(a, textA)
  const taskC = env.insertUser(c, textC)
  const [stepA, stepC] = await Promise.all([
    env.preStep(a, { messages: [taskA], turn: 1, step: 1 }),
    env.preStep(c, { messages: [taskC], turn: 1, step: 1 }),
  ])
  assert.equal(guideMessages(stepA.decision)[0].content[0].text, expectedGuide(textA))
  assert.equal(guideMessages(stepC.decision)[0].content[0].text, expectedGuide(textC))

  // Per-turn failure counters are per agent, not plugin-global.
  env.failTool(a, 'read')
  env.failTool(a, 'edit')
  env.failTool(c, 'bash')
  assert.equal(a.injected.length, 2)
  assert.equal(a.injected[1].content[0].text, reviewTool({ name: 'edit', failed: true, attempt: 2 }))
  assert.equal(c.injected.length, 1)
  assert.equal(c.injected[0].content[0].text, reviewTool({ name: 'bash', failed: true, attempt: 1 }))

  const preStepsBeforeDispose = env.bus.count('agent/pre-step')
  env.disposeAgent(a)
  assert.equal(env.bus.count('agent/pre-step'), preStepsBeforeDispose - 1,
    'disposing one agent removes only that agent\'s scoped listeners')
  assert.equal(env.tools.namesFor(c).includes(QUALITY_CHECK_TOOL_NAME), true,
    'disposing one agent must not unregister another agent\'s tool')
  const injectedBeforeStaleCall = a.injected.length
  env.failTool(a, 'read')
  assert.equal(a.injected.length, injectedBeforeStaleCall, 'disposed agent has no live listener')

  // Same id can be recreated and is attached afresh with no stale state.
  const a2 = await env.createAgent({ id: 'scope-a' })
  assert.notEqual(a2, a)
  assert.equal(env.tools.namesFor(a2).includes(QUALITY_CHECK_TOOL_NAME), true)
  const textA2 = 'A fresh task after recreating the agent id.'
  const taskA2 = env.insertUser(a2, textA2)
  const stepA2 = await env.preStep(a2, { messages: [taskA2], turn: 1, step: 1 })
  assert.equal(guideMessages(stepA2.decision)[0].content[0].text, expectedGuide(textA2))
  env.failTool(a2, 'read')
  assert.equal(a2.injected.length, 1)
  assert.equal(a2.injected[0].content[0].text, reviewTool({ name: 'read', failed: true, attempt: 1 }))
})

test('plugin unload: removes scoped tools, per-agent listeners, and pending corrections while agents stay alive', async () => {
  const env = createHarness()
  env.install({})
  const a = await env.createAgent({ id: 'unload-a' })
  const b = await env.createAgent({ id: 'unload-b', route: { provider: 'openai', model: 'gpt-4.1' } })
  const task = env.insertUser(a, 'Prepare a concise evidence table for this change.')
  await env.preStep(a, { messages: [task], turn: 1, step: 1 })
  env.failTool(a, 'bash')
  assert.equal(a.injected.length, 1)
  assert.equal(a.inbox.nextStep.length, 1)
  assert.equal(env.tools.namesFor(a).includes(QUALITY_CHECK_TOOL_NAME), true)
  assert.ok(env.bus.count('agent/pre-step') > 0)
  assert.ok(env.bus.count('tools/result') > 0)
  assert.ok(env.bus.count('session/event') > 0)

  env.unload()
  // Agents remain alive (their own ctx effects were not disposed); the
  // plugin owes them explicit cleanup because their ctx outlives the plugin.
  assert.equal(env.agents.has('unload-a'), true)
  assert.equal(env.agents.has('unload-b'), true)
  assert.equal(env.tools.namesFor(a).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(b).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(a.inbox.nextStep.length, 0, 'queued corrections must not survive plugin unload')
  for (const event of [
    'agent/created', 'agent/disposed', 'agent/pre-step', 'tools/result',
    'agent/inbox/inserted', 'agent/inbox/claimed', 'agent/inbox/discarded', 'session/event',
  ]) {
    assert.equal(env.bus.count(event), 0, `listener for ${event} must be removed on unload`)
  }

  const before = a.injected.length
  const nextTask = env.insertUser(a, 'A task after the plugin was unloaded.')
  const after = await env.preStep(a, { messages: [nextTask], turn: 2, step: 1 })
  assert.equal(after.decision.messages.length, 1)
  assert.equal(guideMessages(after.decision).length, 0)
  env.failTool(a, 'read')
  assert.equal(a.injected.length, before)
  assert.equal(env.tools.namesFor(a).includes(QUALITY_CHECK_TOOL_NAME), false)

  // Disposing the still-alive agent after unload remains safe.
  env.disposeAgent(a)
  env.disposeAgent(b)
  assert.equal(env.agents.size, 0)
})

test('plugin activation on already-live agents: attaches using ctx.agents.list and cleans them too', async () => {
  const env = createHarness()
  const existingDeep = await env.createAgent({ id: 'already-live-deep' })
  const existingOther = await env.createAgent({
    id: 'already-live-other',
    route: { provider: 'openai', model: 'gpt-4.1' },
  })
  // No plugin yet: there can be no quality_check registration or guide.
  assert.equal(env.tools.namesFor(existingDeep).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.tools.namesFor(existingOther).includes(QUALITY_CHECK_TOOL_NAME), false)

  env.install({})
  await env.flush()
  assert.equal(env.tools.namesFor(existingDeep).includes(QUALITY_CHECK_TOOL_NAME), true)
  assert.equal(env.tools.namesFor(existingOther).includes(QUALITY_CHECK_TOOL_NAME), false)

  const text = 'A live session that predates enabling the plugin.'
  const task = env.insertUser(existingDeep, text)
  const step = await env.preStep(existingDeep, { messages: [task], turn: 1, step: 1 })
  assert.equal(guideMessages(step.decision)[0].content[0].text, expectedGuide(text))

  env.unload()
  assert.equal(env.tools.namesFor(existingDeep).includes(QUALITY_CHECK_TOOL_NAME), false)
  assert.equal(env.bus.count('agent/pre-step'), 0)
  env.disposeAgent(existingDeep)
  env.disposeAgent(existingOther)
})

async function reviewCase(task, config={}) {
  const h=createHarness()
  h.install({learning:false,...config})
  const a=await h.createAgent()
  await h.preStep(a,{messages:[h.insertUser(a,task)]})
  return {h,a, async stop(text,signal){
    h.bus.emit('session/event',a.session,{type:'assistant/message',data:{turn:1,message:{
      role:'assistant',source:a.model.current(),content:[{type:'text',text}]
    }}})
    await h.bus.emitAsync('agent/turn-stopping',{agent:a,turn:1,signal})
  }}
}
test('budget risks inject once and non-binding advice does not wake the host',async()=>{
  const task='比较采购方案，预算上限8万元，A报价9万元，B报价7万元。'
  for(const [draft,n] of [['推荐A。',1],['推荐B。',0]]){
    const {h,a,stop}=await reviewCase(task)
    await stop(draft)
    assert.equal(a.injected.length,n)
    if(n)assert.match(a.injected[0].content[0].text,/90000/)
    h.unload()
  }
})
test('a wrong final answer triggers one revision at turn stop, then never loops',async()=>{
  const {h,a,stop}=await reviewCase('帮我算一下 128×46+37 等于多少')
  await stop('5924')
  assert.equal(a.injected.length,1)
  assert.match(a.injected[0].content[0].text,/5925/)
  await h.preStep(a,{turn:1,step:2})
  await stop('5924')
  assert.equal(a.injected.length,1)
  h.unload()
  assert.equal(h.bus.count('agent/turn-stopping'),0)
})
test('review respects denied, aborted, changed, tool-using and superseded turns',async()=>{
  for(const scenario of ['denied','aborted','switched','off','tool','steered','correct','disposed']) {
    const {h,a,stop}=await reviewCase('只输出 JSON',{revision:scenario!=='off'})
    if(scenario==='denied') h.failTool(a,'write',{info:{name:'ApprovalError'}})
    if(scenario==='tool') h.succeedTool(a,'write')
    if(scenario==='switched') h.switchRoute(a,{provider:'other',model:'other'})
    if(scenario==='steered') await h.preStep(a,{turn:1,step:2,messages:[h.insertUser(a,'改成一行文字')]})
    if(scenario==='disposed') h.unload()
    await stop(scenario==='correct'?'{}':'bad',{aborted:scenario==='aborted'})
    assert.equal(a.injected.length,0,scenario)
    h.unload()
  }
})
test('replay the candidate rules on the delivered text, never the earlier draft',async()=>{
  const {h,a,stop}=await reviewCase('请整理订单数据')
  h.bus.emit('tools/result',{agent:a,name:'quality_check',arguments:{text:'{"rows":[1]}',rules:[{type:'list_length',path:['rows'],equals:1}]}},{isError:false})
  await stop('{"rows":[]}')
  assert.equal(a.injected.length,1)
  assert.match(a.injected[0].content[0].text,/失败项 1/)
  h.unload()
})

test('quality_review validates quotes against the admitted task, detects repeated alternatives, and cleans up', async()=>{
  const {h,a,stop}=await reviewCase('比较两个方案，给我一个备选和切换条件')
  const tool=h.tools.getForAgent(a,'quality_review')
  const args={answer:'首选 A，若超预算则改用 B。',criteria:[{requirement:'比较两个方案',evidence:'首选 A'}],preferred:'首选 A',alternative:'改用 B',switchWhen:'若超预算'}
  const ok=await tool.execute(args)
  assert.equal(ok.status,'quoted_only')
  assert.equal((await tool.execute({...args,alternative:'首选 A'})).status,'revise')
  const fail=await tool.execute({...args,criteria:[{requirement:'从未要求过',evidence:'并未交付'}]})
  assert.equal(fail.gaps.length,2)
  assert.doesNotMatch(JSON.stringify(fail),/未交付/)
  h.bus.emit('tools/result',{agent:a,name:'quality_review',arguments:args},{isError:false,value:ok})
  await stop('直接选 A。')
  assert.equal(a.injected.length,1)
  h.switchRoute(a,{provider:'external',model:'other'})
  assert.ok(!h.tools.namesFor(a).includes('quality_review'))
  h.unload()
})


test('scoped execute tool and disposal',async()=>{
 const {h,a}=await reviewCase('请实现 JavaScript 函数 solve(x) 并测试代码')
 const tool=h.tools.getForAgent(a,'quality_execute')
 const v=await tool.execute({answer:'function solve(x){return x*2}',options:JSON.stringify({tests:[{x:4,y:8}]})})
 assert.equal(v.state,'examples-passed')
 h.switchRoute(a,{provider:'external',model:'other'})
 assert.ok(!h.tools.namesFor(a).includes('quality_execute'))
 h.unload()
})
