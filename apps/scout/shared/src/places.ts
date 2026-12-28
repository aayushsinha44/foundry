export const regions = {
  worldwide: "Worldwide",
  "north-america": "North America",
  "latin-america": "Latin America",
  europe: "Europe",
  "asia-pacific": "Asia-Pacific",
  "middle-east": "Middle East",
  africa: "Africa",
} as const;
export type Region = keyof typeof regions;

type Countries = Record<string, readonly [name: string, region: Region]>;

/** The countries jobs are offered in, by ISO code. */
export const countries = {
  US: ["United States", "north-america"], CA: ["Canada", "north-america"],
  MX: ["Mexico", "latin-america"], BR: ["Brazil", "latin-america"], AR: ["Argentina", "latin-america"],
  CO: ["Colombia", "latin-america"], CL: ["Chile", "latin-america"], PE: ["Peru", "latin-america"],
  UY: ["Uruguay", "latin-america"], CR: ["Costa Rica", "latin-america"], EC: ["Ecuador", "latin-america"],
  DO: ["Dominican Republic", "latin-america"], GT: ["Guatemala", "latin-america"], PA: ["Panama", "latin-america"],
  GB: ["United Kingdom", "europe"], IE: ["Ireland", "europe"], DE: ["Germany", "europe"], FR: ["France", "europe"],
  ES: ["Spain", "europe"], PT: ["Portugal", "europe"], IT: ["Italy", "europe"], NL: ["Netherlands", "europe"],
  BE: ["Belgium", "europe"], LU: ["Luxembourg", "europe"], CH: ["Switzerland", "europe"], AT: ["Austria", "europe"],
  PL: ["Poland", "europe"], CZ: ["Czechia", "europe"], SK: ["Slovakia", "europe"], HU: ["Hungary", "europe"],
  RO: ["Romania", "europe"], BG: ["Bulgaria", "europe"], GR: ["Greece", "europe"], HR: ["Croatia", "europe"],
  SI: ["Slovenia", "europe"], RS: ["Serbia", "europe"], BA: ["Bosnia and Herzegovina", "europe"],
  ME: ["Montenegro", "europe"], MK: ["North Macedonia", "europe"], AL: ["Albania", "europe"], XK: ["Kosovo", "europe"],
  MD: ["Moldova", "europe"], UA: ["Ukraine", "europe"], EE: ["Estonia", "europe"], LV: ["Latvia", "europe"],
  LT: ["Lithuania", "europe"], SE: ["Sweden", "europe"], NO: ["Norway", "europe"], DK: ["Denmark", "europe"],
  FI: ["Finland", "europe"], IS: ["Iceland", "europe"], CY: ["Cyprus", "europe"], MT: ["Malta", "europe"],
  GE: ["Georgia", "europe"], AM: ["Armenia", "europe"], TR: ["Türkiye", "europe"],
  IN: ["India", "asia-pacific"], PK: ["Pakistan", "asia-pacific"], BD: ["Bangladesh", "asia-pacific"],
  LK: ["Sri Lanka", "asia-pacific"], NP: ["Nepal", "asia-pacific"], CN: ["China", "asia-pacific"],
  HK: ["Hong Kong", "asia-pacific"], TW: ["Taiwan", "asia-pacific"], JP: ["Japan", "asia-pacific"],
  KR: ["South Korea", "asia-pacific"], SG: ["Singapore", "asia-pacific"], MY: ["Malaysia", "asia-pacific"],
  ID: ["Indonesia", "asia-pacific"], TH: ["Thailand", "asia-pacific"], VN: ["Vietnam", "asia-pacific"],
  PH: ["Philippines", "asia-pacific"], KZ: ["Kazakhstan", "asia-pacific"], AU: ["Australia", "asia-pacific"],
  NZ: ["New Zealand", "asia-pacific"],
  IL: ["Israel", "middle-east"], AE: ["United Arab Emirates", "middle-east"], SA: ["Saudi Arabia", "middle-east"],
  QA: ["Qatar", "middle-east"], JO: ["Jordan", "middle-east"], LB: ["Lebanon", "middle-east"],
  EG: ["Egypt", "africa"], MA: ["Morocco", "africa"], TN: ["Tunisia", "africa"], NG: ["Nigeria", "africa"],
  GH: ["Ghana", "africa"], KE: ["Kenya", "africa"], ZA: ["South Africa", "africa"],
} as const satisfies Countries;
export type Country = keyof typeof countries;

/** Where a job can be done from: a country, or a whole region. */
export type Place = Country | Region;

const isRegion = (place: Place): place is Region => place in regions;

export const placeName = (place: Place) => (isRegion(place) ? regions[place] : countries[place][0]);

const countryCodes = Object.keys(countries) as Country[];
export const placeIds = [...(Object.keys(regions) as Region[]), ...countryCodes] as [Place, ...Place[]];

/** The places whose jobs suit someone in `place`: a country's own and its region's, or everything in a region. */
export function placesOpenTo(place: Place): Place[] {
  if (place === "worldwide") return [place];
  if (isRegion(place)) return [place, "worldwide", ...countryCodes.filter((code) => countries[code][1] === place)];
  return [place, countries[place][1], "worldwide"];
}
