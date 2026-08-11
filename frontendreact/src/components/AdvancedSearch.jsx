import React, { useState } from 'react';
import { Container, Card, Form, Button, Row, Col, Table, Badge, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { masterSearchVoters } from '../services/voterService';

const AdvancedSearch = () => {
  const navigate = useNavigate();

  const [searchForm, setSearchForm] = useState({
    surname: '',
    name: '',
    fatherOrHusbandName: '',
    fromAge: '',
    toAge: '',
    mobileNo: '',
    partNo: '',
    voterId: '',
    houseNo: '',
    pageNumber: 1,
    pageSize: 10
  });

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const params = {
        searchTerm: [searchForm.name, searchForm.surname, searchForm.fatherOrHusbandName, searchForm.voterId, searchForm.houseNo]
          .filter(Boolean)
          .join(' '),
        minAge: searchForm.fromAge || null,
        maxAge: searchForm.toAge || null,
        boothId: searchForm.partNo || null,
        pageNumber: searchForm.pageNumber,
        pageSize: searchForm.pageSize
      };

      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== null && v !== '')
      );

      const res = await masterSearchVoters(cleanParams);
      setResults(res.data);
    } catch (err) {
      setError('Failed to perform search. Please check your session or connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Orange Gradient Header Bar with Home.png Logo, Logout & Platform Logo */}
      <header
        className="px-4 py-3 text-white shadow-sm d-flex align-items-center justify-content-between mb-4"
        style={{
          background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
          boxShadow: '0 8px 24px rgba(255, 126, 95, 0.2)'
        }}
      >
        <div className="d-flex align-items-center gap-3">
          {/* Circular Home Button using /images/Home.png */}
          <div
            className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-1"
            style={{ width: '44px', height: '44px', flexShrink: 0, cursor: 'pointer' }}
            onClick={() => navigate('/home')}
            title="Go to Home"
          >
            <img
              src="/images/Home.png"
              alt="Home Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                e.target.style.display = 'none';
                if (e.target.nextSibling) e.target.nextSibling.style.display = 'block';
              }}
            />
            <i className="bi bi-house-fill text-danger fs-5" style={{ display: 'none' }}></i>
          </div>

          <div>
            <h4 className="fw-bold mb-0 text-white">Advanced Search</h4>
            <small className="text-white-50 fw-medium">GOA Assembly Constituency</small>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          <Button
            variant="outline-light"
            size="sm"
            className="rounded-pill px-3 fw-semibold border-2"
            onClick={handleLogout}
          >
            Logout
          </Button>

          <div
            className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-1"
            style={{ width: '44px', height: '44px', flexShrink: 0 }}
          >
            <img
              src="/images/PulseOfTheMasses.png"
              alt="Pulse of the Masses Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </header>

      <Container style={{ maxWidth: '540px' }}>
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

        {/* Form Fields Card Stack */}
        <Card className="border-0 shadow-sm p-3 mb-4" style={{ borderRadius: '20px' }}>
          <Form onSubmit={handleSearch}>
            <div className="d-flex flex-column gap-3">
              <Form.Control
                type="text"
                name="surname"
                placeholder="Surname (उपनाम)"
                value={searchForm.surname}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Form.Control
                type="text"
                name="name"
                placeholder="Name (नाम)"
                value={searchForm.name}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Form.Control
                type="text"
                name="fatherOrHusbandName"
                placeholder="Husband/Father Name (पति/पिता)"
                value={searchForm.fatherOrHusbandName}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Row className="g-2">
                <Col xs={6}>
                  <Form.Control
                    type="number"
                    name="fromAge"
                    placeholder="From Age"
                    value={searchForm.fromAge}
                    onChange={handleInputChange}
                    className="py-2 px-3 border-1 rounded-3 shadow-sm"
                  />
                </Col>
                <Col xs={6}>
                  <Form.Control
                    type="number"
                    name="toAge"
                    placeholder="To Age"
                    value={searchForm.toAge}
                    onChange={handleInputChange}
                    className="py-2 px-3 border-1 rounded-3 shadow-sm"
                  />
                </Col>
              </Row>

              <Form.Control
                type="text"
                name="mobileNo"
                placeholder="Mobile No."
                value={searchForm.mobileNo}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Form.Control
                type="text"
                name="partNo"
                placeholder="Part No. / Booth No. (भाग संख्या)"
                value={searchForm.partNo}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Form.Control
                type="text"
                name="voterId"
                placeholder="Voter ID / EPIC No. (मतदान कार्ड)"
                value={searchForm.voterId}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Form.Control
                type="text"
                name="houseNo"
                placeholder="House No. (घर क्र)"
                value={searchForm.houseNo}
                onChange={handleInputChange}
                className="py-2 px-3 border-1 rounded-3 shadow-sm"
              />

              <Button
                type="submit"
                className="w-100 py-2 mt-2 fw-bold text-white shadow-sm"
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
                  border: 'none',
                  borderRadius: '12px'
                }}
              >
                {loading ? <Spinner animation="border" size="sm" /> : 'Search Records'}
              </Button>
            </div>
          </Form>
        </Card>

        {/* Search Results Display */}
        {results && (
          <Card className="border-0 shadow-sm p-3 mb-5" style={{ borderRadius: '20px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Search Results</h6>
              <Badge bg="primary">{results.totalCount} Found</Badge>
            </div>

            <Table responsive hover className="align-middle">
              <thead className="table-light">
                <tr>
                  <th>EPIC No</th>
                  <th>Full Name</th>
                  <th>Age</th>
                  <th>House No</th>
                </tr>
              </thead>
              <tbody>
                {results.items.map((v) => (
                  <tr key={v.id}>
                    <td><Badge bg="dark">{v.epicNo}</Badge></td>
                    <td><strong>{v.fullName}</strong></td>
                    <td>{v.age}</td>
                    <td>{v.houseNo || '-'}</td>
                  </tr>
                ))}
                {results.items.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center py-3 text-muted">No matching voters found.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card>
        )}
      </Container>
    </div>
  );
};

export default AdvancedSearch;