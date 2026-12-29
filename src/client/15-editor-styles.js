// Match Harness compact controls and segmented tabs, with fallbacks for older hosts.
const MW_EDITOR_STYLE = MW_BASE_STYLE + `
.mw-detail {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-sm, 6px);
  --muted: var(--dsw-alias-label-secondary);
}
.mw-detail .mw-btn, .mw-detail .mw-toolbtn, .mw-detail .mw-iconbtn {
  min-height: 28px; font-size: 12px; line-height: 18px; border-radius: var(--radius);
}
.mw-detail .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) {
  background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--line));
}
.mw-detail .mw-iconbtn { width: 28px; flex: none; }
.mw-detail .mw-toolbtn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; flex: none; white-space: nowrap; }
.mw-detail :is(.mw-btn:not(.mw-btn-primary),.mw-toolbtn,.mw-iconbtn,.mw-annbtn):hover:not(:disabled),
.mw-detail .mw-toolbtn[aria-pressed=true] { color: var(--dsw-alias-label-primary); background: var(--hover); }
.mw-detail .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select) { min-width: 0; border-radius: var(--radius); border-color: var(--line); }
.mw-detail :is(.mw-input,.mw-textarea,.mw-select):focus { border-color: var(--mw-accent); box-shadow: 0 0 0 2px var(--mw-tint); }
.mw-detail .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-detail .mw-toolbtn:focus-visible { outline-offset: -2px; }
.mw-detail .mw-record-head { border: none; padding: 6px 16px 0; }
.mw-detail:has(.mw-focus-root) .mw-record-head .mw-meeting-switch { display: none; }
.mw-meeting-switch { display: inline-flex; flex: none; gap: 2px; border: 1px solid var(--line); border-radius: 7px; }
.mw-meeting-switch button:disabled { opacity: .32; }
.mw-switch-picker { position: relative; display: flex; }
.mw-switch-list {
  position: absolute; z-index: 30; top: calc(100% + 5px); left: 0; width: 330px; max-height: min(280px, 45vh);
  overflow: auto; overscroll-behavior: contain; padding: 4px; border: 1px solid var(--line);
  border-radius: 9px; background: var(--dsw-alias-bg-layer-1); box-shadow: 0 6px 24px #0002;
}
.mw-switch-list button {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 7px 9px; text-align: left;
  background: transparent; border: 0; border-radius: var(--radius); white-space: nowrap; outline-offset: -2px;
}
.mw-switch-list button span:first-child { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }
.mw-switch-list button span:last-child { overflow: hidden; text-overflow: ellipsis; }
.mw-switch-list button:hover { background: var(--hover); }
.mw-switch-list button[aria-current], .mw-switch-picker button[aria-expanded=true] { background: var(--mw-tint); color: var(--mw-accent); }
.mw-body-focus .mw-body-heading strong { max-width: min(42%, 480px); }
.mw-detail .mw-record-title { font-size: 18px; font-weight: 600; }
.mw-detail .mw-save-state { color: var(--muted); font-size: 12px; }
.mw-detail-tabs { padding: 0 16px; flex: none; border-color: var(--line); }
.mw-detail-tabs .mw-tab { font-size: 13px; padding: 6px 12px; white-space: nowrap; }
.mw-detail-tabs .mw-tab.mw-active { font-weight: 500; }
.mw-detail-tabs .mw-tab:hover { background: var(--hover); border-radius: var(--radius) var(--radius) 0 0; }
.mw-record-body, .mw-minutes-layout { position: relative; }
.mw-record-body { grid-template-rows: minmax(0, 1fr); }
.mw-editor-wrap { container: editor / inline-size; }
.mw-detail .mw-toolbar, .mw-minutes-bar, .mw-find, .mw-editor-footer {
  display: flex; align-items: center; flex: none; gap: 6px; padding: 7px 16px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-detail .mw-toolbar { flex-wrap: nowrap; }
.mw-format-tools, .mw-record-tools, .mw-sections { display: flex; align-items: center; gap: 2px; }
.mw-format-tools { flex: 1; overflow: auto; scrollbar-width: thin; }
.mw-record-tools { flex: none; }
.mw-detail .mw-toolsep { flex: none; background: var(--line); margin: 0 4px; }
.mw-detail .mw-editor { min-height: 0; padding: 26px max(24px, (100% - 780px) / 2) 64px; font-size: 15px; line-height: 1.9; }
.mw-detail .mw-editor:empty::before { color: var(--muted); }
.mw-detail .mw-editor::highlight(mw-search) { background: var(--dsw-static-amber-400, #f7ad31); color: #171717; }
.mw-find { flex-wrap: wrap; background: var(--surface); }
.mw-find .mw-input { flex: 1 1 110px; }
.mw-editor-footer { color: var(--muted); border-top: 1px solid var(--line); border-bottom: none; padding-block: 4px; font-size: 12px; gap: 16px; }
.mw-focus-head strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mw-focus-head .mw-btn { flex: none; }
.mw-detail .mw-selection-bar { background: var(--dsw-alias-bg-layer-3); border-radius: var(--dsw-radius-md, 8px); }
.mw-detail .mw-annbtn { padding: 5px 10px; font-size: 12px; }
.mw-detail .mw-side { border-color: var(--line); }
.mw-detail .mw-side-head { padding: 5px 10px; border-color: var(--line); }
.mw-detail .mw-side-tabs, .mw-sections { padding: 2px; border-radius: var(--dsw-radius-lg, 10px); background: var(--surface); }
.mw-detail .mw-side-tab, .mw-sections .mw-toolbtn {
  flex: 1; height: 30px; border-radius: var(--dsw-radius-md, 8px); font-size: 12px; padding: 0 6px; white-space: nowrap;
}
.mw-detail .mw-side-tab.mw-on, .mw-detail .mw-sections .mw-toolbtn[aria-current] {
  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); font-weight: 500;
}
.mw-detail .mw-side-scroll .mw-empty { border: none; }
.mw-detail .mw-side-scroll { padding: 12px; }
.mw-detail .mw-side-foot { padding: 8px 12px; }
.mw-side .mw-grid2 { grid-template-columns: minmax(0,1fr); }
.mw-detail .mw-item-card { padding: 12px; border-color: var(--line); }
.mw-detail .mw-item-head .mw-badge { white-space: normal; }
.mw-drawer-mask { position: absolute; inset: 0; z-index: 3; border: none; background: rgba(0,0,0,.18); }
.mw-body-edit { container: resolution / inline-size; }
.mw-root:has(.mw-body-focus) > .mw-topbar,
.mw-detail:has(.mw-body-focus) > :is(.mw-record-head,.mw-detail-tabs),
.mw-minutes:has(.mw-body-focus) :is(.mw-minutes-bar,.mw-sections),
.mw-draft-scroll:has(.mw-body-focus) > [data-section]:not([data-section=res]) { display: none; }
.mw-draft .mw-draft-scroll:has(.mw-body-focus) {
  flex: 1; padding: 0 max(12px, (100% - 1040px) / 2);
}
.mw-draft .mw-draft-scroll > [data-section=res]:has(.mw-body-focus) {
  height: 100%; padding: 12px 0; border: 0;
}
.mw-body-focus { display: flex; flex-direction: column; height: 100%; }
.mw-body-focus > .mw-body-paper { flex: 1; overflow: auto; overscroll-behavior: contain; }
.mw-body-focus .mw-body-prose[contenteditable] { min-height: 100%; font-size: 16px; }
.mw-body-heading { flex-wrap: wrap; margin-bottom: 12px; font-size: 15px; gap: 10px; }
.mw-body-tools, .mw-body-group { display: flex; align-items: center; gap: 2px; }
.mw-body-tools {
  position: sticky; top: 0; z-index: 1; flex-wrap: wrap; gap: 6px;
  background: var(--dsw-alias-bg-layer-1); border-bottom: 1px solid var(--line); padding: 5px 0;
}
.mw-body-group:first-child { border-right: 1px solid var(--line); padding-right: 6px; }
.mw-body-actions { margin-left: auto; flex-wrap: wrap; gap: 6px; }
.mw-tool-menu { position: relative; }
.mw-tool-options:not([hidden]) {
  display: grid; position: absolute; top: calc(100% + 4px); z-index: 6; min-width: 126px;
  border: 1px solid var(--line); border-radius: 8px; padding: 4px; background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 6px 20px #0002; max-height: 35vh; overflow: auto;
}
.mw-detail .mw-tool-options button { justify-content: flex-start; white-space: nowrap; }
.mw-detail .mw-body-tools .mw-toolbtn[aria-pressed=true] {
  color: var(--mw-accent); background: var(--mw-tint); font-weight: 600;
}
.mw-body-paper {
  position: relative; --inset: 0px;
}
.mw-body-edit:focus-within .mw-body-tools { border-color: var(--mw-accent); }
.mw-body-prose { font-size: 14px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-body-prose[contenteditable] {
  padding: 20px var(--inset) 32px; min-height: clamp(280px, 40vh, 480px);
  outline: none; caret-color: var(--mw-accent); cursor: text;
}
.mw-body-placeholder { position: absolute; top: 20px; left: var(--inset); pointer-events: none;
  color: var(--muted); font-size: 14px; line-height: 1.9; }
.mw-body-paper .mw-body-prose > :first-child { margin-top: 0; }
.mw-body-levels { flex-wrap: wrap; }
@container resolution (width < 680px) {
  .mw-body-levels:first-child { flex-basis: 100%; border-right: 0; padding: 0; }
}
@container resolution (width < 430px) {
  .mw-body-actions { gap: 2px; }
  .mw-body-actions > .mw-toolbtn + .mw-toolbtn { display:none; }
  .mw-detail .mw-body-tools .mw-toolbtn { padding-inline: 3px; }
}
.mw-body-prose p, .mw-body-prose div { margin: 0 0 6px; }
.mw-body-prose:not([contenteditable]) :is(h1,h2,h3) { margin: 12px 0 6px; font-weight: 650; line-height: 1.6; }
.mw-body-prose:not([contenteditable]) h1 { font-size: 18px; }
.mw-body-prose:not([contenteditable]) h2 { font-size: 16px; }
.mw-body-prose:not([contenteditable]) h3 { font-size: 14px; }
.mw-minutes, .mw-draft { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
.mw-minutes-bar {
  display: grid; grid-template-columns: 1fr minmax(0, 340px) 1fr;
  padding-block: 4px;
}
.mw-minutes-bar > .mw-toolbtn { justify-self: start; }
.mw-minutes-actions {
  grid-column: 3; justify-self: end; display: flex; align-items: center; gap: 6px;
}
@container workbench (width < 1040px) {
  .mw-minutes-actions .mw-action-label { display: none; }
}
.mw-minutes-bar .mw-tool-menu { z-index: 5; }
.mw-minutes-layout .mw-editor-footer { gap: 4px; padding: 3px 0; background: transparent; }
.mw-body-edit:not(.mw-body-focus) > .mw-editor-footer { background: var(--dsw-alias-bg-layer-1); }
@container draft (width >= 480px) {
  .mw-body-edit:not(.mw-body-focus) > .mw-editor-footer { position: sticky; bottom: 0; }
}
.mw-draft .mw-draft-scroll > [data-section=res] { padding-block: 0; border-top: 0; }
.mw-draft-scroll, .mw-body-paper { scroll-padding-block: 50px 42px; }
.mw-detail-tabs .mw-save-dot { display:inline-block; vertical-align:middle; background:var(--dsw-alias-state-success-primary,#25a36a); }
.mw-detail .mw-source-content, .mw-detail .mw-body-prose[contenteditable] { line-height: 1.8; }
.mw-source-content > :first-child { margin-top: 0; }
.mw-source-scroll { flex: 1; padding: 20px 0; color: color-mix(in srgb, var(--dsw-alias-label-primary) 78%, var(--muted)); }
.mw-source-title > .mw-row { gap: 2px; }
.mw-source-title strong { white-space:nowrap; }
.mw-source-title .mw-iconbtn[aria-pressed=true] { background: var(--mw-tint); color: var(--mw-accent); }

.mw-minutes > .mw-notice { margin: 6px 12px 0 !important; max-height: 18%; overflow: auto; flex-shrink: 1; }
.mw-minutes-layout { flex: 1 0 45%; min-height: 0; display: flex; }
.mw-source { display:flex; flex-direction:column; flex:none; width: clamp(290px, 32%, 480px); padding: 0 12px; border-right: 1px solid var(--line); background: var(--surface); overflow-wrap: anywhere; }
.mw-source.mw-source-split { position: static; padding-inline: 14px; }
.mw-resizer.mw-source-divider { flex-basis: 8px; touch-action: none; }
.mw-source-divider::after {
  content: ""; position: absolute; left: 2px; top: calc(50% - 20px);
  width: 4px; height: 40px; border-radius: 2px; background: var(--muted);
}
.mw-source-title { padding: 5px 0; border-bottom: 1px solid var(--line); }
.mw-source-search { gap: 2px; margin: 5px 0; }
.mw-source-search .mw-input { flex: 1; min-width: 0; width: 0; padding: 4px 6px; }
.mw-source-search .mw-xs { white-space: nowrap; font-variant-numeric: tabular-nums; }
.mw-source-content .mw-match { background: #ffe28b; color: #322300; }
.mw-source-content .mw-match.mw-current { background: #e77924; color: #181000; }
.mw-zoom { display: inline-flex; align-items: center; flex: none; font-variant-numeric: tabular-nums; }
.mw-detail .mw-zoom .mw-toolbtn { padding: 0 3px; min-width: 24px; font-size: 16px; }
.mw-detail .mw-zoom .mw-toolbtn:nth-child(2) { min-width: 42px; font-size: 12px; }
.mw-editor-footer { flex-wrap: wrap; }
.mw-draft { background: var(--dsw-alias-bg-layer-1); container: draft / inline-size; }
.mw-sections { width: min(340px, 100%); }
.mw-draft-scroll { position: relative; padding: 0 max(22px, (100% - 840px) / 2); }
.mw-draft .mw-draft-scroll > [data-section=act] { padding-bottom: 52px; }
.mw-draft-scroll > [data-section] { padding: 20px 0; outline: none; }
.mw-draft-scroll > [data-section] + [data-section] { border-top: 1px solid var(--line); }
.mw-doc-heading, .mw-draft .mw-section-title, [data-section=res] > .mw-row:first-child { margin-bottom: 14px; font-size: 15px; }
.mw-draft .mw-field { gap: 6px; }
.mw-draft :is(.mw-textarea,.mw-input) { font-size: 14px; padding: 7px 10px; }
.mw-draft .mw-textarea { field-sizing: content; min-height: 60px; max-height: 45vh; line-height: 1.75; }
.mw-draft-scroll > .mw-empty { border: none; margin: 12% auto 0; font-size: 14px; max-width: 460px; }
.mw-draft-scroll > .mw-empty strong { font-size: 18px; margin-bottom: 8px; }
.mw-draft-scroll > .mw-empty .mw-btn { margin-top: 10px; height: 36px; padding-inline: 14px; font-size: 14px; }
@container editor (width < 610px) {
  .mw-detail .mw-toolbar { padding-inline: 6px; }
  .mw-shortcuts { display: none; }
  .mw-detail .mw-editor { padding: 16px 16px 40px; }
  .mw-find .mw-input { flex-basis: 50%; }
}
@container draft (width < 620px) {
  .mw-draft-scroll { padding-inline: 14px; }
  .mw-draft .mw-grid2, .mw-draft .mw-grid3 { grid-template-columns: minmax(0,1fr); }
  .mw-draft :is(.mw-action-top-grid,.mw-action-short-grid) { grid-template-columns: minmax(0,1fr) !important; }
}
@container workbench (width < 900px) {
  .mw-minutes-bar { grid-template-columns: auto 1fr; }
  .mw-minutes-actions { grid-column: 2; gap: 3px; }
  .mw-sections { grid-column: 1 / -1; grid-row: 2; justify-self: center; }
  .mw-detail .mw-sections .mw-toolbtn { padding: 0 3px; }
  .mw-source { position: absolute; inset: 0 auto 0 0; width: min(100%, 420px); z-index: 4; }
}
@container workbench (width < 800px) {
  .mw-record-body > .mw-side { position: absolute; inset: 0 0 0 auto; z-index: 4; }
  .mw-detail-tabs { flex-wrap: nowrap; overflow: auto; padding-inline: 5px; scrollbar-width: thin; }
  .mw-detail-tabs .mw-tab { padding: 8px; }
  .mw-focus-head .mw-muted { display: none; }
  .mw-detail .mw-record-head { padding: 6px 10px 2px; }
  .mw-detail .mw-record-title-row { gap: 6px; }
  .mw-detail .mw-record-title { flex-basis: 135px; font-size: 16px; }
  .mw-minutes-bar { padding: 5px 8px; gap: 3px; }
}
@container workbench (width < 560px) {
  .mw-detail .mw-record-title { flex-basis: calc(100% - 134px); }
  .mw-minutes-actions > .mw-btn-ghost { padding-inline:5px; }
  .mw-minutes-actions > .mw-btn-primary { padding-inline:7px; }
  .mw-detail-tabs .mw-tab { padding: 6px; }
  .mw-detail .mw-save-state { margin-left: auto; }
  .mw-minutes-bar .mw-toolsep { display: none; }
  .mw-minutes-actions { flex-wrap: wrap; justify-content: flex-end; }
}

.mw-generation .mw-modal-body { display:flex; flex-direction:column; height:min(60vh,580px); gap:12px; }
.mw-gen-progress { background:var(--mw-tint); border-radius:8px; padding:10px 12px; }
.mw-gen-progress > .mw-row:first-child { min-height:26px; font-weight:500; }
.mw-gen-step { margin:5px 0 0 2px; gap:10px; }
.mw-gen-ok, .mw-gen-light { display:inline-flex; color:var(--dsw-alias-state-success-primary); }
.mw-gen-light { color:var(--mw-accent); animation:mw-gen-pulse 1.6s ease-in-out infinite; }
.mw-gen-caption { min-height:28px; padding-inline:4px; }
.mw-gen-scroll { min-height:min(100px,20vh); overflow:auto; flex:1; padding:0 6px 12px; user-select:text; overflow-anchor:none; }
.mw-gen-live .mw-body-prose > :last-child::after { content:''; display:inline-block; width:2px; height:1em; vertical-align:-.12em; background:var(--mw-accent); margin-left:3px; animation:mw-gen-pulse 1s infinite; }
.mw-gen-placeholder > div { height:11px; margin:12px 0 18px; background:var(--dsw-alias-border-l2); border-radius:4px; animation:mw-gen-pulse 2s infinite; }
.mw-gen-placeholder > div:first-child { height:16px; margin-bottom:24px; }
@keyframes mw-gen-pulse { 50% { opacity:.35; } }
@media (prefers-reduced-motion: reduce) {
  .mw-gen-placeholder > div, .mw-gen-light, .mw-gen-live .mw-body-prose > :last-child::after { animation:none; }
}
`
