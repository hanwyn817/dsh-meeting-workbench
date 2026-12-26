const MW_STYLE = MW_KNOWLEDGE_STYLE + `
.mw-record-body:has(> .mw-lookup) { display: flex; }
.mw-record-body:has(> .mw-lookup) > .mw-center { flex: 1; }
.mw-detail .mw-selection-bar { max-width: calc(100% - 8px); flex-wrap: wrap; }
.mw-annbtn.mw-lookup-trigger { display: inline-flex; align-items: center; gap: 4px; color: var(--mw-accent); border-left: 1px solid var(--dsw-alias-border-l1); }
.mw-kb-grid { position: relative; }
.mw-kb-grid:has(> .mw-lookup) > :is(.mw-kb-list,.mw-source-divider) { display: none; }
.mw-kb-tools .mw-toolbtn { display: inline-flex; align-items: center; gap: 4px; background: transparent; border: 0; }
.mw-kb-tools .mw-toolbtn:not(:disabled) { color: var(--mw-accent); }
.mw-lookup {
  --edge: var(--dsw-alias-border-l1, #ddd);
  position: relative; flex: none; display: flex; flex-direction: column; min-height: 0;
  border-left: 1px solid var(--edge); background: var(--dsw-alias-bg-layer-1, Canvas);
  color: var(--dsw-alias-label-primary, CanvasText); overflow-wrap: anywhere;
}
.mw-lookup.mw-lookup-drawer { position: absolute; inset: 0 0 0 auto; z-index: 85; box-shadow: -8px 0 24px #0002; }
.mw-lookup-edge { position: absolute; cursor: col-resize; touch-action: none; inset: 0 auto 0 -4px; width: 8px; z-index: 1; }
.mw-lookup-edge::after { content: ''; position: absolute; top: calc(50% - 20px); left: 2px; width: 4px; height: 40px; border-radius: 2px; background: var(--dsw-alias-label-tertiary,#bbb); }
.mw-lookup-edge:hover::after, .mw-lookup-edge:focus-visible::after { background: var(--mw-accent); }
.mw-lookup-head { padding: 11px 16px 12px; }
.mw-lookup-head strong { font-size: 15px; }
.mw-lookup-head form { margin-top: 10px; }
.mw-lookup-head input { flex: 1; min-width: 0; }
.mw-lookup-strip { flex-wrap: wrap; padding: 7px 16px; border-block: 1px solid var(--edge); }
.mw-lookup-strip .mw-select { width: auto; font-size: 12px; min-height: 26px; padding: 3px 6px; }
.mw-lookup-results:not([hidden]) { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.mw-lookup .mw-scroll { flex: 1; overscroll-behavior: contain; }
.mw-lookup-group { padding: 14px 16px 9px; border-bottom: 1px solid var(--edge); }
.mw-lookup-title { display: block; background: transparent; padding: 4px 0 8px; border: 0; width: 100%; text-align: left; font-weight: 600; font-size: 14px; overflow-wrap: anywhere; }
.mw-lookup-title:hover { color: var(--mw-accent); }
.mw-lookup-excerpt { margin: 3px 0 8px; padding: 9px 11px 5px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, #8881); }
.mw-lookup-excerpt .mw-row { margin-top: 4px; flex-wrap: wrap; gap: 4px; }
.mw-lookup-body { white-space: pre-wrap; line-height: 1.8; user-select: text; }
.mw-lookup article { padding: 20px 18px 48px; font-size: 14px; }
.mw-lookup h3 { margin: 5px 0 18px; }
.mw-lookup mark { color: #392807; background: #ffe298; border-radius: 2px; }
.mw-lookup mark.mw-kb-hit { color: #1f1001; background: #ff983e; }
.mw-lookup .mw-empty { margin: auto; padding: 20px; }
`
