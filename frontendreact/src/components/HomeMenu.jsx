import React from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const HomeMenu = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const menuItems = [
    {
      id: 'search',
      title: 'Quick Search',
      image: '/images/quick-search.png',
      route: '/voters'
    },
    {
      id: 'advanced-search',
      title: 'Master Search',
      image: '/images/master-search.png',
      route: '/advanced-search'
    },
    {
      id: 'booth-marking',
      title: 'Booth Marking Portal',
      image: '/images/field-surveys.png',
      route: '/booth-marking'
    },
    {
      id: 'live-turnout',
      title: 'Live Turnout Tracker',
      image: '/images/dashboard.png',
      route: '/live-turnout'
    },
    {
      id: 'lists',
      title: 'Voter Lists',
      image: '/images/voter-lists.png',
      route: '/voter-lists'
    },
    {
      id: 'admin',
      title: 'Admin Management',
      image: '/images/settings.png',
      route: '/admin-management'
    },
    {
      id: 'survey',
      title: 'Field Surveys',
      image: '/images/field-surveys.png',
      route: '/field-surveys'
    },
    {
      id: 'data',
      title: 'Data & Dashboard',
      image: '/images/dashboard.png',
      route: '/data-dashboard'
    },
    {
      id: 'settings',
      title: 'App Settings',
      image: '/images/settings.png',
      route: '/settings'
    }
  ];

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Enterprise Header */}
      <header 
        className="text-white px-4 py-3"
        style={{ 
          background: 'linear-gradient(135deg, #e65100 0%, #ff7043 50%, #ff8a65 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px',
          boxShadow: '0 8px 24px rgba(230, 81, 0, 0.2)'
        }}
      >
        <Container style={{ maxWidth: '900px' }} className="p-0">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm p-1"
                style={{ width: '50px', height: '50px', flexShrink: 0 }}
              >
                <img 
                  src="/images/PulseOfTheMasses.png" 
                  alt="Pulse of Masses Logo" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                />
              </div>
              <div>
                <div className="d-flex align-items-center gap-2">
                  <h4 className="fw-bold mb-0 text-white" style={{ letterSpacing: '0.3px' }}>
                    GOA Assembly Constituency
                  </h4>
                  <Badge bg="light" text="dark" className="rounded-pill px-2 py-1 small fw-semibold">
                    AC-01
                  </Badge>
                </div>
                <small className="text-white-50 fw-medium">
                  Electoral Intelligence & Voter Management System
                </small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3 ms-auto">
              <Badge 
                bg="light" 
                text="dark" 
                className="px-3 py-2 rounded-pill fw-semibold shadow-sm"
                style={{ cursor: 'pointer' }}
              >
                <i className="bi bi-globe me-1 text-danger"></i> EN
              </Badge>

              <Button 
                variant="outline-light" 
                size="sm" 
                className="rounded-pill px-3 fw-semibold border-2"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </Container>
      </header>

      {/* Main Grid Menu */}
      <Container className="my-auto py-5" style={{ maxWidth: '900px' }}>
        <Row className="g-4">
          {menuItems.map((item) => (
            <Col xs={6} md={4} key={item.id}>
              <Card 
                className="h-100 text-center border-0 shadow-sm"
                style={{ 
                  borderRadius: '20px', 
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  backgroundColor: '#ffffff'
                }}
                onClick={() => navigate(item.route)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)';
                }}
              >
                <Card.Body className="d-flex flex-column align-items-center justify-content-center p-4">
                  <div 
                    className="d-flex align-items-center justify-content-center mb-3"
                    style={{ 
                      width: 'clamp(64px, 10vw, 84px)', 
                      height: 'clamp(64px, 10vw, 84px)' 
                    }}
                  >
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                    />
                  </div>
                  <h6 className="fw-bold text-dark mb-0">{item.title}</h6>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Footer Branding */}
      <footer className="mt-auto text-center py-3 bg-white border-top">
        <small className="text-muted d-block">GOA Constituency Portal • AppId 167322 v1</small>
        <small className="fw-semibold text-primary">Pulse of Masses Electoral Intelligence Platform</small>
      </footer>
    </div>
  );
};

export default HomeMenu;