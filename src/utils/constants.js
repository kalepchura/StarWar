export const API_CONFIG = {
  BASE_URL: 'https://swapi.dev/api',
  ENDPOINTS: {
    PEOPLE: '/people/',
    SEARCH: '/people/?search='
  }
};

export const FILTER_OPTIONS = {
  GENDER: [
    { value: '', label: '👥 Todos los géneros' },
    { value: 'male', label: '♂️ Masculino' },
    { value: 'female', label: '♀️ Femenino' },
    { value: 'n/a', label: '🔮 No especificado' }
  ],
  SORT_OPTIONS: [
    { value: 'name-asc', label: '🔤 Nombre (A-Z)' },
    { value: 'name-desc', label: '🔤 Nombre (Z-A)' },
    { value: 'mass-asc', label: '⚖️ Peso (Menor a Mayor)' },
    { value: 'mass-desc', label: '⚖️ Peso (Mayor a Menor)' }
  ]
};