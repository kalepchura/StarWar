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
import { FILTER_OPTIONS } from '../utils/constants';

const StarWarsSearch = () => {
  const [characters, setCharacters] = useState([]);
  const [filteredCharacters, setFilteredCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    gender: '',
    minMass: '',
    sortBy: 'name-asc'
  });

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Cargar personajes iniciales
  useEffect(() => {
    loadInitialCharacters();
  }, []);

  // Búsqueda en tiempo real
  useEffect(() => {
    if (debouncedSearchTerm !== null) {
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);

  // ✅ CORREGIDO: Aplicar filtros directamente sin bucle
  useEffect(() => {
    if (!characters.length) {
      setFilteredCharacters([]);
      return;
    }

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
        default:
          return a.name.localeCompare(b.name);
      }
    });

    setFilteredCharacters(filtered);
  }, [characters, filters]); // ✅ Dependencias claras, sin bucle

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
    if (term === '') {
      await loadInitialCharacters();
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const data = await swapiService.searchCharacters(term);
      setCharacters(data);
    } catch (err) {
      setError(err.message || 'Error en la búsqueda');
    } finally {
      setLoading(false);
    }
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

  const handleReload = async () => {
    await loadInitialCharacters();
  };

  const stats = {
    total: characters.length,
    filtered: filteredCharacters.length,
    hasSearch: debouncedSearchTerm && debouncedSearchTerm.length > 0
  };

  return (
    <Container fluid className="star-wars-bg py-4">
      <Row className="justify-content-center">
        <Col xl={10} lg={12}>
          <Card className="shadow-lg border-0">
            <Card.Header className="bg-dark text-white py-4">
              <Row className="align-items-center">
                <Col>
                  <h1 className="h2 mb-1">🌌 Buscador de Personajes - Star Wars</h1>
                  <p className="mb-0 text-light opacity-75">
                    Laboratorio 12 - AJAX y Servicios Web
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
              <div className="p-4 border-bottom">
                <SearchBar
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onClearFilters={clearFilters}
                  loading={loading}
                />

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
                      {stats.hasSearch && (
                        <Badge bg="info" className="fs-6 d-flex align-items-center">
                          🔍 "{debouncedSearchTerm}"
                        </Badge>
                      )}
                      
                      <Button 
                        variant="outline-primary" 
                        onClick={handleReload}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Spinner animation="border" size="sm" className="me-2" />
                            Cargando...
                          </>
                        ) : (
                          '📥 Recargar Todos'
                        )}
                      </Button>
                    </div>
                  </Col>
                </Row>
              </div>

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
                </Alert>
              )}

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