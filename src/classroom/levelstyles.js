/*
  Szintenkénti megjelenés (szint = hányszor ért célba a diák).
  Metró: a kocsi színe változik; futópálya: a pálya burkolata (rekortán, beton, fű, erdei ösvény, homok, hó).
  Hat szint után körbeér.
*/
export const CARS = [
  { name: 'Classic red', body: '#F7F3EC', stripe: '#C8372D', skirt: '#1F2E6E' },
  { name: 'Sunset orange', body: '#FFF4E6', stripe: '#E0782F', skirt: '#5A2E1A' },
  { name: 'Ocean blue', body: '#EAF3FB', stripe: '#2E7BD6', skirt: '#173A6B' },
  { name: 'Forest green', body: '#EEF6EE', stripe: '#2F8F5B', skirt: '#1E4A33' },
  { name: 'Royal purple', body: '#F4EEFA', stripe: '#7A4FC9', skirt: '#3A2468' },
  { name: 'Gold', body: '#FFF8E1', stripe: '#E0A92E', skirt: '#6B4A0E' },
]
export const SURFACES = [
  { id: 'tartan', name: 'Tartan track' },
  { id: 'concrete', name: 'Concrete' },
  { id: 'grass', name: 'Grass' },
  { id: 'forest', name: 'Forest trail' },
  { id: 'sand', name: 'Beach sand' },
  { id: 'snow', name: 'Snow' },
]
export const carOf = (finishes) => CARS[((finishes % CARS.length) + CARS.length) % CARS.length]
export const surfaceOf = (finishes) => SURFACES[((finishes % SURFACES.length) + SURFACES.length) % SURFACES.length]
export const carVars = (car) => ({ '--c-body': car.body, '--c-stripe': car.stripe, '--c-skirt': car.skirt })
