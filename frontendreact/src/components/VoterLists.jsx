import React from 'react';
import { Container, Card, Row, Col, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const VoterLists = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const listCategories = [
    {
      id: 'alphabetical',
      title: 'Alphabetical List (A-Z)',
      description: 'View voters sorted alphabetically by name.',
      imageSrc: '/images/alphabetical.png',
      fallbackIcon: 'bi-sort-alpha-down',
      color: '#1565c0',
      badge: 'A-Z'
    },
    {
      id: 'village',
      title: 'By Village',
      description: 'Filter voter lists grouped by village distribution.',
      imageSrc: '/images/village.png',
      fallbackIcon: 'bi-house-door-fill',
      color: '#e65100',
      badge: 'Location'
    },
    {
      id: 'booth',
      title: 'By Booth / Part No.',
      description: 'Browse voter rolls categorized by polling booth parts.',
      imageSrc: '/images/booth.png',
      fallbackIcon: 'bi-building',
      color: '#2e7d32',
      badge: 'Booth Wise'
    },
    {
      id: 'gender',
      title: 'By Gender',
      description: 'Analyze voter distribution by Male, Female, and Others.',
      imageSrc: '/images/gender.png',
      fallbackIcon: 'bi-gender-ambiguous',
      color: '#e91e63',
      badge: 'Demographics'
    },
    {
      id: 'age',
      title: 'By Age Group',
      description: 'Group voters by young, middle-aged, and senior demographics.',
      imageSrc: '/images/age.png',
      fallbackIcon: 'bi-bar-chart-line-fill',
      color: '#00897b',
      badge: 'Age Brackets'
    },
    {
      id: 'caste',
      title: 'By Caste & Category',
      description: 'Categorized voter listing based on registered caste groups.',
      imageSrc: '/images/caste.png',
      fallbackIcon: 'bi-people-fill',
      color: '#8e24aa',
      badge: 'Category'
    },
    {
      id: 'status',
      title: 'By Status (Active / Deleted / Additions)',
      description: 'Filter active electoral roll, new additions, or deleted entries.',
      imageSrc: '/images/status.png',
      fallbackIcon: 'bi-pie-chart-fill',
      color: '#f57c00',
      badge: 'Status'
    },
    {
      id: 'house',
      title: 'By House Number Order',
      description: 'Sequence voter roll according to residential house numbers.',
      imageSrc: '/images/house.png',
      fallbackIcon: 'bi-hash',
      color: '#43a047',
      badge: 'Sequential'
    }
  ];

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '50px' }}>
      {/* Enterprise Header Bar */}
      <header
        className="text-white px-4 py-3 mb-4"
        style={{
          background: 'linear-gradient(135deg, #e65100 0%, #ff7043 50%, #ff8a65 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
          boxShadow: '0 8px 24px rgba(230, 81, 0, 0.2)'
        }}
      >
        <Container fluid className="d-flex align-items-center justify-content-between flex-wrap gap-2">
          {/* Left: Home Navigation & Title */}
          <div className="d-flex align-items-center gap-3">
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
              <h4 className="fw-bold mb-0 text-white" style={{ letterSpacing: '0.3px' }}>
                Voter Lists & Categorization
              </h4>
              <small className="text-white-50 fw-medium">GOA Assembly Constituency</small>
            </div>
          </div>

          {/* Right: Logout & Platform Logo */}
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
        </Container>
      </header>

      {/* Main Grid Layout */}
      <Container style={{ maxWidth: '900px' }}>
        <Row className="g-3">
          {listCategories.map((item) => (
            <Col md={6} key={item.id}>
              <Card
                className="h-100 border-0 shadow-sm p-3"
                style={{
                  borderRadius: '18px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease-in-out',
                  backgroundColor: '#ffffff'
                }}
                onClick={() => navigate(`/voters?filter=${item.id}`)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                }}
              >
                <div className="d-flex align-items-center gap-3">
                  {/* Image Container with Fallback Icon */}
                  <div
                    className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0 p-2 shadow-sm"
                    style={{
                      width: '56px',
                      height: '56px',
                      backgroundColor: `${item.color}12`,
                      border: `1px solid ${item.color}25`
                    }}
                  >
                    <img
                      src={item.imageSrc}
                      alt={item.title}
                      style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline-block';
                      }}
                    />
                    <i
                      className={`bi ${item.fallbackIcon} fs-4`}
                      style={{ color: item.color, display: 'none' }}
                    ></i>
                  </div>

                  <div className="flex-grow-1">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <h6 className="fw-bold text-dark mb-0">{item.title}</h6>
                      <Badge bg="light" text="dark" className="border rounded-pill small fw-normal">
                        {item.badge}
                      </Badge>
                    </div>
                    <small className="text-muted d-block lh-sm">{item.description}</small>
                  </div>

                  <i className="bi bi-chevron-right text-muted ms-1"></i>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </div>
  );
};

export default VoterLists;