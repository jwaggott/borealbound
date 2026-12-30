import {departureLabel} from '../data/trip.js';
import {packingGroups,groupNumbers} from '../data/equipment.js';
import {escape as e} from './shared.js';
import {reportStyles} from './report.js';
const groupsMarkup=state=>packingGroups(state.trip,state.gearPlan).map(group=>`<section><h3>${e(group.owner||'Not assigned')}</h3><ul>${group.items.map(item=>`<li><strong>${e(item.name)}</strong> — ${item.needed} planned, ${item.packed} marked packed, ${item.remaining} still to pack · ${e(item.source)}</li>`).join('')}</ul></section>`).join('')||'<p>No included items. Review the equipment plan.</p>';
export function packingHandoffMarkup(state,bodyOnly=false){
 if(bodyOnly)return groupsMarkup(state);
 return `<details class="packing-handoff"><summary>Packing handoff</summary><p>Included items grouped by who will bring them, with arrangements and quantities still to pack.</p><div id="packing-handoff-body">${groupsMarkup(state)}</div><button class="secondary" id="download-packing-handoff" type="button">Download packing handoff</button></details>`;
}
export function packingHandoffDocument(state){
 const {people}=groupNumbers(state.trip),title=state.trip.name||state.trip.destination||'Canoe trip';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${e(title)} packing handoff</title><style>${reportStyles}.journal-document li{overflow-wrap:anywhere}</style></head><body><article class="journal-document"><header><p class="report-brand">Boreal Bound · Packing handoff</p><h1>${e(title)}</h1><p>${e(departureLabel(state.trip))} · ${people} people</p><p>Counts and arrangements are entered by the planner; they do not confirm availability or readiness.</p></header>${groupsMarkup(state)}</article></body></html>`;
}
export function downloadPackingHandoff(state){
 const url=URL.createObjectURL(new Blob([packingHandoffDocument(state)],{type:'text/html;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='boreal-bound-packing-handoff.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
