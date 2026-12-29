async function mwApi(method, params = {}, signal = undefined, onProgress) {
  let response
  try {
    response = await fetch('/meeting-workbench/api', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, params, stream: onProgress ? true : undefined }),
      signal,
    })
  } catch (error) {
    if (error && error.name === 'AbortError') throw error
    const wrapped = new Error('无法连接会议工作台的本地服务。请确认 DSH 正在运行。')
    wrapped.code = 'network_error'
    throw wrapped
  }
  let payload = null
  if (onProgress && response.headers.get('content-type')?.includes('application/x-ndjson')) {
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let pending = ''
    try {
      while (!payload) {
        const { value, done } = await reader.read()
        if (done) break
        const lines = (pending + decoder.decode(value, { stream: true })).split('\n')
        pending = lines.pop()
        for (const line of lines) {
          if (!line) continue
          const event = JSON.parse(line)
          if (typeof event.ok === 'boolean') { payload = event; break }
          onProgress(event)
        }
      }
    } catch (error) {
      if (signal?.aborted) throw error
    } finally { await reader.cancel().catch(() => {}) }
    if (!payload) throw new Error('AI 生成连接中断，原稿未修改。请重试。')
  } else {
    try { payload = await response.json() } catch {}
  }
  if (!response.ok || !payload || payload.ok !== true) {
    const info = payload && payload.error ? payload.error : {}
    const error = new Error(info.message || `会议工作台请求失败（HTTP ${response.status}）`)
    error.code = info.code || 'request_failed'
    error.details = info.details
    error.status = response.status
    throw error
  }
  return payload.data
}

const MW_BASE_STYLE = `
.mw-root, .mw-root * { box-sizing: border-box; }
.mw-root {
  container: workbench / inline-size;
  --mw-accent: var(--dsw-alias-brand-primary, #385ed6);
  --mw-tint: color-mix(in srgb, var(--mw-accent) 10%, var(--dsw-alias-bg-layer-1));
  height: 100%; min-height: 0; display: flex; flex-direction: column;
  color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base);
  font-size: 13px; line-height: 1.55; overflow: hidden;
}
.mw-root :where(button, input, textarea, select) { font: inherit; color: inherit; }
.mw-root button { cursor: pointer; }
.mw-root button:disabled { cursor: not-allowed; opacity: .55; }
.mw-root a { color: var(--dsw-alias-brand-primary); }
.mw-scroll { overflow: auto; min-height: 0; min-width: 0; }
.mw-topbar {
  flex: 0 0 auto; display: flex; flex-wrap: wrap; align-items: center; gap: 10px;
  padding: 12px 24px; border-bottom: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
}
.mw-brand { display: flex; align-items: center; gap: 8px; font-weight: 650; font-size: 15px; letter-spacing: .02em; margin-right: 6px; white-space: nowrap; }
.mw-brand-mark { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 7px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-nav { display: flex; flex-wrap: wrap; gap: 2px; align-items: center; }
.mw-navbtn { display:inline-flex;align-items:center;gap:3px;
  border: 0; background: transparent; border-radius: 6px; padding: 7px 10px; white-space: nowrap;
  color: var(--dsw-alias-label-secondary);
}
.mw-navbtn svg { display:block; }
.mw-root .mw-item-head { flex-wrap:wrap; }
.mw-root .mw-field, .mw-root .mw-item-card { min-width:0; }
.mw-root .mw-quote { overflow-wrap:anywhere; }
.mw-root button:focus-visible { outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px; }
.mw-navbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-navbtn.mw-active { color: var(--mw-accent); background: var(--mw-tint); font-weight: 600; }
.mw-topspacer { flex: 1 1 auto; min-width: 0; }
.mw-row { display: flex; align-items: center; gap: 8px; }
.mw-row-wrap { flex-wrap: wrap; }
.mw-gap4 { gap: 4px; } .mw-gap12 { gap: 12px; } .mw-gap16 { gap: 16px; }
.mw-grow { flex: 1 1 auto; min-width: 0; }
.mw-muted { color: var(--dsw-alias-label-secondary); }
.mw-faint { color: var(--dsw-alias-state-idle-primary); }
.mw-small { font-size: 12px; } .mw-xs { font-size: 11px; }
.mw-bold { font-weight: 600; }
.mw-ellipsis { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 28px;
  padding: 4px 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); white-space: nowrap;
  font-size: 12px; line-height: 1.25;
}
.mw-btn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-primary { border-color: var(--dsw-alias-button-primary-fill); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-btn-primary:hover:not(:disabled) { filter: brightness(1.06); background: var(--dsw-alias-button-primary-hover); }
.mw-btn-ghost { border-color: transparent; background: transparent; }
.mw-btn-ghost:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.mw-btn-danger { color: var(--dsw-alias-state-error-primary); }
.mw-btn-sm { min-height: 26px; padding: 3px 8px; font-size: 12px; }
.mw-btn-lg { min-height: 34px; padding: 6px 14px; font-size: 13px; }
.mw-iconbtn { border: 0; background: transparent; width: 26px; height: 26px; padding: 0; border-radius: 6px; display: inline-grid; place-items: center; color: var(--dsw-alias-label-secondary); }
.mw-iconbtn:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-input, .mw-textarea, .mw-select {
  width: 100%; border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; padding: 5px 8px;
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); outline: none;
}
.mw-input:focus, .mw-textarea:focus, .mw-select:focus { border-color: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.mw-input { min-height: 30px; }
.mw-textarea { resize: vertical; line-height: 1.65; }
.mw-select { min-height: 30px; }
.mw-label { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-label > .mw-input, .mw-label > .mw-textarea, .mw-label > .mw-select { color: var(--dsw-alias-label-primary); font-size: 13px; }
.mw-field { display: flex; flex-direction: column; gap: 4px; }
.mw-field-title { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page { flex: 1 1 auto; min-height: 0; padding: 18px 24px 32px; }
.mw-page-title { margin: 0; font-size: 20px; line-height: 1.35; font-weight: 650; letter-spacing: .01em; }
.mw-page-sub { margin: 3px 0 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-page-head { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 14px; flex-wrap: wrap; }
.mw-section { margin-top: 18px; }
.mw-section-title { margin: 0 0 8px; font-size: 13px; font-weight: 650; display: flex; align-items: center; gap: 8px; }
.mw-panel { border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-layer-1); }
.mw-panel-pad { padding: 14px; }
.mw-list { display: flex; flex-direction: column; }
.mw-list-row { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-top: 1px solid var(--dsw-alias-border-l1); min-width: 0; }
.mw-list-row:first-child { border-top: 0; }
.mw-list-row:hover { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 70%, transparent); }
.mw-list-main { flex: 1 1 auto; min-width: 0; }
.mw-list-title { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-list-sub { font-size: 11px; color: var(--dsw-alias-label-secondary); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-badge { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 99px; font-size: 11px; line-height: 1.6; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); white-space: nowrap; }
.mw-badge-green { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.mw-badge-blue { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
.mw-badge-orange { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent); }
.mw-badge-yellow { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 20%, transparent); }
.mw-badge-red { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.mw-badge-gray { color: var(--dsw-alias-state-idle-primary); background: var(--dsw-alias-bg-layer-2); }
.mw-badge-purple { color: #72519a; background: rgba(134, 92, 186, .15); }
.mw-empty { padding: 22px 18px; text-align: center; color: var(--dsw-alias-label-secondary); border: 1px dashed var(--dsw-alias-border-l1); border-radius: 9px; font-size: 12px; line-height: 1.7; }
.mw-empty strong { display: block; color: var(--dsw-alias-label-primary); font-size: 13px; margin-bottom: 3px; }
.mw-grid2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.mw-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.mw-grid4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.mw-dashboard { max-width: 1260px; margin: 0 auto; }
.mw-dashboard .mw-page-head { align-items: center; margin: 6px 0 22px; }
.mw-dashboard .mw-page-title { font-size: 24px; }
.mw-dashboard .mw-page-head .mw-btn, .mw-topbar > .mw-btn { min-height: 34px; padding: 6px 13px; font-size: 13px; gap: 7px; }
.mw-home-grid { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(300px, 1fr); gap: 20px; align-items: start; }
.mw-home-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
.mw-home-panel { padding: 18px 20px 10px; min-width: 0; border-radius: 14px; box-shadow: 0 2px 5px #15274906; }
.mw-home-head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; min-height: 28px; }
.mw-home-head h3 { margin: 0; font-size: 15px; }
.mw-home-head > svg, .mw-dashboard .mw-btn-ghost { color: var(--mw-accent); }
.mw-count { border-radius: 6px; min-width: 21px; padding: 1px 6px; text-align: center; background: var(--mw-tint); color: var(--mw-accent); font-size: 12px; font-weight: 600; }
.mw-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; margin: 4px 0 12px; }
.mw-week button { border: 0; border-radius: 10px; padding: 8px 0 6px; display: grid; justify-items: center; grid-template-rows: 19px 29px 5px; color: var(--dsw-alias-label-secondary); background: transparent; font-size: 12px; }
.mw-week b { color: var(--dsw-alias-label-primary); font-size: 17px; font-variant-numeric: tabular-nums; }
.mw-week i { background: var(--mw-accent); width: 5px; border-radius: 50%; }
.mw-week button:is(:hover,[aria-current]) { background: var(--mw-tint); }
.mw-week button[aria-pressed=true] { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-week [aria-pressed=true] b { color: inherit; }
.mw-week [aria-pressed=true] i { background: currentColor; }
.mw-agenda-empty, .mw-home-panel .mw-empty-inline { border-top: 1px solid var(--dsw-alias-border-l1); padding: 22px 4px; }
.mw-home-panel .mw-empty-inline { font-size: 13px; line-height: 1.8; }
.mw-agenda-empty { display: grid; justify-items: center; gap: 6px; padding-bottom: 12px; }
.mw-empty-icon { color: var(--mw-accent); background: var(--mw-tint); padding: 11px; border-radius: 16px; margin-bottom: 4px; }
.mw-home-row, .mw-home-row button { text-align: left; background: transparent; border: 0; padding: 0; }
.mw-home-row { width: 100%; display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid var(--dsw-alias-border-l1); }
.mw-home-row input { accent-color: var(--mw-accent); flex: none; width: 16px; height: 16px; margin: 0; cursor: pointer; }
.mw-home-row .mw-list-title, .mw-home-row .mw-list-sub { display: block; }
.mw-home-row .mw-list-title { font-size: 14px; }
.mw-home-row .mw-list-sub { font-size: 12px; }
.mw-home-row .mw-list-sub:empty { display: none; }
.mw-home-row > svg { color: var(--dsw-alias-label-secondary); }
.mw-home-row:hover .mw-list-title { color: var(--mw-accent); }
.mw-dateblock { flex: 0 0 58px; font-weight: 600; color: var(--mw-accent); font-variant-numeric: tabular-nums; border-right: 2px solid var(--mw-tint); }
.mw-tabstrip { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; border-bottom: 1px solid var(--dsw-alias-border-l1); margin-bottom: 12px; }
.mw-tab { border: 0; background: transparent; padding: 7px 10px 8px; color: var(--dsw-alias-label-secondary); border-bottom: 2px solid transparent; margin-bottom: -1px; font-size: 12px; }
.mw-tab:hover { color: var(--dsw-alias-label-primary); }
.mw-tab.mw-active { color: var(--dsw-alias-label-primary); border-bottom-color: var(--dsw-alias-brand-primary); font-weight: 600; }
.mw-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 3px; padding: 5px 6px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-toolbtn { border: 0; background: transparent; border-radius: 5px; min-width: 27px; height: 27px; padding: 0 6px; color: var(--dsw-alias-label-secondary); font-size: 12px; }
.mw-toolbtn:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
.mw-toolbtn.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent); color: var(--dsw-alias-label-primary); }
.mw-toolsep { width: 1px; height: 16px; background: var(--dsw-alias-border-l1); margin: 0 3px; }
.mw-record-shell { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-record-head { flex: 0 0 auto; padding: 10px 16px 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-record-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mw-record-title { border: 1px solid transparent; background: transparent; font-size: 20px; font-weight: 650; padding: 2px 5px; border-radius: 5px; min-width: 120px; flex: 1 1 260px; }
.mw-record-title:hover, .mw-record-title:focus { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); outline: none; }
.mw-save-state { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: 11px; }
.mw-save-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.mw-save-state.error .mw-save-dot { background: var(--dsw-alias-state-error-primary); }
.mw-save-state.saving .mw-save-dot { background: var(--dsw-alias-state-warn-primary); }
.mw-record-body { flex: 1 1 auto; min-height: 0; display: grid; }
.mw-rail { display: flex; flex-direction: column; min-height: 0; min-width: 0; border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-rail-head { padding: 8px 10px; font-size: 11px; color: var(--dsw-alias-label-secondary); display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-rail-list { overflow: auto; min-height: 0; padding: 4px; }
.mw-rail-item { display: block; width: 100%; text-align: left; border: 0; background: transparent; border-radius: 6px; padding: 6px 7px; }
.mw-rail-item:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-rail-item.mw-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent); }
.mw-rail-item .t { display: block; font-size: 12px; font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mw-rail-item .m { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-top: 2px; }
.mw-center { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--dsw-alias-bg-base); }
.mw-editor-wrap { position: relative; flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.mw-editor { flex: 1 1 auto; min-height: 160px; overflow: auto; padding: 18px 24px 80px; outline: none; }
:is(.mw-editor, .mw-source-content) { font-size: 14px; line-height: 1.85; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-editor:empty::before { content: attr(data-placeholder); color: var(--dsw-alias-state-idle-primary); pointer-events: none; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h1 { font-size: 21px; line-height: 1.4; margin: 14px 0 7px; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h2 { font-size: 18px; line-height: 1.4; margin: 13px 0 6px; }
:is(.mw-editor, .mw-source-content, .mw-body-prose:where([contenteditable])) h3 { font-size: 15px; line-height: 1.4; margin: 12px 0 5px; }
:is(.mw-editor, .mw-source-content) p { margin: 0 0 6px; }
:is(.mw-editor, .mw-source-content) :is(ul, ol) { padding-left: 25px; margin: 5px 0 9px; }
:is(.mw-editor, .mw-source-content) li { margin: 2px 0; }
:is(.mw-editor, .mw-source-content) blockquote { margin: 8px 0; padding: 4px 12px; border-left: 3px solid var(--dsw-alias-border-l2); color: var(--dsw-alias-label-secondary); }
.mw-selection-bar { position: fixed; z-index: 80; display: flex; align-items: center; gap: 2px; padding: 4px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-overlay); box-shadow: 0 5px 20px rgba(0,0,0,.18); flex-wrap: wrap; max-width: 430px; }
.mw-annbtn { border: 0; border-radius: 5px; padding: 4px 7px; font-size: 11px; background: transparent; color: var(--dsw-alias-label-primary); white-space: nowrap; }
.mw-annbtn:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 4px; }
.mw-dot.green { background: #3e986d; } .mw-dot.blue { background: #3f7fca; } .mw-dot.orange { background: #cf8a36; } .mw-dot.red { background: #ca5252; } .mw-dot.yellow { background: #d2a72d; } .mw-dot.gray { background: #89919c; }
.mw-side { min-width: 0; min-height: 0; display: flex; flex-direction: column; border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.mw-side-head { flex: 0 0 auto; display: flex; align-items: center; gap: 4px; padding: 7px 9px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-side-tabs { display: flex; gap: 2px; align-items: center; flex: 1 1 auto; flex-wrap: wrap; }
.mw-side-tab { border: 0; background: transparent; border-radius: 5px; padding: 4px 7px; font-size: 11px; color: var(--dsw-alias-label-secondary); }
.mw-side-tab.mw-on { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-weight: 600; }
.mw-side-scroll { flex: 1 1 auto; overflow: auto; min-height: 0; padding: 8px; }
.mw-side-foot { flex: 0 0 auto; padding: 7px 8px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; flex-wrap: wrap; gap: 5px; }
.mw-resizer { flex: 0 0 4px; cursor: col-resize; background: transparent; position: relative; z-index: 2; }
.mw-resizer:hover, .mw-resizer.mw-dragging { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent); }
.mw-item-card { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px; background: var(--dsw-alias-bg-base); margin-bottom: 7px; }
.mw-item-head { display: flex; align-items: center; gap: 5px; margin-bottom: 5px; }
.mw-item-index { font-size: 11px; color: var(--dsw-alias-label-secondary); min-width: 16px; }
.mw-compact-label { display: block; font-size: 10px; color: var(--dsw-alias-label-secondary); margin-bottom: 2px; }
.mw-mini-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 5px 6px; }
.mw-mini-grid .mw-span2 { grid-column: 1 / -1; }
.mw-action-fields { display: flex; flex-direction: column; gap: 5px; }
.mw-action-top-grid { display: grid; gap: 5px 6px; }
.mw-action-short-grid { display: grid; gap: 5px 6px; }
.mw-action-fields .mw-field { gap: 3px; }
.mw-action-plan { resize: vertical; min-height: 28px; line-height: 1.5; }
.mw-quote { font-size: 11px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); border-left: 2px solid var(--dsw-alias-border-l2); padding: 4px 6px; border-radius: 3px; margin: 4px 0 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-drag-handle { cursor: grab; color: var(--dsw-alias-state-idle-primary); font-size: 13px; padding: 0 2px; user-select: none; }
.mw-drop-target { outline: 2px solid var(--dsw-alias-brand-primary); }
.mw-modal-backdrop { position: fixed; inset: 0; z-index: 120; background: rgba(16, 21, 27, .42); display: flex; align-items: center; justify-content: center; padding: 22px; }
.mw-modal { max-width: min(1040px, 96vw); max-height: 90vh; min-width: min(460px, 92vw); display: flex; flex-direction: column; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; box-shadow: 0 20px 60px rgba(0,0,0,.28); overflow: hidden; }
.mw-modal-head { display: flex; align-items: center; gap: 10px; padding: 12px 15px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
.mw-modal-head h2 { margin: 0; font-size: 15px; flex: 1 1 auto; }
.mw-modal-body { padding: 18px; overflow: auto; min-height: 0; }
.mw-modal-foot { justify-content: flex-end; padding: 10px 15px; border-top: 1px solid var(--dsw-alias-border-l1); display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.mw-toast { position: fixed; right: 18px; bottom: 18px; z-index: 320; max-width: min(440px, 86vw); padding: 9px 12px; border-radius: 8px; background: var(--dsw-alias-bg-overlay); border: 1px solid var(--dsw-alias-border-l2); box-shadow: 0 6px 24px rgba(0,0,0,.2); font-size: 12px; white-space: pre-wrap; }
.mw-toast.error { border-color: var(--dsw-alias-state-error-primary); }
.mw-notice { padding: 8px 10px; border-radius: 7px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 1.6; white-space: pre-wrap; }
.mw-notice.warn { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, var(--dsw-alias-bg-layer-1)); }
.mw-notice.error { border-color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); color: var(--dsw-alias-state-error-primary); }
.mw-notice.info { border-color: var(--dsw-alias-border-l1); }
.mw-checklist { display: flex; flex-direction: column; gap: 5px; }
.mw-check-row { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.mw-empty-inline { font-size: 11px; color: var(--dsw-alias-label-secondary); padding: 4px 0; }
.mw-chip-remove { border: 0; background: transparent; padding: 0; color: var(--dsw-alias-label-secondary); }
.mw-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.mw-table th, .mw-table td { text-align: left; padding: 6px 7px; border-bottom: 1px solid var(--dsw-alias-border-l1); vertical-align: top; }
.mw-table th { font-weight: 600; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
.mw-table tr:last-child td { border-bottom: 0; }
.mw-signal { display: inline-flex; align-items: center; gap: 4px; }
.mw-signal.red { color: var(--dsw-alias-state-error-primary); }
.mw-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; }
.mw-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 14px 0; }
.mw-details { border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; padding: 8px 10px; }
.mw-details summary { cursor: pointer; font-weight: 550; font-size: 12px; }
.mw-pre { white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; font-size: 12px; line-height: 1.75; color: var(--dsw-alias-label-primary); }
.mw-focus-root { position: fixed; inset: 0; z-index: 200; background: var(--dsw-alias-bg-base); display: flex; flex-direction: column; }
.mw-ai-busy { display: inline-flex; align-items: center; gap: 6px; }
.mw-spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: mwspin .9s linear infinite; }
@keyframes mwspin { to { transform: rotate(360deg); } }
.mw-root ::highlight(mw-decision) { background-color: rgba(70, 160, 110, .25); }
.mw-root ::highlight(mw-action) { background-color: rgba(66, 128, 215, .23); }
.mw-root ::highlight(mw-followup) { background-color: rgba(225, 145, 50, .27); }
.mw-root ::highlight(mw-irrelevant) { background-color: rgba(132, 140, 154, .35); }
.mw-root ::highlight(mw-highlight) { background-color: rgba(232, 197, 62, .33); }
@media (max-width: 1050px) {

  .mw-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-record-left.collapsed .mw-rail-list, .mw-record-left.collapsed .mw-rail-head { display: none; }
}
@media (max-width: 780px) {
  .mw-page { padding: 14px; }
  .mw-grid2, .mw-grid3 { grid-template-columns: minmax(0, 1fr); }
  .mw-editor { padding: 14px 14px 70px; }
  .mw-side { min-width: 0; }
  .mw-hide-narrow { display: none !important; }
}
.mw-filters .mw-select { width: 150px; }
.mw-filters input[type=date] { width: 128px; min-width: 0; }
.mw-meeting-list { overflow: auto; }
.mw-result-line { display:block; width:100%; margin:8px 0; padding:8px 12px; border:0; border-radius:6px; color:inherit; font:inherit; line-height:1.7; text-align:left; overflow-wrap:anywhere; background:var(--dsw-alias-bg-layer-2); }
button.mw-result-line:hover { background:var(--mw-tint); cursor:pointer; }
.mw-result-line mark { color:#402900; background:#ffe199; border-radius:3px; }
.mw-meeting-list td { padding: 12px; vertical-align: middle; }
.mw-meeting-list th { padding: 10px 12px; font-size: 12px; background: var(--dsw-alias-bg-layer-2); }
.mw-meeting-list tbody tr:hover { background: var(--mw-tint); }
.mw-meeting-list td:first-child button { overflow-wrap: anywhere; }
.mw-root :is(button, .mw-btn) { transition: background-color .14s, color .14s, border-color .14s; }
@container workbench (max-width: 950px) {
  .mw-nav { order: 3; width: 100%; flex-wrap: nowrap; overflow: auto; padding: 4px; }
  .mw-topbar { gap: 5px; padding: 10px 14px 5px; }
  .mw-navbtn { flex: 1 0 auto; justify-content: center; padding: 6px 8px; }
}
@container workbench (max-width: 780px) {
  .mw-home-grid, .mw-home-stack { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .mw-page { padding: 14px; }
  .mw-page-head { gap: 10px; }
  .mw-filters { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mw-filters > div, .mw-filters .mw-select { grid-column: 1 / -1; width: 100%; }
  .mw-filters label { gap: 4px; }
  .mw-filters input[type=date] { flex: 1; padding-inline: 4px; font-size: 12px; }
  .mw-meeting-list :is(table, tbody) { display: block; }
  .mw-meeting-list thead { display: none; }
  .mw-meeting-list tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; padding: 12px; gap: 8px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
  .mw-meeting-list td { border: 0; padding: 0; overflow-wrap: anywhere; }
  .mw-meeting-list td:first-child { min-width: 0 !important; }
  .mw-meeting-list td:nth-child(3) { grid-column: 2; grid-row: 1; }
  .mw-meeting-list td:nth-child(4), .mw-meeting-list td:last-child { grid-column: 1 / -1; }
}
@container workbench (max-width: 560px) {
  .mw-nav { padding: 0; }
  .mw-navbtn { padding: 5px 2px; }
  .mw-dashboard .mw-page-head { margin: 0 0 14px; }
  .mw-dashboard .mw-page-head > .mw-row { width: 100%; }
  .mw-dashboard .mw-page-head .mw-btn { flex: 1; }
  .mw-home-panel { padding: 12px 12px 6px; }
  .mw-home-head, .mw-home-row { gap: 6px; }
  .mw-week { gap: 2px; }
  .mw-home-row > svg { display: none !important; }
  .mw-dateblock { flex-basis: 50px; }
  .mw-filters input[type=date] { font-size: 11px; }
}
`
