import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import swapiService from '../services/swapiService';
import SearchBar from './SearchBar';
import CharacterGrid from './CharacterGrid';
import { useDebounce } from '../hooks/useDebounce';
import { FILTER_OPTIONS } from '../utils/constants';

const StarWarsSearch = () => {
  // Estados elegantes
  const [characters, setCharacters] = useState([]);
  const [filteredCharacters, setFilteredCharacters] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    gender: '',
    minMass: '',
    sortBy: 'name-asc'
  });

  // Debouncing para búsqueda en tiempo real
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Cargar personajes iniciales
  useEffect(() => {
    loadInitialCharacters();
  }, []);

  // Efecto para búsqueda en tiempo real
  useEffect(() => {
    if (debouncedSearchTerm) {
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  // Efecto para aplicar filtros
  useEffect(() => {
    applyFilters();
  }, [characters, filters]);

  const loadInitialCharacters = async () => {
    setLoading(true);
    setError('');
    
    try {
      const data = await swapiService.getAllCharacters();
      setCharacters(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (term) => {
    setLoading(true);
    try {
      const data = await swapiService.searchCharacters(term);
      setCharacters(data);
    } catch (err) {
      setError('Error en la búsqueda');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...characters];

    // Filtro por género
    if (filters.gender) {
      filtered = filtered.filter(char => char.gender === filters.gender);
    }

    // Filtro por peso mínimo
    if (filters.minMass) {
      filtered = filtered.filter(char => char.mass >= parseInt(filters.minMass));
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
        default: // name-asc
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredCharacters(filtered);
  };

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({
      gender: '',
      minMass: '',
      sortBy: 'name-asc'
    });
  };

  const stats = {
    total: characters.length,
    filtered: filteredCharacters.length,
    showingSearch: debouncedSearchTerm.length > 0
  };

  return (
    <Container fluid className="py-4 star-wars-bg">
      <Row className="justify-content-center">
        <Col xl={10}>
          {/* Header elegante */}
          <Card className="shadow-lg mb-4 border-0">
            <Card.Header className="bg-dark text-white py-3">
              <Row className="align-items-center">
                <Col>
                  <h1 className="h3 mb-0">🌌 Buscador de Personajes - Star Wars</h1>
                  <small className="text-light">Laboratorio 12 - AJAX y Servicios Web</small>
                </Col>
                <Col xs="auto">
                  <Badge bg="warning" text="dark">
                    {stats.filtered} / {stats.total} personajes
                  </Badge>
                </Col>
              </Row>
            </Card.Header>
            
            <Card.Body className="p-0">
              {/* Barra de búsqueda y filtros */}
              <div className="p-4">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onClearFilters={clearFilters}
                />

                {/* Controles adicionales */}
                <Row className="align-items-center mb-3">
                  <Col md={4}>
                    <Form.Group>
                      <Form.Label className="fw-bold">📊 Ordenar por</Form.Label>
                      <Form.Select
                        value={filters.sortBy}
                        onChange={(e) => handleFilterChange('sortBy', e.target.value)}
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
                    <Button 
                      variant="outline-primary" 
                      onClick={loadInitialCharacters}
                      disabled={loading}
                      className="me-2"
                    >
                      {loading ? '🔄 Cargando...' : '📥 Recargar Todos'}
                    </Button>
                    
                    {stats.showingSearch && (
                      <Badge bg="info" className="fs-6">
                        Búsqueda: "{debouncedSearchTerm}"
                      </Badge>
                    )}
                  </Col>
                </Row>
              </div>

              {/* Estado de carga y errores */}
              {loading && (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" size="lg" />
                  <p className="mt-3 text-muted">Buscando en la galaxia...</p>
                </div>
              )}

              {error && (
                <Alert variant="danger" className="mx-4 mt-3">
                  <strong>Error:</strong> {error}
                </Alert>
              )}

              {/* Grid de personajes */}
              {!loading && (
                <CharacterGrid 
                  characters={filteredCharacters}
                  searchTerm={debouncedSearchTerm}
                />
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StarWarsSearch;