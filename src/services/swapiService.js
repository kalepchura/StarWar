import axios from 'axios';
import { API_CONFIG } from '../utils/constants';

class SwapiService {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.cache = new Map();
  }

  /**
   * Obtener TODOS los personajes con paginación automática
   */
  async getAllCharacters() {
    const cacheKey = 'all_characters';
    
    // Verificar cache
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      let allCharacters = [];
      let nextUrl = `${this.baseURL}${API_CONFIG.ENDPOINTS.PEOPLE}`;
      
      console.log('🌍 Cargando personajes de SWAPI...');
      
      while (nextUrl) {
        const response = await axios.get(nextUrl);
        allCharacters = [...allCharacters, ...response.data.results];
        nextUrl = response.data.next;
        console.log(`📥 Cargada página con ${response.data.results.length} personajes`);
      }
      
      const processedData = this.processCharacters(allCharacters);
      
      // Guardar en cache
      this.cache.set(cacheKey, {
        data: processedData,
        timestamp: Date.now()
      });
      
      console.log(`✅ Total cargado: ${processedData.length} personajes`);
      return processedData;
    } catch (error) {
      console.error('❌ Error fetching all characters:', error);
      throw new Error('No se pudieron cargar los personajes. Verifica tu conexión.');
    }
  }

  /**
   * Búsqueda en tiempo real
   */
  async searchCharacters(searchTerm) {
    if (!searchTerm.trim()) {
      return await this.getAllCharacters();
    }

    const cacheKey = `search_${searchTerm}`;
    
    if (this.isCacheValid(cacheKey)) {
      return this.cache.get(cacheKey).data;
    }

    try {
      console.log(`🔍 Buscando: "${searchTerm}"`);
      const response = await axios.get(
        `${this.baseURL}${API_CONFIG.ENDPOINTS.SEARCH}${encodeURIComponent(searchTerm)}`
      );
      
      const processedData = this.processCharacters(response.data.results);
      
      this.cache.set(cacheKey, {
        data: processedData,
        timestamp: Date.now()
      });
      
      console.log(`✅ Búsqueda encontrada: ${processedData.length} resultados`);
      return processedData;
    } catch (error) {
      console.error('❌ Error searching characters:', error);
      throw new Error('Error en la búsqueda. Intenta nuevamente.');
    }
  }

  /**
   * Procesamiento elegante de datos
   */
  processCharacters(characters) {
    return characters
      .map(character => ({
        id: this.extractId(character.url),
        name: character.name,
        gender: character.gender,
        mass: this.parseNumber(character.mass),
        height: this.parseNumber(character.height),
        birthYear: character.birth_year,
        films: character.films?.length || 0,
        url: character.url,
        eyeColor: character.eye_color,
        skinColor: character.skin_color
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Utilidades privadas
   */
  extractId(url) {
    if (!url) return Math.random().toString(36);
    const matches = url.match(/\/(\d+)\/$/);
    return matches ? matches[1] : Math.random().toString(36);
  }

  parseNumber(value) {
    if (!value || value === 'unknown' || value === 'none') return 0;
    const parsed = parseInt(value.replace(/,/g, ''));
    return isNaN(parsed) ? 0 : parsed;
  }

  isCacheValid(key) {
    const cached = this.cache.get(key);
    if (!cached) return false;
    
    return (Date.now() - cached.timestamp) < API_CONFIG.CACHE_TIMEOUT;
  }

  clearCache() {
    this.cache.clear();
    console.log('🗑️ Cache limpiado');
  }
}

// Patrón Singleton - una única instancia
export default new SwapiService();