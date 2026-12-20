export function minutesToSeconds(minutes:number):number{
 const finite=Number.isFinite(minutes)?Math.floor(minutes):1;
 return Math.max(1,Math.min(180,finite))*60;
}
