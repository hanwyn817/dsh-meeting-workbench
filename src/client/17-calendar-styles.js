const MW_CALENDAR_STYLE = MW_ITEM_STYLE + `
.mw-calendar {
  --cal-line: var(--dsw-alias-border-l2);
  --cal-muted: var(--dsw-alias-label-secondary);
  --cal-hover: var(--dsw-alias-interactive-bg-hover, var(--mw-tint));
  --cal-module: var(--dsw-alias-bg-module-platform, var(--dsw-alias-bg-layer-2));
  --cal-radius: var(--dsw-radius-sm, 6px);
  display: flex; flex: 1; min-height: 0; font-variant-numeric: tabular-nums;
}
.mw-calendar-main { display: flex; flex: 1; min-width: 0; flex-direction: column; padding: 0 20px 20px; overflow: auto; }
.mw-calendar-head, .mw-agenda-head { display: flex; align-items: center; gap: 6px; min-height: 76px; flex: none; }
.mw-calendar-head { flex-wrap:wrap; position: sticky; top: 0; z-index: 2; background: var(--dsw-alias-bg-base); }
.mw-calendar :is(.mw-btn,.mw-iconbtn) { height: 28px; border-radius: var(--cal-radius); }
.mw-calendar .mw-iconbtn { width: 28px; }
.mw-calendar .mw-btn {
  padding-inline: 10px; background: transparent; border-color: transparent; font-size: 12px;
  box-shadow: inset 0 0 0 var(--dsh-hairline-width, .5px) var(--dsw-alias-border-l3, var(--cal-line));
}
.mw-calendar :is(.mw-btn,.mw-iconbtn,.mw-month-title,.mw-month-options button,.mw-agenda-row):hover:not(:disabled) { background: var(--cal-hover); }
.mw-month-picker { position: relative; }
.mw-root .mw-month-title { display: flex; gap: 8px; align-items: center; background: transparent; border: none;
  padding: 4px 6px; font-size: 20px; font-weight: 600; border-radius: var(--cal-radius); white-space: nowrap; }
.mw-cal-total { font-size: 12px; color: var(--cal-muted); }
.mw-month-popup { position: absolute; top: calc(100% + 5px); left: 0; width: 248px; padding: 12px;
  background: var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base)); border: 1px solid var(--cal-line);
  box-shadow: 0 6px 24px rgba(0,0,0,.13); border-radius: var(--dsw-radius-lg, 12px); text-align: center; }
.mw-month-options { display: grid; grid-template-columns: repeat(4,1fr); gap: 4px; margin-top: 10px; }
.mw-month-options button { height: 32px; background: transparent; border: none; border-radius: var(--cal-radius); }
.mw-month-options button[aria-pressed=true] { background: var(--cal-module); font-weight: 600; }
.mw-calendar-grid {
  display: grid; flex: 1 0 auto; min-height: calc(30px + var(--weeks) * 84px);
  grid-template-columns: repeat(7, minmax(0,1fr)); border: 1px solid var(--cal-line);
  border-radius: var(--dsw-radius-md, 8px); overflow: hidden;
}
.mw-cal-weekday { display: flex; align-items: center; justify-content: center; background: var(--cal-module); color: var(--cal-muted); font-size: 12px; }
.mw-cal-cell { scroll-margin-top: 76px; min-height: 84px; position: relative; display: flex; flex-direction: column; gap: 3px; padding: 5px;
  border-top: 1px solid var(--cal-line); min-width: 0; }
.mw-cal-cell:not(:nth-child(7n)) { border-right: 1px solid var(--cal-line); }
.mw-cal-cell[data-other=true] { color: var(--dsw-alias-label-tertiary, var(--cal-muted)); }
.mw-cal-cell:hover { background: var(--cal-hover); }
.mw-cal-cell[data-selected=true] { background: var(--cal-module); box-shadow: inset 0 0 0 1px var(--mw-accent); }
.mw-cal-day { display: flex; justify-content: space-between; align-items: center; padding: 0; border: none; background: transparent; }
.mw-cal-day::after { content: ''; position: absolute; inset: 0; }
.mw-calendar .mw-cal-day:focus-visible { outline: none; }
.mw-cal-day:focus-visible::after { outline: 2px solid var(--mw-accent); outline-offset: -2px; }
.mw-cal-number { display: grid; place-items: center; width: 25px; height: 25px; border-radius: 50%; font-weight: 500; }
.mw-cal-day[aria-current=date] .mw-cal-number { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.mw-cal-count { display: none; }
.mw-root .mw-cal-event, .mw-root .mw-cal-more { position: relative; display: flex; align-items: center; gap: 4px; text-align: left;
  padding: 2px 4px; border: none; border-radius: 4px; font-size: 11px; line-height: 16px; min-width: 0; white-space: nowrap; }
.mw-root .mw-cal-event {
  --event-color: var(--dsw-alias-state-business-primary, var(--mw-accent));
  background: color-mix(in srgb, var(--event-color) 9%, transparent); color: var(--dsw-alias-label-primary);
}
.mw-cal-event:is([data-status=draft],[data-status=to-organize]) { --event-color: var(--dsw-alias-state-warn-primary); }
.mw-cal-event[data-status=completed] { --event-color: var(--dsw-alias-state-success-primary); }
.mw-cal-event[data-status=archived] { --event-color: var(--cal-muted); color: var(--cal-muted); }
.mw-cal-event::before { content: ''; width: 2px; height: 12px; border-radius: 2px; flex: none; background: var(--event-color); }
.mw-root .mw-cal-event:hover { background: color-mix(in srgb, var(--event-color) 18%, transparent); }
.mw-root .mw-cal-more { color: var(--cal-muted); background: transparent; }
.mw-root .mw-cal-more:hover { color: var(--dsw-alias-label-primary); text-decoration: underline; }
.mw-agenda { width: clamp(284px, 26%, 380px); border-left: 1px solid var(--cal-line); display: flex; flex-direction: column; }
.mw-agenda-head { margin: 0 18px; }
.mw-agenda-head h2 { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: 17px; font-weight: 600; }
.mw-agenda-head h2 span { font-size: 13px; font-weight: 400; color: var(--cal-muted); }
.mw-agenda-list { flex: 1; padding: 0 12px 12px; }
.mw-agenda-row { display: grid; gap: 6px; padding: 14px 8px; text-align: left; width: 100%; border: none;
  border-top: 1px solid var(--cal-line); background: transparent; overflow-wrap: anywhere; }
.mw-agenda-row strong { font-size: 15px; font-weight: 500; }
.mw-agenda-row .mw-row { gap: 6px; }
.mw-agenda-row :is(.mw-badge-gray,.mw-badge-idle) { color: var(--cal-muted); background: var(--cal-module); }
.mw-agenda-row .mw-badge-blue { color: var(--dsw-alias-state-business-primary); }
.mw-cal-empty { display: grid; color: var(--cal-muted); justify-items: center; gap: 10px; border-top: 1px solid var(--cal-line); padding: 42px 0; }
@container workbench (width < 1050px) {
  .mw-calendar-main { padding-inline: 12px; }
  .mw-cal-cell { padding-inline: 3px; }
  .mw-cal-event span:not(.mw-ellipsis) { display: none; }
}
@container workbench (width < 870px) {
  .mw-calendar { display: block; padding: 0 14px; }
  .mw-calendar-main { padding: 0; overflow: visible; }
  .mw-calendar-head { min-height: 58px; }
  .mw-calendar-grid { min-height: calc(30px + var(--weeks) * 48px); flex: none; }
  .mw-cal-cell { scroll-margin-top: 58px; min-height: 48px; padding: 2px; }
  .mw-root .mw-cal-event, .mw-root .mw-cal-more { display: none; }
  .mw-cal-day { align-items: center; flex-direction: column; flex: 1; justify-content: start; }
  .mw-cal-count { display: block; font-size: 10px; line-height: 15px; color: var(--cal-muted); }
  .mw-cal-count::after { content: ' 场'; }
  .mw-agenda { width: 100%; border: none; }
  .mw-agenda-head { min-height: 68px; margin: 0 4px; }
  .mw-agenda-list { padding-inline: 0; overflow: visible; }
  .mw-cal-empty { padding: 20px 0; }
}
@container workbench (width < 480px) {
  .mw-cal-total { display: none; }
  .mw-calendar-head { gap: 2px; }
  .mw-root .mw-month-title { font-size: 17px; gap: 4px; padding-inline: 2px; }
  .mw-calendar { padding-inline: 10px; }
}
`
