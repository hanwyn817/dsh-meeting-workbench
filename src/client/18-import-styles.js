const MW_IMPORT_STYLE = MW_CALENDAR_STYLE + `
.mw-import {
  --line: var(--dsw-alias-border-l2);
  --hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --muted: var(--dsw-alias-label-secondary);
  --radius: var(--dsw-radius-sm, 6px);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
}
body[data-ds-dark-theme] .mw-import { color-scheme: dark; }
.mw-import-scroll { flex: 1; padding: 24px 28px; }
.mw-import-inner { max-width: 1100px; margin: 0 auto; }
.mw-import .mw-page-head { align-items: center; margin-bottom: 20px; }
.mw-import .mw-page-sub { font-size: 13px; }
.mw-import .mw-btn { min-height: 34px; font-size: 13px; gap: 5px; padding: 0 12px; border-radius: var(--dsw-radius-md, 8px); }
.mw-import .mw-btn-sm { min-height: 28px; font-size: 12px; padding: 0 10px; border-radius: var(--radius); }
.mw-import .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { background: transparent; border-color: transparent;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width,.5px) var(--dsw-alias-border-l3,var(--line)); }
.mw-import .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--hover); }
.mw-import .mw-btn-primary:hover:not(:disabled) { filter: none; }
.mw-import .mw-btn[aria-pressed=true] { background: var(--surface); font-weight: 500; }
.mw-import :is(.mw-input,.mw-textarea) { border-color: var(--line); min-width: 0; border-radius: var(--radius); }
.mw-import .mw-input { height: 34px; }
.mw-import .mw-notice { margin-top: 12px; overflow-wrap: anywhere; }
.mw-import-setup { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
.mw-import-switch { display: inline-flex; padding: 2px; gap: 2px; border-radius: var(--dsw-radius-lg,10px); background: var(--surface); }
.mw-import-switch button { display: flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 15px;
  border: 0; border-radius: var(--dsw-radius-md,8px); background: transparent; color: var(--muted); }
.mw-import-switch button:hover, .mw-import-switch button[aria-pressed=true] { color: var(--dsw-alias-label-primary); }
.mw-import-switch button[aria-pressed=true] { background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); font-weight: 500;
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l3); }
.mw-connection, .mw-import-filename { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--muted); }
.mw-connection { font-size: 12px; margin-left: 6px; }
.mw-import-range, .mw-import-connect, .mw-import-file, .mw-import-filters {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.mw-import-dates { display: grid; grid-template-columns: minmax(0, 150px) auto minmax(0, 150px); gap: 9px; align-items: center; }
.mw-import-range > .mw-btn { margin-left: auto; }
.mw-range-error { font-size: 12px; color: var(--dsw-alias-state-error-primary); }
.mw-import-connect { color: var(--muted); padding: 12px; background: var(--surface); border-radius: var(--radius); }
.mw-import-file { padding: 12px 14px; border-radius: var(--dsw-radius-md,8px); background: var(--surface); }
.mw-import-filename { flex: 1; }
.mw-import-file[data-loaded=false] { flex-direction: column; padding: 36px 12px; background: transparent; border: 1px dashed var(--dsw-alias-border-l3); }
.mw-import-file[data-loaded=false] .mw-import-filename { flex-direction: column; max-width: 100%; gap: 12px; }
.mw-import-file[data-drag=true] { outline: 1px solid var(--mw-accent); background: var(--mw-tint); }
.mw-import-empty { display: grid; justify-items: center; gap: 12px; padding: 48px 12px; color: var(--muted); text-align: center; }
.mw-import-results { margin-top: 18px; }
.mw-import-results h2 { font-size: 16px; font-weight: 600; margin: 0; }
.mw-import-filters { margin: 10px 0 14px; justify-content: space-between; }
.mw-import-search { position: relative; width: min(260px,100%); }
.mw-import-search svg { position: absolute; top: 10px; left: 10px; pointer-events: none; color: var(--muted); }
.mw-import-search input { padding-left: 32px; }
.mw-import-day + .mw-import-day { margin-top: 12px; }
.mw-import-day-title { display: flex; align-items: center; gap: 10px; background: var(--surface); padding: 7px 12px; font-size: 12px; font-weight: 500; border-radius: var(--radius); }
.mw-import-day-title span { color: var(--muted); font-weight: 400; }
.mw-import-row { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 0 10px; padding: 0 10px; }
.mw-import-row + .mw-import-row { border-top: 1px solid var(--line); }
.mw-import-row:hover { background: var(--hover); }
.mw-import-row[data-checked=true] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary, var(--mw-accent)) 6%, transparent); }
.mw-import-main { display: grid; grid-template-columns: 18px 100px minmax(0,1fr); gap: 12px; align-items: baseline; padding: 14px 0; }
label.mw-import-main { cursor: pointer; }
.mw-import-main input { width: 16px; height: 16px; margin: 0; align-self: start; margin-top: 3px; accent-color: var(--mw-accent); cursor: pointer; }
.mw-import-marker { color: var(--muted); align-self: start; margin-top: 4px; }
.mw-import-time { font-size: 12px; font-variant-numeric: tabular-nums; }
.mw-import-text { display: flex; align-items: baseline; gap: 10px; min-width: 0; white-space: nowrap; }
.mw-import-text strong, .mw-import-meta { overflow: hidden; text-overflow: ellipsis; }
.mw-import-text strong { font-size: 14px; font-weight: 500; }
.mw-import-meta { flex-shrink: 0; max-width: 40%; color: var(--muted); font-size: 12px; }
.mw-import-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: end; }
.mw-import .mw-badge-gray { color: var(--muted); background: var(--surface); }
.mw-import-description { grid-column: 1 / -1; margin: -7px 0 12px 142px; color: var(--muted); font-size: 12px; }
.mw-import-description summary { cursor: pointer; width: fit-content; }
.mw-import-description .mw-wrap { padding: 6px 0; max-height: 190px; overflow: auto; }
.mw-import-footer { flex: none; padding: 12px 28px; background: var(--dsw-alias-bg-base); border-top: 1px solid var(--line); }
.mw-import-review { display: grid; gap: 4px; padding: 10px 0; overflow-wrap: anywhere; }
.mw-import-review + .mw-import-review { border-top: 1px solid var(--line); }
.mw-change-list { background: var(--surface); padding: 12px; border-radius: var(--radius); margin: 8px 0; }
.mw-change-list > div { display: grid; grid-template-columns: 64px 1fr auto 1fr; gap: 8px; padding: 5px 0; }
.mw-change-list del { color: var(--muted); }
@container workbench (width < 825px) {
  .mw-import-scroll { padding: 16px; }
  .mw-import-footer { padding: 10px 16px; }
  .mw-import-search { width: 100%; }
  .mw-import-range { gap: 8px; }
  .mw-import-dates { width: 100%; grid-template-columns: minmax(0,1fr) auto minmax(0,1fr); }
  .mw-import-actions { max-width: 170px; gap: 4px; }
  .mw-import-file[data-loaded=true] .mw-import-filename { flex-basis: 100%; }
}
@container workbench (width < 610px) {
  .mw-import .mw-page-head { gap: 4px; align-items: start; }
  .mw-import .mw-page-head .mw-grow { flex: 1 1 150px; }
  .mw-import .mw-btn-sm { padding: 0 6px; }
  .mw-import .mw-input { font-size: 12px; padding-inline: 5px; }
  .mw-import .mw-import-search input { padding-left: 30px; }
  .mw-import-switch { width: 100%; }
  .mw-import-switch button { flex: 1; padding-inline: 4px; }
  .mw-import-row { grid-template-columns: minmax(0,1fr); padding: 10px 6px; gap: 6px; }
  .mw-import-main { grid-template-columns: 18px minmax(0,1fr); padding: 0; gap: 3px 8px; }
  .mw-import-text { grid-column: 2; }
  .mw-import-actions { justify-content: start; max-width: none; margin-left: 26px; }
  .mw-import-description { margin: 0 0 0 26px; }
  .mw-import-footer .mw-grow { display: none; }
  .mw-import-footer .mw-import-inner { display: grid; grid-template-columns: minmax(0,1fr) auto; }
  .mw-import-footer .mw-btn { justify-self: start; }
  .mw-import-footer .mw-btn-primary { justify-self: end; }
  .mw-import-footer [role=status] { overflow-wrap: anywhere; }
  .mw-import-file { padding: 10px 6px; }
  .mw-import-file .mw-row { gap: 4px; }
}
`
