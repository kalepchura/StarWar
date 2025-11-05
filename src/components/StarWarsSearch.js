import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import axios from 'axios';

const StarWarsSearch = () => {
  const [characters, setCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [massFilter, setMassFilter] = useState('');

  // Cargar personajes al iniciar
  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async (search = '') => {
    setLoading(true);
    setError('');
    try {
      let url = 'https://swapi.dev/api/people/';
      if (search) {
        url = `https://swapi.dev/api/people/?search=${search}`;
      }
      
      const response = await axios.get(url);
      const sortedCharacters = response.data.results
        .map(char => ({
          ...char,
          mass: char.mass === 'unknown' ? 0 : parseInt(char.mass),
          height: char.height === 'unknown' ? 0 : parseInt(char.height)
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      
      setCharacters(sortedCharacters);
    } catch (err) {
      setError('Error al cargar personajes');
    } finally {
      setLoading(false);
    }
  };

  // Filtrar personajes
  const filteredCharacters = characters.filter(character => {
    const matchesSearch = character.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = !genderFilter || character.gender === genderFilter;
    const matchesMass = !massFilter || character.mass >= parseInt(massFilter);
    return matchesSearch && matchesGender && matchesMass;
  });

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    loadCharacters(value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setGenderFilter('');
    setMassFilter('');
    loadCharacters();
  };

  const getGenderBadge = (gender) => {
    switch(gender) {
      case 'male': return <Badge bg="primary">♂️ Masculino</Badge>;
      case 'female': return <Badge bg="danger">♀️ Femenino</Badge>;
      case 'n/a': return <Badge bg="secondary">🤖 Droid</Badge>;
      default: return <Badge bg="secondary">🔮 {gender || 'No especificado'}</Badge>;
    }
  };

  const getGenderLabel = (gender) => {
    switch(gender) {
      case 'male': return '♂️ Masculino';
      case 'female': return '♀️ Femenino';
      case 'n/a': return '🤖 Droid';
      default: return '🔮 Todos los géneros';
    }
  };

  return (
    <Container fluid className="py-4" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
      <Row className="justify-content-center">
        <Col xl={10} lg={12}>
          {/* Tarjeta Principal */}
          <Card className="shadow-lg border-0">
            {/* Header Elegante */}
            <Card.Header className="py-4" style={{ background: 'linear-gradient(45deg, #2c3e50, #34495e)' }}>
              <Row className="align-items-center">
                <Col>
                  <h1 className="h2 mb-2 text-white">🌌 Buscador de Personajes - Star Wars</h1>
                  <p className="mb-0 text-light opacity-75">Laboratorio 12 - AJAX y Servicios Web</p>
                </Col>
                <Col xs="auto">
                  <Badge bg="warning" text="dark" className="fs-6 p-2">
                    {filteredCharacters.length} / {characters.length} personajes
                  </Badge>
                </Col>
              </Row>
            </Card.Header>
            
            <Card.Body className="p-4">
              {/* Panel de Búsqueda y Filtros */}
              <Card className="mb-4 border-0 shadow-sm">
                <Card.Body className="p-4">
                  <Row className="g-3 align-items-end">
                    {/* Búsqueda */}
                    <Col xl={4} lg={6}>
                      <Form.Group>
                        <Form.Label className="fw-bold text-dark mb-2">
                          🔍 Búsqueda en Tiempo Real
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Escribe para buscar personajes..."
                          value={searchTerm}
                          onChange={handleSearch}
                          className="border-primary"
                        />
                        <Form.Text className="text-muted">
                          La búsqueda se activa automáticamente
                        </Form.Text>
                      </Form.Group>
                    </Col>

                    {/* Filtro Género - CORREGIDO */}
                    <Col xl={3} lg={6}>
                      <Form.Group>
                        <Form.Label className="fw-bold text-dark mb-2">⚤ Género</Form.Label>
                        <Form.Select
                          value={genderFilter}
                          onChange={(e) => setGenderFilter(e.target.value)}
                        >
                          <option value="">🔮 Todos los géneros</option>
                          <option value="male">♂️ Masculino</option>
                          <option value="female">♀️ Femenino</option>
                          <option value="n/a">🤖 Droid</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    {/* Filtro Peso */}
                    <Col xl={3} lg={6}>
                      <Form.Group>
                        <Form.Label className="fw-bold text-dark mb-2">⚖️ Peso Mínimo (kg)</Form.Label>
                        <Form.Control
                          type="number"
                          placeholder="Ej: 50"
                          value={massFilter}
                          onChange={(e) => setMassFilter(e.target.value)}
                          min="0"
                        />
                      </Form.Group>
                    </Col>

                    {/* Botón Limpiar */}
                    <Col xl={2} lg={6}>
                      <Button 
                        variant="outline-danger" 
                        onClick={clearFilters}
                        className="w-100"
                        disabled={!searchTerm && !genderFilter && !massFilter}
                      >
                        🗑️ Limpiar
                      </Button>
                    </Col>
                  </Row>

                  {/* Indicadores de Filtros Activos */}
                  {(searchTerm || genderFilter || massFilter) && (
                    <Row className="mt-3">
                      <Col>
                        <div className="d-flex flex-wrap gap-2">
                          {searchTerm && (
                            <Badge bg="info" className="fs-6">
                              🔍 Buscando: "{searchTerm}"
                            </Badge>
                          )}
                          {genderFilter && (
                            <Badge bg="primary" className="fs-6">
                              {getGenderLabel(genderFilter)}
                            </Badge>
                          )}
                          {massFilter && (
                            <Badge bg="warning" text="dark" className="fs-6">
                              ⚖️ Peso ≥ {massFilter}kg
                            </Badge>
                          )}
                        </div>
                      </Col>
                    </Row>
                  )}
                </Card.Body>
              </Card>

              {/* Estados de Carga y Error */}
              {loading && (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" size="lg" />
                  <p className="mt-3 text-muted fs-5">🔄 Buscando en la galaxia...</p>
                </div>
              )}

              {error && (
                <Alert variant="danger" className="text-center">
                  <Alert.Heading>❌ Error</Alert.Heading>
                  {error}
                  <hr />
                  <Button variant="outline-danger" onClick={() => loadCharacters()}>
                    Reintentar
                  </Button>
                </Alert>
              )}

              {/* Grid de Personajes */}
              {!loading && !error && (
                <div className="fade-in">
                  <Row className="g-4">
                    {filteredCharacters.map((character, index) => (
                      <Col key={index} xl={3} lg={4} md={6}>
                        <Card className="h-100 shadow-sm border-0 character-card">
                          <Card.Body className="d-flex flex-column">
                            {/* Header de la Tarjeta */}
                            <div className="text-center mb-3">
                              <Card.Title className="h5 text-primary mb-2">
                                {character.name}
                              </Card.Title>
                              {getGenderBadge(character.gender)}
                            </div>

                            {/* Información del Personaje */}
                            <div className="flex-grow-1">
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">⚖️ Peso</small>
                                <strong>{character.mass || 'N/A'} kg</strong>
                              </div>
                              
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">📏 Altura</small>
                                <strong>{character.height || 'N/A'} cm</strong>
                              </div>
                              
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">🎂 Nacimiento</small>
                                <strong>{character.birth_year}</strong>
                              </div>
                              
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">🎬 Películas</small>
                                <Badge bg="outline-primary">{character.films?.length || 0}</Badge>
                              </div>

                              {/* Información adicional */}
                              <div className="mt-3 pt-3 border-top">
                                <small className="text-muted d-block">
                                  <strong>👁️ Ojos:</strong> {character.eye_color}
                                </small>
                                <small className="text-muted d-block">
                                  <strong>🎨 Piel:</strong> {character.skin_color}
                                </small>
                              </div>
                            </div>

                            {/* Footer de la Tarjeta */}
                            <div className="mt-3 pt-3 border-top">
                              <small className="text-muted">
                                ID: {character.url?.match(/\/(\d+)\/$/)?.[1] || index}
                              </small>
                            </div>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>

                  {/* Mensaje Sin Resultados */}
                  {filteredCharacters.length === 0 && (
                    <Alert variant="info" className="text-center mt-4">
                      <h5 className="alert-heading">🌌 No se encontraron personajes</h5>
                      <p className="mb-0">
                        {searchTerm || genderFilter || massFilter 
                          ? 'Intenta con otros términos de búsqueda o filtros.' 
                          : 'No hay personajes para mostrar.'
                        }
                      </p>
                    </Alert>
                  )}

                  {/* Contador de Resultados */}
                  {filteredCharacters.length > 0 && (
                    <div className="text-center mt-4">
                      <Badge bg="success" className="fs-6 p-3">
                        🎯 Mostrando {filteredCharacters.length} personaje{filteredCharacters.length !== 1 ? 's' : ''}
                        {searchTerm && ` para "${searchTerm}"`}
                      </Badge>
                    </div>
                  )}
                </div>
              )}
            </Card.Body>

            {/* Footer Informativo */}
            <Card.Footer className="text-center text-muted py-3">
              <small>
                💡 <strong>Tip:</strong> Filtra por género (Masculino, Femenino, Droid) o por peso mínimo
              </small>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default StarWarsSearch;