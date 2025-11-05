import React from 'react';
import { Form, Row, Col, Button, InputGroup } from 'react-bootstrap';
import { FILTER_OPTIONS } from '../utils/constants';

const SearchBar = ({ 
  searchTerm, 
  onSearchChange, 
  filters, 
  onFilterChange,
  onClearFilters,
  loading = false
}) => {
  const hasActiveFilters = filters.gender || filters.minMass;

  return (
    <div className="bg-light p-4 rounded shadow-sm mb-4">
      <Row className="align-items-end g-3">
        <Col xl={6} lg={12}>
          <Form.Group>
            <Form.Label className="fw-bold text-dark mb-2">
              🔍 Búsqueda en Tiempo Real
            </Form.Label>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Escribe para buscar personajes..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="border-primary"
                disabled={loading}
              />
              {searchTerm && (
                <Button 
                  variant="outline-secondary" 
                  onClick={() => onSearchChange('')}
                  disabled={loading}
                >
                  ✕
                </Button>
              )}
            </InputGroup>
            <Form.Text className="text-muted">
              La búsqueda se activa automáticamente al escribir
            </Form.Text>
          </Form.Group>
        </Col>

        <Col xl={3} lg={6} md={6}>
          <Form.Group>
            <Form.Label className="fw-bold text-dark mb-2">⚤ Género</Form.Label>
            <Form.Select
              value={filters.gender}
              onChange={(e) => onFilterChange('gender', e.target.value)}
              disabled={loading}
            >
              {FILTER_OPTIONS.GENDER.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col xl={2} lg={6} md={6}>
          <Form.Group>
            <Form.Label className="fw-bold text-dark mb-2">⚖️ Peso Mín. (kg)</Form.Label>
            <Form.Control
              type="number"
              placeholder="Ej: 50"
              value={filters.minMass}
              onChange={(e) => onFilterChange('minMass', e.target.value)}
              disabled={loading}
              min="0"
            />
          </Form.Group>
        </Col>

        <Col xl={1} lg={12} className="text-center">
          <div className="d-grid gap-2">
            <Button 
              variant={hasActiveFilters ? "outline-danger" : "outline-secondary"} 
              onClick={onClearFilters}
              disabled={loading || !hasActiveFilters}
              size="sm"
              title="Limpiar filtros"
            >
              🗑️
            </Button>
          </div>
        </Col>
      </Row>

      {hasActiveFilters && (
        <Row className="mt-3">
          <Col>
            <div className="d-flex flex-wrap gap-2">
              {filters.gender && (
                <span className="badge bg-primary">
                  Género: {FILTER_OPTIONS.GENDER.find(g => g.value === filters.gender)?.label}
                </span>
              )}
              {filters.minMass && (
                <span className="badge bg-warning text-dark">
                  Peso ≥ {filters.minMass}kg
                </span>
              )}
            </div>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default SearchBar;