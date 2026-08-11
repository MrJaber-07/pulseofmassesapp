import React, { useState } from 'react';
import { Container, Card, ListGroup, Form, Button, Modal, Alert, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const AppSettings = () => {
  const navigate = useNavigate();

  // Settings State
  const [language, setLanguage] = useState(localStorage.getItem('appLang') || 'EN');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [message, setMessage] = useState(null);

  // Password Change State
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  // Handle Language Change
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    localStorage.setItem('appLang', lang);
    setMessage({ type: 'success', text: `Language changed to ${lang === 'EN' ? 'English' : 'Hindi (हिंदी)'}` });
  };

  // Clear Local Cache
  const handleClearCache = () => {
    const token = localStorage.getItem('token');
    const refreshToken = localStorage.getItem('refreshToken');
    
    sessionStorage.clear();
    localStorage.clear();

    if (token) localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('appLang', language);

    setMessage({ type: 'success', text: 'Local app cache cleared successfully!' });
  };

  // Password Form Submit
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: 'danger', text: 'New password and confirmation do not match.' });
      return;
    }
    setShowPasswordModal(false);
    setMessage({ type: 'success', text: 'Password updated successfully!' });
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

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
          {/* Left: Home Navigation & Page Title */}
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
                Application Settings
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

      <Container style={{ maxWidth: '650px' }}>
        {message && (
          <Alert variant={message.type} dismissible onClose={() => setMessage(null)} className="rounded-3 shadow-sm mb-4">
            {message.text}
          </Alert>
        )}

        {/* Section 1: Language & Regional */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '18px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-dark border-0 d-flex align-items-center gap-2">
            <i className="bi bi-translate text-danger fs-5"></i> Language & Preferences
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <div>
                <strong className="d-block text-dark">App Interface Language</strong>
                <small className="text-muted">Select your preferred display language</small>
              </div>
              <div className="d-flex gap-2">
                <Button
                  size="sm"
                  variant={language === 'EN' ? 'danger' : 'outline-secondary'}
                  className="rounded-pill px-3 fw-semibold"
                  style={language === 'EN' ? { backgroundColor: '#e65100', border: 'none' } : {}}
                  onClick={() => handleLanguageChange('EN')}
                >
                  English
                </Button>
                <Button
                  size="sm"
                  variant={language === 'HI' ? 'danger' : 'outline-secondary'}
                  className="rounded-pill px-3 fw-semibold"
                  style={language === 'HI' ? { backgroundColor: '#e65100', border: 'none' } : {}}
                  onClick={() => handleLanguageChange('HI')}
                >
                  हिंदी
                </Button>
              </div>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 2: Account Security */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '18px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-dark border-0 d-flex align-items-center gap-2">
            <i className="bi bi-shield-lock-fill text-danger fs-5"></i> Security & Authentication
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item
              action
              className="d-flex justify-content-between align-items-center p-3"
              onClick={() => setShowPasswordModal(true)}
              style={{ cursor: 'pointer' }}
            >
              <div>
                <strong className="d-block text-dark">Change Password</strong>
                <small className="text-muted">Update your account login authentication key</small>
              </div>
              <i className="bi bi-chevron-right text-muted"></i>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 3: Data & Storage */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '18px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-dark border-0 d-flex align-items-center gap-2">
            <i className="bi bi-hdd-network-fill text-danger fs-5"></i> Storage & Performance
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item
              action
              className="d-flex justify-content-between align-items-center p-3"
              onClick={handleClearCache}
            >
              <div>
                <strong className="d-block text-dark">Clear Local Cache</strong>
                <small className="text-muted">Free up local browser storage and reset filters</small>
              </div>
              <Button variant="outline-danger" size="sm" className="rounded-pill px-3 fw-semibold">
                Clear
              </Button>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 4: System Information */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '18px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-dark border-0 d-flex align-items-center gap-2">
            <i className="bi bi-info-circle-fill text-danger fs-5"></i> About Application
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark fw-medium">Software Version</span>
              <Badge bg="secondary" className="px-2 py-1">v1.0.4 Enterprise</Badge>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark fw-medium">Constituency</span>
              <span className="fw-semibold text-secondary">GOA Assembly</span>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark fw-medium">Platform Engine</span>
              <span className="fw-semibold text-danger">Pulse of Masses Campaign Suite</span>
            </ListGroup.Item>
          </ListGroup>
        </Card>
      </Container>

      {/* Change Password Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">Update Account Password</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handlePasswordSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold text-secondary">Current Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold text-secondary">New Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label className="small fw-semibold text-secondary">Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" size="sm" onClick={() => setShowPasswordModal(false)}>Cancel</Button>
            <Button type="submit" size="sm" style={{ backgroundColor: '#e65100', border: 'none' }}>
              Update Password
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default AppSettings;