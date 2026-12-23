/**
 * Time zones to choose from, by continent: the city browsers name the zone after, and its country.
 * Browsers have a list of their own, but it can't be searched by country and still says "Saigon".
 */
const CITIES: Record<string, string> = {
  America:
    'New_York:US Chicago:US Denver:US Phoenix:US Los_Angeles:US Anchorage:US Puerto_Rico:PR Toronto:CA Halifax:CA ' +
    'St_Johns:CA Winnipeg:CA Regina:CA Edmonton:CA Vancouver:CA Mexico_City:MX Cancun:MX Tijuana:MX Belize:BZ ' +
    'Guatemala:GT El_Salvador:SV Tegucigalpa:HN Managua:NI Costa_Rica:CR Panama:PA Nassau:BS Havana:CU Jamaica:JM ' +
    'Port-au-Prince:HT Santo_Domingo:DO Barbados:BB Port_of_Spain:TT Bogota:CO Guayaquil:EC Lima:PE Caracas:VE ' +
    'Guyana:GY Paramaribo:SR La_Paz:BO Manaus:BR Sao_Paulo:BR Santiago:CL Asuncion:PY Montevideo:UY ' +
    'Argentina/Buenos_Aires:AR Nuuk:GL',
  Atlantic: 'Azores:PT Cape_Verde:CV Reykjavik:IS',
  Europe:
    'London:GB Dublin:IE Lisbon:PT Madrid:ES Paris:FR Brussels:BE Amsterdam:NL Luxembourg:LU Berlin:DE Zurich:CH ' +
    'Vienna:AT Rome:IT Malta:MT Copenhagen:DK Oslo:NO Stockholm:SE Prague:CZ Bratislava:SK Warsaw:PL Budapest:HU ' +
    'Ljubljana:SI Zagreb:HR Sarajevo:BA Belgrade:RS Podgorica:ME Skopje:MK Tirane:AL Athens:GR Sofia:BG ' +
    'Bucharest:RO Chisinau:MD Kyiv:UA Helsinki:FI Tallinn:EE Riga:LV Vilnius:LT Minsk:BY Istanbul:TR ' +
    'Kaliningrad:RU Moscow:RU Samara:RU',
  Africa:
    'Casablanca:MA Dakar:SN Abidjan:CI Accra:GH Algiers:DZ Tunis:TN Lagos:NG Douala:CM Kinshasa:CD Luanda:AO ' +
    'Tripoli:LY Cairo:EG Khartoum:SD Kigali:RW Lusaka:ZM Harare:ZW Maputo:MZ Gaborone:BW Windhoek:NA ' +
    'Johannesburg:ZA Nairobi:KE Kampala:UG Dar_es_Salaam:TZ Addis_Ababa:ET Mogadishu:SO',
  Asia:
    'Nicosia:CY Beirut:LB Damascus:SY Amman:JO Jerusalem:IL Gaza:PS Baghdad:IQ Kuwait:KW Riyadh:SA Bahrain:BH ' +
    'Qatar:QA Aden:YE Tehran:IR Dubai:AE Muscat:OM Baku:AZ Tbilisi:GE Yerevan:AM Kabul:AF Karachi:PK Tashkent:UZ ' +
    'Ashgabat:TM Dushanbe:TJ Almaty:KZ Bishkek:KG Kolkata:IN Colombo:LK Kathmandu:NP Dhaka:BD Thimphu:BT Yangon:MM ' +
    'Ho_Chi_Minh:VN Bangkok:TH Phnom_Penh:KH Vientiane:LA Jakarta:ID Makassar:ID Jayapura:ID Singapore:SG ' +
    'Kuala_Lumpur:MY Brunei:BN Hong_Kong:HK Macau:MO Shanghai:CN Taipei:TW Manila:PH Ulaanbaatar:MN Tokyo:JP ' +
    'Seoul:KR Pyongyang:KP Dili:TL Yekaterinburg:RU Omsk:RU Novosibirsk:RU Krasnoyarsk:RU Irkutsk:RU Yakutsk:RU ' +
    'Vladivostok:RU Magadan:RU Kamchatka:RU',
  Indian: 'Antananarivo:MG Mauritius:MU Maldives:MV',
  Australia: 'Perth:AU Darwin:AU Adelaide:AU Brisbane:AU Sydney:AU Melbourne:AU Hobart:AU',
  Pacific:
    'Honolulu:US Pago_Pago:AS Tahiti:PF Marquesas:PF Guam:GU Port_Moresby:PG Guadalcanal:SB Noumea:NC Auckland:NZ ' +
    'Chatham:NZ Fiji:FJ Tongatapu:TO Apia:WS Kiritimati:KI',
}

/** Other names people search for, by country or city. */
const ALSO: Record<string, string> = {
  US: 'USA, Mỹ',
  GB: 'England, Scotland, Britain',
  AE: 'UAE',
  CI: 'Ivory Coast',
  CZ: 'Czech Republic',
  NL: 'Holland',
  TR: 'Turkey',
  UTC: 'GMT',
  New_York: 'Washington, Boston, Miami, Eastern, EST, EDT, ET',
  Chicago: 'Texas, Houston, Dallas, Central, CST, CDT, CT',
  Denver: 'Colorado, Utah, Mountain, MST, MDT, MT',
  Phoenix: 'Arizona',
  Los_Angeles: 'LA, California, San Francisco, Seattle, Las Vegas, Pacific, PST, PDT, PT',
  Anchorage: 'Alaska',
  Honolulu: 'Hawaii',
  Toronto: 'Montreal, Ottawa',
  Edmonton: 'Calgary',
  Sao_Paulo: 'Rio de Janeiro, Brasilia',
  London: 'GMT, BST',
  Berlin: 'Frankfurt, Munich, Hamburg, CET, CEST',
  Zurich: 'Geneva',
  Madrid: 'Barcelona',
  Rome: 'Milan',
  Athens: 'EET, EEST',
  Kyiv: 'Kiev',
  Moscow: 'MSK',
  Johannesburg: 'Cape Town',
  Jerusalem: 'Tel Aviv',
  Qatar: 'Doha',
  Dubai: 'Abu Dhabi',
  Kolkata: 'Calcutta, Mumbai, Delhi, Bangalore, IST',
  Ho_Chi_Minh: 'Viet Nam, Hanoi, Ha Noi, Saigon, Sai Gon, Da Nang, HCM',
  Makassar: 'Bali, Denpasar',
  Shanghai: 'Beijing, Shenzhen',
  Tokyo: 'Osaka, JST',
  Sydney: 'Canberra, AEST, AEDT',
  Auckland: 'Wellington',
}

/** Listed first: the main forex sessions, and UTC. */
const MAIN = ['America/New_York', 'Europe/London', 'Asia/Tokyo', 'Australia/Sydney', 'UTC']

/** Tells the day (yyyy-MM-dd), time (HH:mm) and offset (GMT+7) in a time zone. null = the device's own. */
export function zoneClock(zone: string | null) {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: zone ?? undefined,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'shortOffset',
  })
  return (date: Date) => {
    const p = Object.fromEntries(format.formatToParts(date).map((x) => [x.type, x.value]))
    return {
      day: `${p.year}-${p.month}-${p.day}`,
      time: `${p.hour}:${p.minute}`,
      offset: p.timeZoneName.replace(/^GMT$/, 'GMT+0'),
    }
  }
}
export type ZoneClock = ReturnType<typeof zoneClock>

/** "America/New_York" → "New York" */
export const zoneCity = (id: string) => id.split('/').pop()!.replaceAll('_', ' ')

export interface Zone {
  /** null = the device's own */
  id: string | null
  city: string
  country: string
  offset: string
  /** What it can be found by: whole names, and every word in them. */
  names: string[]
  words: string[]
  main: boolean
}

declare const Temporal: { Now: { zonedDateTimeISO(zone: string): { offset: string } } }

/** The offset a time zone has today: GMT+7 */
function offsetNow(zone: string): string {
  // Much faster, and the list needs 200 of these, but older browsers don't have it
  if ('Temporal' in globalThis) {
    const { offset } = Temporal.Now.zonedDateTimeISO(zone) // +07:00
    return `GMT${offset.replace(/([+-])0/, '$1').replace(':00', '')}`
  }
  return zoneClock(zone)(new Date()).offset
}

/** GMT-3:30 → -210 */
function minutes(offset: string): number {
  const [h, m = 0] = offset.slice(3).split(':').map(Number)
  return h * 60 + Math.sign(h) * m
}

/** Lower case, without accents: "Nhật Bản" → "nhat ban" */
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')

/** The device's zone, the picked one and the main ones, then all others from west to east. */
export function listZones(picked: string | null): Zone[] {
  const first = [...new Set([picked, ...MAIN])]
  const english = new Intl.DisplayNames('en', { type: 'region', style: 'short' })
  // Countries can also be searched in the languages of the browser
  const languages = ['en', ...navigator.languages].map((l) => new Intl.DisplayNames(l, { type: 'region' }))

  const zone = (id: string, code = '') => {
    const offset = offsetNow(id)
    const city = zoneCity(id)
    const country = code && english.of(code)!
    const also = [ALSO[code], ALSO[city.replaceAll(' ', '_')]].flatMap((list) => list?.split(', ') ?? [])
    const countries = code ? [code, country, ...languages.map((l) => l.of(code)!)] : []
    const names = [city, ...also, ...countries, offset.slice(3)].map(plain)
    // The id adds the continent; without spaces, "hongkong" finds Hong Kong
    const words = [...names, plain(city.replaceAll(' ', '')), ...plain([id, ...names].join(' ')).split(/[\s/_()]+|\b-/)]
    return { id, city, country: country === city ? '' : country, offset, names, words, main: first.includes(id) }
  }

  const zones: Zone[] = [zone('UTC')]
  for (const [area, cities] of Object.entries(CITIES)) {
    for (const [city, code] of cities.split(' ').map((c) => c.split(':'))) {
      try {
        zones.push(zone(`${area}/${city}`, code))
      } catch {} // An older browser may not know this one
    }
  }
  const rank = (z: Zone) => (z.main ? first.indexOf(z.id) : first.length)
  zones.sort((a, b) => rank(a) - rank(b) || minutes(a.offset) - minutes(b.offset) || a.city.localeCompare(b.city))

  const { offset } = zoneClock(null)(new Date())
  return [{ id: null, city: 'This device', country: 'automatic', offset, names: [], words: [], main: true }, ...zones]
}

/** Zones where every word typed starts one of their words. Those called exactly that come first. */
export function findZones(zones: Zone[], query: string): Zone[] {
  const typed = plain(query)
    .replace(/(?:^|\s|gmt|utc)\s*([+-])(?:0(?=\d))?(\d*)(?::00)?/g, ' $1$2') // "GMT+07:00" → "+7"
    .split(/[\s,/_()]+/)
    .filter(Boolean)
  const exact = (z: Zone) => Number(z.names.includes(typed.join(' ')))
  return zones.filter((z) => typed.every((t) => z.words.some((w) => w.startsWith(t)))).sort((a, b) => exact(b) - exact(a))
}
