const MW_CREATE_STYLE = MW_SETTINGS_STYLE + `
.mw-create-modal {
  --create-border: var(--dsw-alias-border-l2);
  --create-radius: var(--dsw-radius-md, 8px);
  background: var(--dsw-alias-bg-layer-1);
  min-width: 0;
  max-width: calc(100vw - 36px);
  max-height: min(90vh, calc(100dvh - 36px));
  border-radius: var(--dsw-radius-lg, 12px);
}
body[data-ds-dark-theme] .mw-create-modal { color-scheme: dark; }
.mw-create-modal .mw-modal-head { padding: 15px 20px; }
.mw-create-modal .mw-modal-head h2 { font-size: 17px; font-weight: 600; }
.mw-create-modal .mw-modal-body { padding: 20px; }
.mw-create-modal .mw-modal-foot { padding: 12px 20px; }
.mw-create-form { min-width: 0; margin: 0; padding: 0; border: 0; display: grid; gap: 15px; }
.mw-create-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
.mw-create-form .mw-field { min-width: 0; gap: 6px; }
.mw-create-form .mw-field-title { font-size: 13px; font-weight: 500; color: var(--dsw-alias-label-primary); }
.mw-create-form :is(.mw-input,.mw-textarea) { min-width: 0; min-height: 36px; padding: 7px 10px; border-radius: var(--create-radius); }
.mw-create-form :is(.mw-input,.mw-textarea):not(:focus) { border-color: var(--create-border); }
.mw-create-form .mw-input[aria-invalid] { border-color: var(--dsw-alias-state-error-primary); }
.mw-create-error { color: var(--dsw-alias-state-error-primary); font-size: 12px; margin-top: -10px; }
.mw-create-submit-error { margin-top: 12px; overflow-wrap: anywhere; }
.mw-create-more { justify-self: start; margin-left: -6px; color: var(--dsw-alias-label-secondary); }
.mw-create-footer, .mw-create-submit { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mw-create-footer { width: 100%; justify-content: space-between; }
.mw-create-submit { margin-left: auto; justify-content: end; }
.mw-create-footer .mw-btn { min-height: 34px; border-radius: var(--create-radius); }
@media (max-width: 460px) {
  .mw-create-modal .mw-modal-head, .mw-create-modal .mw-modal-body, .mw-create-modal .mw-modal-foot { padding-inline: 13px; }
  .mw-create-footer, .mw-create-submit { gap: 5px; }
  .mw-create-footer .mw-btn { padding-inline: 8px; }
}
`
