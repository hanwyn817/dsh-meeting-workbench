const MW_ITEM_STYLE = MW_EDITOR_STYLE + `
.mw-actions-page { padding-top: 22px; }
.mw-actions-page > * { max-width: 1100px; margin-inline: auto; }
.mw-actions-page .mw-page-head { margin-bottom: 6px; }
.mw-action-editor { container: actions / inline-size; }
.mw-action-tools { margin-bottom: 10px; }
.mw-actions-page .mw-action-tools {
  position: sticky; top: -22px; z-index: 1; padding-block: 10px;
  background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line);
}
.mw-actions-page .mw-field { scroll-margin-block: 90px; }
body[data-ds-dark-theme] :is(.mw-follow-page,.mw-action-editor,.mw-follow-local) { color-scheme: dark; }
@container workbench (width < 781px) {
  .mw-actions-page .mw-action-tools { top: -14px; }
}
.mw-detail .mw-action-entry { padding: 10px 14px; margin-bottom: 10px; border-radius: var(--dsw-radius-md, 8px); }
.mw-action-heading, .mw-action-toggle, .mw-field-status, .mw-action-source {
  display: flex; align-items: center; gap: 8px; min-width: 0;
}
.mw-action-heading { flex-wrap: wrap; gap: 6px; }
.mw-action-heading .mw-drag-handle { font-size: 17px; color: var(--muted); }
.mw-action-number { color: var(--muted); font-variant-numeric: tabular-nums; padding: 0 2px; }
.mw-action-toggle { flex: 1 1 130px; border: 0; background: transparent; text-align: left; padding: 5px 4px; border-radius: var(--radius); }
.mw-action-toggle:hover { background: var(--hover); }
.mw-action-toggle .mw-list-title, .mw-action-toggle .mw-list-sub { display: block; }
.mw-action-toggle .mw-list-title { font-size: 14px; font-weight: 500; }
.mw-action-toggle .mw-list-sub { font-size: 12px; }
.mw-field-status { gap: 4px; color: var(--muted); font-size: 12px; }
.mw-detail .mw-action-fields { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 14px; margin: 12px 0 6px; }
.mw-action-fields .mw-field:nth-child(-n+2) { grid-column: span 2; }
.mw-action-fields .mw-field-title { display: flex; align-items: center; gap: 6px; }
.mw-missing { font-size: 11px; color: var(--dsw-alias-state-warn-primary); }
.mw-detail .mw-action-fields :is(input,textarea) { padding: 7px 9px; line-height: 20px; font-size: 14px; }
.mw-detail .mw-action-fields textarea { field-sizing: content; min-height: 36px; max-height: 220px; }
.mw-action-source { align-items: baseline; flex-wrap: wrap; border-top: 1px solid var(--line); padding-top: 8px; margin-top: 14px; font-size: 12px; color: var(--muted); }
.mw-action-source summary { cursor: pointer; white-space: nowrap; }
.mw-detail .mw-quote { font-size: 13px; padding: 8px 12px; margin-top: 8px; line-height: 1.7; }
@container actions (width < 720px) {
  .mw-detail .mw-action-fields { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }
  .mw-detail .mw-action-entry { padding: 10px; }
}
@container actions (width < 460px) {
  .mw-action-toggle { order: 1; flex-basis: 100%; }
  .mw-field-status { margin-right: auto; }
  .mw-detail .mw-action-fields :is(input,textarea) { font-size: 13px; padding: 5px 7px; }
  .mw-action-tools { gap: 5px; }
  .mw-action-tools > .mw-grow { display: none; }
  .mw-action-tools > .mw-small { margin-right: auto; }
  .mw-action-source { gap: 2px; }
}
.mw-follow-sheet, .mw-follow-local { max-width: 1040px; margin: 0 auto; container: checklist / inline-size; }
.mw-follow-sheet h1 { margin: 6px 0 22px; }
.mw-follow-local > .mw-row { margin-bottom: 12px; }
.mw-follow-columns, .mw-follow-row {
  display: grid; grid-template-columns: 32px minmax(0, 1fr) minmax(160px, 32%);
  align-items: center; gap: 12px; padding: 10px 8px;
}
.mw-follow-columns { font-size: 12px; color: var(--dsw-alias-label-secondary); }
.mw-follow-columns :nth-child(2), .mw-follow-columns :last-child { padding-left: 7px; }
.mw-follow-row { border-top: 1px solid var(--dsw-alias-border-l2); }
.mw-follow-local .mw-follow-row { grid-template-columns: 24px minmax(0, 1fr) 28px; gap: 4px; padding-inline: 0; }
.mw-follow-row input { width: 16px; height: 16px; margin: 0; justify-self: center; accent-color: var(--mw-accent); cursor: pointer; }
.mw-follow-text, .mw-follow-link { padding: 6px; border: 1px solid transparent; background: transparent; border-radius: var(--dsw-radius-sm, 6px); min-width: 0; }
.mw-root .mw-follow-text { width: 100%; font-size: 14px; line-height: 1.65; resize: none; field-sizing: content; overflow-wrap: anywhere; }
.mw-follow-row[data-done=true] .mw-follow-text:not(:focus) { text-decoration: line-through; color: var(--dsw-alias-label-secondary); }
.mw-follow-link { display: flex; gap: 6px; align-items: center; color: var(--dsw-alias-label-secondary); text-align: left; }
.mw-follow-source { display: grid; min-width: 0; gap: 2px; }
.mw-follow-source time { font-size: 12px; }
.mw-follow-text:hover, .mw-follow-link:hover { background: var(--dsw-alias-interactive-bg-hover, var(--mw-tint)); }
.mw-follow-text:focus { outline: none; border-color: var(--dsw-alias-border-l3); box-shadow: 0 0 0 2px var(--mw-tint); }
@container checklist (width < 560px) {
  .mw-follow-columns { display: none; }
  .mw-follow-sheet .mw-follow-row { grid-template-columns: 22px minmax(0,1fr); gap: 0 6px; padding-inline: 0; }
  .mw-follow-link { grid-column: 2; justify-self: start; max-width: 100%; font-size: 12px; }
}
`
