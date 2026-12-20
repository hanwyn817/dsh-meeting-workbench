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
.mw-detail .mw-record-head { border: none; padding: 12px 18px 4px; }
.mw-detail .mw-record-title { font-size: 18px; font-weight: 600; }
.mw-detail .mw-record-meta { margin: 2px 0 0 43px; font-size: 12px; }
.mw-detail .mw-save-state { color: var(--muted); font-size: 12px; }
.mw-detail-tabs { padding: 0 16px; flex: none; border-color: var(--line); }
.mw-detail-tabs .mw-tab { font-size: 13px; padding: 9px 12px; white-space: nowrap; }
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
.mw-body-edit { border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--surface); }
.mw-body-tools {
  position: sticky; top: 0; z-index: 1;
  background: inherit; border-radius: 7px 7px 0 0;
  padding: 8px; border-bottom: 1px solid var(--dsw-alias-border-l2);
}
.mw-body-prose { font-size: 14px; line-height: 1.9; white-space: pre-wrap; overflow-wrap: anywhere; }
.mw-body-prose[contenteditable] { padding: 14px 18px; min-height: 260px; outline-offset: -2px; }
.mw-body-prose p, .mw-body-prose div { margin: 0 0 6px; }
.mw-body-prose :is(h1,h2,h3) { margin: 12px 0 6px; font-weight: 650; line-height: 1.6; }
.mw-body-prose h1 { font-size: 18px; }
.mw-body-prose h2 { font-size: 16px; }
.mw-body-prose h3 { font-size: 14px; }
.mw-minutes, .mw-draft { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
.mw-minutes-bar { flex-wrap: wrap; }
.mw-minutes > .mw-notice { margin: 6px 12px 0 !important; max-height: 18%; overflow: auto; flex-shrink: 1; }
.mw-minutes-layout { flex: 1 0 45%; min-height: 0; display: flex; }
.mw-source { flex: none; width: clamp(290px, 32%, 480px); padding: 0 20px 24px; border-right: 1px solid var(--line); background: var(--dsw-alias-bg-layer-1); overflow-wrap: anywhere; }
.mw-source-title { position: sticky; top: 0; background: inherit; padding: 14px 0 8px; }
.mw-draft { container: draft / inline-size; }
.mw-sections { margin: 12px auto 4px; width: min(410px, 96%); }
.mw-draft-scroll { position: relative; padding: 0 max(22px, (100% - 840px) / 2) 32px; }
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
  .mw-sections .mw-toolbtn { padding: 0 3px; }
}
@container workbench (width < 900px) {
  .mw-source { position: absolute; inset: 0 auto 0 0; width: min(100%, 420px); z-index: 4; }
}
@container workbench (width < 800px) {
  .mw-record-body > .mw-side { position: absolute; inset: 0 0 0 auto; z-index: 4; }
  .mw-detail-tabs { flex-wrap: nowrap; overflow: auto; padding-inline: 5px; scrollbar-width: thin; }
  .mw-detail-tabs .mw-tab { padding: 8px; }
  .mw-detail .mw-record-meta, .mw-focus-head .mw-muted { display: none; }
  .mw-detail .mw-record-head { padding: 6px 10px 2px; }
  .mw-detail .mw-record-title-row { gap: 6px; }
  .mw-detail .mw-record-title { flex-basis: 135px; font-size: 16px; }
  .mw-minutes-bar { padding: 5px 8px; gap: 3px; }
}
@container workbench (width < 560px) {
  .mw-detail .mw-record-title { flex-basis: calc(100% - 40px); }
  .mw-detail .mw-save-state { margin-left: auto; }
  .mw-minutes-bar .mw-toolsep { display: none; }
  .mw-minutes-bar .mw-grow { flex-basis: 0; }
}
`
