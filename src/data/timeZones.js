// US time zones for the Map & Time Zones page. Each state is listed under the zone that covers
// most of it; split states also name their second zone and where it applies.

export const ZONES = [
  { id: 'ET', name: 'Eastern', abbr: 'ET', std: 'EST', dst: 'EDT', utc: -5, tz: 'America/New_York', color: '#3b82f6' },
  { id: 'CT', name: 'Central', abbr: 'CT', std: 'CST', dst: 'CDT', utc: -6, tz: 'America/Chicago', color: '#22c55e' },
  { id: 'MT', name: 'Mountain', abbr: 'MT', std: 'MST', dst: 'MDT', utc: -7, tz: 'America/Denver', color: '#f59e0b' },
  { id: 'PT', name: 'Pacific', abbr: 'PT', std: 'PST', dst: 'PDT', utc: -8, tz: 'America/Los_Angeles', color: '#a855f7' },
  { id: 'AKT', name: 'Alaska', abbr: 'AKT', std: 'AKST', dst: 'AKDT', utc: -9, tz: 'America/Anchorage', color: '#06b6d4' },
  { id: 'HT', name: 'Hawaii-Aleutian', abbr: 'HT', std: 'HST', dst: 'HST', utc: -10, tz: 'Pacific/Honolulu', color: '#ec4899' },
];

export const STATE_ZONE = {
  CT: 'ET', DE: 'ET', DC: 'ET', FL: 'ET', GA: 'ET', IN: 'ET', KY: 'ET', ME: 'ET', MD: 'ET', MA: 'ET', MI: 'ET', NH: 'ET', NJ: 'ET', NY: 'ET',
  NC: 'ET', OH: 'ET', PA: 'ET', RI: 'ET', SC: 'ET', VT: 'ET', VA: 'ET', WV: 'ET',
  AL: 'CT', AR: 'CT', IL: 'CT', IA: 'CT', KS: 'CT', LA: 'CT', MN: 'CT', MS: 'CT', MO: 'CT', NE: 'CT', ND: 'CT', OK: 'CT', SD: 'CT', TN: 'CT', TX: 'CT', WI: 'CT',
  AZ: 'MT', CO: 'MT', ID: 'MT', MT: 'MT', NM: 'MT', UT: 'MT', WY: 'MT',
  CA: 'PT', NV: 'PT', OR: 'PT', WA: 'PT',
  AK: 'AKT', HI: 'HT',
};

/** States whose clocks differ from their main zone (IANA zone for the main part). */
export const STATE_TZ = { AZ: 'America/Phoenix' };

/** Arizona (except the Navajo Nation) and Hawaii do not change clocks for daylight saving time. */
export const NO_DST = ['AZ', 'HI'];

export const SPLIT = {
  FL: { other: 'CT', where: 'Western panhandle (Pensacola)' },
  IN: { other: 'CT', where: 'Northwest (Gary) and southwest corners' },
  KY: { other: 'CT', where: 'Western half (Bowling Green, Paducah)' },
  MI: { other: 'CT', where: 'Four Upper Peninsula counties' },
  TN: { other: 'ET', where: 'East Tennessee (Knoxville, Chattanooga)' },
  KS: { other: 'MT', where: 'Four western counties' },
  NE: { other: 'MT', where: 'Western panhandle (Scottsbluff)' },
  ND: { other: 'MT', where: 'Southwest corner' },
  SD: { other: 'MT', where: 'Western half (Rapid City)' },
  TX: { other: 'MT', where: 'Far west (El Paso)' },
  ID: { other: 'PT', where: 'Northern panhandle (Coeur d’Alene)' },
  OR: { other: 'MT', where: 'Most of Malheur County' },
  AK: { other: 'HT', where: 'Western Aleutian Islands' },
};
