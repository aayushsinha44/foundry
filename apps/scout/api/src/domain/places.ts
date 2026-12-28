import { countries, type Country, type Place } from "@scout/shared";

/** Other names for a country, and cities that stand for one. Lower case. */
const aliases: Partial<Record<Country, string[]>> = {
  US: [
    "united states of america", "u.s.", "u.s.a.", "san francisco", "bay area", "new york", "nyc", "seattle", "boston", "austin", "chicago", "denver",
    "los angeles", "atlanta", "miami", "dallas", "houston", "portland", "philadelphia", "pittsburgh", "san diego", "san jose", "palo alto", "mountain view",
    "menlo park", "alabama", "alaska", "arizona", "arkansas", "california", "colorado", "connecticut", "delaware", "florida", "hawaii", "idaho", "illinois",
    "indiana", "iowa", "kansas", "kentucky", "louisiana", "maine", "maryland", "massachusetts", "michigan", "minnesota", "mississippi", "missouri", "montana",
    "nebraska", "nevada", "new hampshire", "new jersey", "new mexico", "north carolina", "north dakota", "ohio", "oklahoma", "oregon", "pennsylvania",
    "rhode island", "south carolina", "south dakota", "tennessee", "texas", "utah", "vermont", "virginia", "washington", "wisconsin", "wyoming",
  ],
  CA: ["toronto", "vancouver", "montreal", "montréal", "ottawa", "calgary", "ontario", "quebec", "british columbia", "alberta"],
  MX: ["mexico city", "guadalajara", "monterrey"], BR: ["brasil", "são paulo", "sao paulo"], AR: ["buenos aires"], CO: ["bogotá", "bogota", "medellín", "medellin"],
  GB: ["great britain", "england", "scotland", "wales", "northern ireland", "london", "manchester", "edinburgh", "cambridge, uk", "bristol"],
  IE: ["dublin"], DE: ["berlin", "munich", "hamburg", "cologne", "frankfurt", "deutschland"], FR: ["paris"], ES: ["barcelona", "madrid"],
  PT: ["lisbon", "porto"], IT: ["milan", "rome"], NL: ["the netherlands", "holland", "amsterdam", "utrecht"], BE: ["brussels"], CH: ["zurich", "zürich", "geneva"],
  AT: ["vienna"], PL: ["warsaw", "krakow", "kraków", "wroclaw", "wrocław"], CZ: ["czech republic", "prague"], HU: ["budapest"], RO: ["bucharest"],
  BG: ["sofia"], GR: ["athens"], RS: ["belgrade"], BA: ["bosnia & herzegovina", "bosnia"], MK: ["macedonia"], UA: ["kyiv"], EE: ["tallinn"], LT: ["vilnius"],
  SE: ["stockholm"], NO: ["oslo"], DK: ["copenhagen"], FI: ["helsinki"], TR: ["turkey", "istanbul"],
  IN: ["bangalore", "bengaluru", "hyderabad", "mumbai", "pune", "chennai", "gurgaon", "gurugram", "noida", "delhi"], CN: ["shanghai", "beijing", "shenzhen"],
  JP: ["tokyo"], KR: ["korea", "seoul"], VN: ["viet nam", "ho chi minh", "hanoi"], ID: ["jakarta"], MY: ["kuala lumpur"], TH: ["bangkok"], PH: ["manila"],
  AU: ["sydney", "melbourne", "brisbane"], NZ: ["auckland"], IL: ["tel aviv"], AE: ["dubai", "abu dhabi"], EG: ["cairo"], NG: ["lagos"], KE: ["nairobi"], ZA: ["cape town"],
};

const regionNames: Record<string, Place[]> = {
  "north america": ["north-america"], namer: ["north-america"], americas: ["north-america", "latin-america"], latam: ["latin-america"], "latin america": ["latin-america"],
  "south america": ["latin-america"], europe: ["europe"], "european union": ["europe"], emea: ["europe", "middle-east", "africa"], apac: ["asia-pacific"],
  "asia pacific": ["asia-pacific"], "asia-pacific": ["asia-pacific"], asia: ["asia-pacific"], "middle east": ["middle-east"], africa: ["africa"],
  global: ["worldwide"], globally: ["worldwide"], worldwide: ["worldwide"], "world wide": ["worldwide"],
};

const names = new Map<string, Place[]>(Object.entries(regionNames));
for (const [code, [name]] of Object.entries(countries) as [Country, readonly [string, string]][]) {
  for (const alias of [name.toLowerCase(), ...(aliases[code] ?? [])]) names.set(alias, [code]);
}

/** The longest first, so that New Mexico is not Mexico, and South Africa is not Africa. */
const anyName = new RegExp(
  `(?<![\\p{L}\\d])(${[...names.keys()].sort((a, b) => b.length - a.length).map((name) => name.replaceAll(".", "\\.")).join("|")})(?![\\p{L}\\d])`,
  "giu",
);

/** Short forms, which only count in capitals: "US" is a place, and "us" is not. */
const shortNames: Record<string, Place> = { US: "US", USA: "US", UK: "GB", EU: "europe", UAE: "AE", AMER: "north-america", MX: "MX", MEX: "MX", IND: "IN", NZ: "NZ" };
const anyShortName = /\b(USA|US|UK|EU|UAE|AMER|MX|MEX|IND|NZ)\b/g;
const usState =
  /, ?(A[LKZR]|C[AOT]|D[CE]|FL|GA|HI|I[DLNA]|K[SY]|LA|M[EDAINSOT]|N[EVHJMYCD]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[TA]|W[AVIY])\b/;

/** The places a job's title and location name. Empty when they only say it is remote. */
export function placesIn(text: string): Place[] {
  const found = new Set<Place>([...text.matchAll(anyName)].flatMap(([name]) => names.get(name.toLowerCase())!));
  for (const [name] of text.matchAll(anyShortName)) found.add(shortNames[name]!);
  // Only when nothing else names a country, as many are also a country's code: "Berlin, DE".
  if (found.size === 0 && usState.test(text)) found.add("US");
  // The state, when it is beside the country.
  if (found.has("US")) found.delete("GE");
  // "Anywhere in Spain" is not worldwide.
  if (found.size === 0 && /\banywhere\b/i.test(text)) found.add("worldwide");
  return [...found];
}
