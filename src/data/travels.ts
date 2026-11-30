// Places I've been. Edit these lists to update the Travels page.
//
// Countries: `name` is what the page shows; `atlas` is the name in the
// world-atlas dataset when it differs. Places too small to see at world scale
// (or folded into another country's shape, like Martinique into France) get a
// `dot` at [longitude, latitude] so they still show up.

export interface Country {
  name: string;
  atlas?: string;
  dot?: [number, number];
}

export const countries: Country[] = [
  { name: 'United States', atlas: 'United States of America' },
  { name: 'Canada' },
  { name: 'Mexico' },
  { name: 'Cayman Islands', atlas: 'Cayman Is.', dot: [-81.25, 19.31] },
  { name: 'Martinique', dot: [-61.02, 14.64] },
  { name: 'U.S. Virgin Islands', atlas: 'U.S. Virgin Is.', dot: [-64.9, 18.34] },
  { name: 'France' },
  { name: 'Italy' },
  { name: 'United Kingdom' },
  { name: 'Netherlands' },
  { name: 'Belgium' },
  { name: 'Andorra', dot: [1.52, 42.51] },
  { name: 'Spain' },
  { name: 'Germany' },
  { name: 'Czech Republic', atlas: 'Czechia' },
  { name: 'Slovenia' },
  { name: 'Slovakia' },
  { name: 'Austria' },
  { name: 'Hungary' },
  { name: 'Ukraine' },
  { name: 'Romania' },
  { name: 'Serbia' },
  { name: 'Bulgaria' },
  { name: 'Iceland' },
  { name: 'Estonia' },
  { name: 'Finland' },
  { name: 'Norway' },
  { name: 'Sweden' },
  { name: 'Denmark' },
  { name: 'Poland' },
  { name: 'Lithuania' },
  { name: 'Latvia' },
  { name: 'Rwanda', dot: [29.87, -1.94] },
  { name: 'Singapore', dot: [103.82, 1.35] },
  { name: 'Vietnam' },
  { name: 'Australia' },
  { name: 'New Zealand' },
];

export const states: string[] = [
  'Alabama', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
  'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Illinois', 'Kentucky',
  'Louisiana', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina',
  'Ohio', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
  'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia',
  'Washington', 'West Virginia', 'Wyoming',
];
