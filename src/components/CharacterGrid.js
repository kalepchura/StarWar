import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Alert, 
  Spinner, 
  Badge,
  Form
} from 'react-bootstrap';

import swapiService from '../services/swapiService';
import SearchBar from './SearchBar';
import CharacterGrid from './CharacterGrid';
import { useDebounce } from '../hooks/useDebounce';
import { FILTER_OPTIONS, DEFAULT_FILTERS } from '../utils/constants';

const StarWarsSearch = () => {
  // Estados principales
  const [characters, setCharacters] = useState([]);
  const [filteredCharacters, setFilteredCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Debouncing para búsqueda en tiempo real
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Cargar personajes iniciales al montar el componente
  useEffect(() => {
    loadInitialCharacters();
  }, []);

  // Efecto para búsqueda en tiempo real
  useEffect(() => {
    if (debouncedSearchTerm !== null) {
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  // Efecto para aplicar filtros cuando cambian los personajes o filtros
  useEffect(() => {
    applyFilters();
  }, [characters, filters]);

  /**
   * Cargar todos los personajes inicialmente
   */
  const loadInitialCharacters = async () => {
    setLoading(true);
    setError('');
    
    try {
      console.log('🚀 Iniciando carga de personajes...');
      const data = await swapiService.getAllCharacters();
      setCharacters(data);
      console.log('✅ Personajes cargados exitosamente');
    } catch (err) {
      console.error('❌ Error cargando personajes:', err);
      setError(err.message || 'Error al cargar los personajes');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Realizar búsqueda en tiempo real
   */
  const performSearch = async (term) => {
    if (term === '') {
      // Si el término está vacío, cargar todos los personajes
      await loadInitialCharacters();
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      console.log(`🔍 Ejecutando búsqueda: "${term}"`);
      const data = await swapiService.searchCharacters(term);
      setCharacters(data);
    } catch (err) {
      console.error('❌ Error en búsqueda:', err);
      setError(err.message || 'Error en la búsqueda');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Aplicar filtros a los personajes
   */
  const applyFilters = () => {
    if (!characters.length) {
      setFilteredCharacters([]);
      return;
    }

    let filtered = [...characters];

    // Filtro por género
    if (filters.gender) {
      filtered = filtered.filter(char => 
        char.gender.toLowerCase() === filters.gender.toLowerCase()
      );
    }

    // Filtro por peso mínimo
    if (filters.minMass) {
      filtered = filtered.filter(char => 
        char.mass >= parseInt(filters.minMass)
      );
    }

    // Filtro por altura mínima
    if (filters.minHeight) {
      filtered = filtered.filter(char => 
        char.height >= parseInt(filters.minHeight)
      );
    }

    // Ordenamiento
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'mass-asc':
          return a.mass - b.mass;
        case 'mass-desc':
          return b.mass - a.mass;
        case 'height-asc':
          return a.height - b.height;
        case 'height-desc':
          return b.height - a.height;
        default: // name-asc
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredCharacters(filtered);
  };

  /**
   * Manejar cambio de filtros
   */
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  /**
   * Limpiar todos los filtros
   */
  const clearFilters = () => {
    setSearchTerm('');
    setFilters(DEFAULT_FILTERS);
  };

  /**
   * Recargar todos los datos
   */
  const handleReload = async () => {
    swapiService.clearCache();
    await loadInitialCharacters();
  };

  // Estadísticas para mostrar
  const stats = {
    total: characters.length,
    filtered: filteredCharacters.length,
    hasSearch: debouncedSearchTerm && debouncedSearchTerm.length > 0,
    hasActiveFilters: filters.gender || filters.minMass || filters.minHeight
  };

  return (
    <Container fluid className="star-wars-bg py-4">
      <Row className="justify-content-center">
        <Col xl={10} lg={12}>
          {/* Tarjeta principal */}
          <Card className="shadow-lg border-0 overflow-hidden">
            {/* Header elegante */}
            <Card.Header className="bg-dark text-white py-4">
              <Row className="align-items-center">
                <Col>
                  <h1 className="h2 mb-1">🌌 Buscador de Personajes - Star Wars</h1>
                  <p className="mb-0 text-light opacity-75">
                    Laboratorio 12 - AJAX y Servicios Web | Búsqueda en Tiempo Real
                  </p>
                </Col>
                <Col xs="auto">
                  <Badge bg="warning" text="dark" className="fs-6 p-2">
                    {stats.filtered} / {stats.total} personajes
                  </Badge>
                </Col>
              </Row>
            </Card.Header>
            
            <Card.Body className="p-0">
              {/* Componente de búsqueda y filtros */}
              <div className="p-4 border-bottom">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onClearFilters={clearFilters}
                  loading={loading}
                />

                {/* Controles de ordenamiento y acciones */}
                <Row className="align-items-center g-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label className="fw-bold text-dark">
                        📊 Ordenar por
                      </Form.Label>
                      <Form.Select
                        value={filters.sortBy}
                        onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                        disabled={loading}
                      >
                        {FILTER_OPTIONS.SORT_OPTIONS.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  
                  <Col md={8} className="text-end">
                    <div className="d-flex gap-2 justify-content-end flex-wrap">
                      {/* Indicador de búsqueda activa */}
                      {stats.hasSearch && (
                        <Badge bg="info" className="fs-6 d-flex align-items-center">
                          🔍 "{debouncedSearchTerm}"
                        </Badge>
                      )}
                      
                      {/* Botón de recarga */}
                      <Button 
                        variant="outline-primary" 
                        onClick={handleReload}
                        disabled={loading}
                        className="d-flex align-items-center gap-2"
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" />
                            Cargando...
                          </>
                        ) : (
                          <>
                            📥 Recargar Todos
                          </>
                        )}
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>

              {/* Estados de carga y error */}
              {loading && characters.length === 0 && (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" size="lg" />
                  <p className="mt-3 text-muted fs-5">
                    🔍 Buscando en la galaxia...
                  </p>
                </div>
              )}

              {error && (
                <Alert variant="danger" className="mx-4 mt-3">
                  <Alert.Heading>❌ Error</Alert.Heading>
                  {error}
                  <hr />
                  <div className="d-flex gap-2">
                    <Button 
                      variant="outline-danger" 
                      size="sm" 
                      onClick={handleReload}
                    >
                      Reintentar
                    </Button>
                  </div>
                </Alert>
              )}

              {/* Grid de personajes */}
              {!loading && (
                <CharacterGrid 
                  characters={filteredCharacters}
                  searchTerm={debouncedSearchTerm}
                  loading={loading}
                />
              )}
            </Card.Body>

            {/* Footer informativo */}
            <Card.Footer className="text-muted bg-light">
              <Row className="align-items-center">
                <Col>
                  <small>
                    💡 <strong>Tip:</strong> Usa la búsqueda en tiempo real y los filtros 
                    para encontrar personajes específicos
                  </small>
                </Col>
                <Col xs="auto">
                  <small>
                    API: <Badge bg="secondary">SWAPI</Badge>
                  </small>
                </Col>
              </Row>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StarWarsSearch;