const MW_SETTINGS_STYLE = MW_IMPORT_STYLE + `
.mw-settings {
  --line: var(--dsw-alias-border-l2);
  --muted: var(--dsw-alias-label-secondary);
  --surface: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --radius: var(--dsw-radius-md,8px);
  flex: 1; padding: 0 28px; scroll-padding-block: 20px 90px;
}
body[data-ds-dark-theme] .mw-settings { color-scheme: dark; }
.mw-pref-layout { max-width: 1040px; margin: 0 auto; display: grid; grid-template-columns: 200px minmax(0,1fr); gap: 40px; align-items: start; }
.mw-pref-nav { position: sticky; top: 0; display: grid; gap: 3px; padding: 28px 0; }
.mw-pref-nav h1 { padding-left: 10px; margin: 0 0 17px; }
.mw-pref-nav button {
  display: flex; align-items: center; gap: 10px; white-space: nowrap; border: none; border-radius: var(--radius);
  padding: 10px 12px; color: var(--muted); background: transparent; text-align: start;
}
.mw-pref-nav button:hover { background: var(--dsw-alias-interactive-bg-hover,var(--surface)); }
.mw-pref-nav button[aria-current] { background: var(--surface); color: var(--dsw-alias-label-primary); font-weight: 500; }
.mw-pref-short { display: none; }
.mw-pref-dot { width: 6px; height: 6px; margin-left: auto; border-radius: 50%; background: var(--mw-accent); }
.mw-pref-body { min-width: 0; overflow-wrap: anywhere; padding-top: 28px; }
.mw-pref-body h2 { margin: 0; font-size: 20px; line-height: 30px; font-weight: 600; }
.mw-pref-body h3 { margin: 0; font-size: 15px; font-weight: 550; }
.mw-pref-body p { margin: 4px 0 0; color: var(--muted); font-size: 13px; line-height: 1.65; }
.mw-pref-body fieldset { border: 0; min-width: 0; margin: 0; padding: 0; }
.mw-pref-group { display: flex; flex-direction: column; gap: 16px; padding: 24px 0; }
.mw-pref-group + .mw-pref-group, .mw-pref-advanced, .mw-pref-footer { border-top: 1px solid var(--line); }
.mw-pref-line { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.mw-pref-line .mw-mono { overflow-wrap: anywhere; }
.mw-pref-line .mw-grow { min-width: 0; flex: 1 1 210px; }
.mw-pref-body .mw-grid2 { gap: 16px; }
.mw-pref-body .mw-field { gap: 7px; min-width: 0; }
.mw-pref-body .mw-field-title { font-size: 13px; color: inherit; font-weight: 500; }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea) { min-width: 0; min-height: 38px; padding: 7px 11px; border-radius: var(--radius); }
.mw-pref-body :is(.mw-input,.mw-select,.mw-textarea):not(:focus) { border-color: var(--line); }
.mw-pref-body .mw-select:disabled { color: var(--muted); background: var(--surface); }
.mw-pref-body input[type=number] { max-width: 160px; }
.mw-pref-body input[type=checkbox] { width: 16px; height: 16px; margin: 0; accent-color: var(--mw-accent); }
.mw-pref-body label.mw-pref-line { cursor: pointer; display: grid; grid-template-columns: auto 1fr; }
.mw-pref-body .mw-btn { font-size: 13px; min-height: 34px; padding: 0 13px; border-radius: var(--radius); }
.mw-pref-body .mw-btn:not(.mw-btn-ghost,.mw-btn-primary) { border-color: var(--line); background: transparent; }
.mw-pref-body .mw-btn:not(.mw-btn-primary):hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, var(--surface)); }
.mw-pref-surface { background: var(--surface); border-radius: var(--radius); padding: 16px; gap: 12px; }
.mw-pref-template + .mw-pref-template { border-top: 1px solid var(--line); padding-top: 16px; }
.mw-rewrite-rule { display: grid; gap: 6px; min-width: 0; }
.mw-rewrite-rule strong { font-size: 13px; font-weight: 500; }
.mw-rewrite-rule textarea { width: 100%; line-height: 1.65; resize: vertical; }
.mw-pref-advanced { padding: 18px 0; }
.mw-pref-body summary { cursor: pointer; font-weight: 500; }
.mw-pref-footer { position: sticky; bottom: 0; background: var(--dsw-alias-bg-base); padding: 14px 0; }
.mw-pref-footer .mw-grow { flex-basis: 100px; }
.mw-pref-feedback { display: flex; align-items: baseline; gap: 6px; max-height: 28vh; overflow: auto; }
.mw-pref-feedback svg { align-self: flex-start; margin-top: 3px; }
.mw-pref-feedback[role=alert] { color: var(--dsw-alias-state-error-primary); }
@container workbench (width < 860px) {
  .mw-settings { padding: 0 16px; scroll-padding-top: 70px; }
  .mw-pref-layout { display: block; }
  .mw-pref-nav { display: flex; overflow-x: auto; padding: 10px 0; z-index: 2; background: var(--dsw-alias-bg-base); border-bottom: 1px solid var(--line); }
  .mw-pref-nav h1, .mw-pref-nav button svg { display: none !important; }
  .mw-pref-nav button { padding: 7px 10px; gap: 5px; }
  .mw-pref-body { padding-top: 18px; }
  .mw-pref-group { padding: 18px 0; }
}
@container workbench (width < 580px) {
  .mw-pref-nav { justify-content: space-between; gap: 2px; }
  .mw-pref-nav button { position: relative; flex: 1 0 auto; justify-content: center; padding: 8px 4px; }
  .mw-pref-label { display: none; }
  .mw-pref-short { display: inline; }
  .mw-pref-dot { position: absolute; top: 3px; right: 3px; width: 5px; height: 5px; }
  .mw-pref-body .mw-grid2 { grid-template-columns: minmax(0,1fr); }
  .mw-pref-footer { justify-content: end; }
  .mw-pref-footer .mw-grow { flex-basis: 100%; }
  .mw-pref-footer .mw-grow:empty { display: none; }
  .mw-pref-body .mw-btn { padding: 0 10px; }
}
`
