const MW_KNOWLEDGE_STYLE = MW_CREATE_STYLE + `
.mw-kb {
  --kb-line: var(--dsw-alias-border-l1, #dedede);
  --kb-surface: var(--dsw-alias-bg-layer-1, Canvas);
  display: flex; flex-direction: column; min-height: 0; flex: 1;
  background: var(--dsw-alias-bg-base); padding: 18px 24px; gap: 14px; overflow: auto;
}
.mw-kb-head .mw-page-title { margin-right: 4px; }
.mw-kb-search { flex: 1 1 300px; position: relative; }
.mw-kb-search svg { position: absolute; top: 9px; left: 11px; color: var(--dsw-alias-label-secondary); }
.mw-kb-search input { padding: 7px 10px 7px 35px; min-height: 34px; }
.mw-kb-filters :is(select,input[type=date]) { width: auto; min-height: 33px; }
.mw-kb-grid { display: flex; flex: 1; min-height: 230px; overflow: hidden; border: 1px solid var(--kb-line); border-radius: 10px; }
.mw-kb-list, .mw-kb-reader { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.mw-kb-list { flex: none; width: var(--kb-width, clamp(260px, 31%, 400px)); border-right: 1px solid var(--kb-line); }
.mw-kb-grid > .mw-source-divider { --muted: var(--dsw-alias-label-tertiary, #a2a8b1); }
.mw-root:has(.mw-kb-full) > .mw-topbar,
.mw-kb-full :is(.mw-kb-head, .mw-kb-filters, .mw-kb-list, .mw-resizer) { display: none; }
.mw-kb.mw-kb-full { padding: 0; }
.mw-kb-full .mw-kb-grid { border: 0; border-radius: 0; }
.mw-kb-full .mw-kb-paper article { max-width: 960px; }
.mw-kb-reader { flex: 1; background: var(--kb-surface); }
.mw-kb-tools { padding: 7px 14px; border-bottom: 1px solid var(--kb-line); min-height: 44px; flex: none; display: flex; align-items: center; }
.mw-kb-grid .mw-empty { margin: auto; border: none; }
.mw-kb-row { display: block; width: 100%; border: none; text-align: left; padding: 13px 16px; background: transparent;
  border-bottom: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-row:hover { background: var(--dsw-alias-bg-layer-2); }
.mw-kb-row[aria-current=true] { box-shadow: inset 3px 0 var(--mw-accent); background: color-mix(in srgb, var(--mw-accent) 9%, transparent); }
.mw-kb-row strong { display: block; margin: 4px 0; font-size: 14px; }
.mw-kb-row .mw-small { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.mw-kb mark { background: #ffe298; color: #392807; border-radius: 2px; }
.mw-kb mark.mw-kb-hit { background: #ff983e; color: #1f1001; }
.mw-kb-paper { flex: 1; padding: 24px clamp(16px, 4%, 52px) 60px; overflow-wrap: anywhere; }
.mw-kb-paper article { max-width: 780px; margin: auto; }
.mw-kb-paper h2 { font-size: 19px; margin: 0 0 5px; }
.mw-kb-text { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.95; margin: 18px 0; }
.mw-kb-form { display: grid; grid-template-columns: minmax(0,1fr); gap: 14px; }
.mw-kb-preview { max-height: 46vh; margin-top: 10px; }
.mw-kb-import-row { display: grid; grid-template-columns: minmax(0,1fr) minmax(80px, 24%) 100px;
  gap: 10px; padding: 9px 4px; align-items: start; border-top: 1px solid var(--kb-line); overflow-wrap: anywhere; }
.mw-kb-import-row summary { cursor: pointer; line-height: 2; }
.mw-kb-import-row .mw-kb-text { margin: 8px 0; font-size: 13px; }
@container workbench (width < 720px) {
  .mw-kb { padding: 10px; gap: 8px; }
  .mw-kb-list { width: 100%; border: none; }
  .mw-kb-grid:has(.mw-empty) .mw-kb-list { display: none; }
  .mw-kb-import-row { grid-template-columns: 1fr 96px; }
  .mw-kb-import-row details { grid-column: 1/-1; }
}
`
