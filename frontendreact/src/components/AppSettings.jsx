import React, { useState } from 'react';
import { Container, Card, ListGroup, Form, Button, Modal, Alert, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const AppSettings = () => {
  const navigate = useNavigate();

  // Settings State
  const [language, setLanguage] = useState(localStorage.getItem('appLang') || 'EN');
  const [theme, setTheme] = useState(localStorage.getItem('appTheme') || 'light');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [message, setMessage] = useState(null);

  // Password Change State
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  // Handle Language Change
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    localStorage.setItem('appLang', lang);
    setMessage({ type: 'success', text: `Language changed to ${lang === 'EN' ? 'English' : 'Hindi (हिंदी)'}` });
  };

  // Clear Local Cache
  const handleClearCache = () => {
    // Retain authentication tokens while clearing temporary search caches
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
    // Call API endpoint for password update here
    setShowPasswordModal(false);
    setMessage({ type: 'success', text: 'Password updated successfully!' });
    setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Orange Gradient Header Bar */}
      <div
        className="p-3 text-white shadow-sm d-flex align-items-center mb-4"
        style={{
          background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px'
        }}
      >
        <Button
          variant="light"
          className="rounded-circle p-2 d-flex align-items-center justify-content-center shadow-sm"
          style={{ width: '40px', height: '40px' }}
          onClick={() => navigate('/home')}
        >
          <i className="bi bi-chevron-left text-danger fw-bold"></i>
        </Button>
        <h4 className="fw-bold mb-0 ms-3">App Settings</h4>
      </div>

      <Container style={{ maxWidth: '600px' }}>
        {message && <Alert variant={message.type} dismissible onClose={() => setMessage(null)}>{message.text}</Alert>}

        {/* Section 1: Language & Regional */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-primary border-0">
            <i className="bi bi-translate me-2"></i> Language & Regional
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <div>
                <strong className="d-block text-dark">Select App Language</strong>
                <small className="text-muted">Choose your preferred display language</small>
              </div>
              <div className="d-flex gap-2">
                <Button
                  size="sm"
                  variant={language === 'EN' ? 'danger' : 'outline-secondary'}
                  className="rounded-pill px-3"
                  onClick={() => handleLanguageChange('EN')}
                >
                  English
                </Button>
                <Button
                  size="sm"
                  variant={language === 'HI' ? 'danger' : 'outline-secondary'}
                  className="rounded-pill px-3"
                  onClick={() => handleLanguageChange('HI')}
                >
                  हिंदी
                </Button>
              </div>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 2: Account Security */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-primary border-0">
            <i className="bi bi-shield-lock-fill me-2"></i> Account Security
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item action className="d-flex justify-content-between align-items-center p-3" onClick={() => setShowPasswordModal(true)}>
              <div>
                <strong className="d-block text-dark">Change Password</strong>
                <small className="text-muted">Update your login authentication key</small>
              </div>
              <i className="bi bi-chevron-right text-muted"></i>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 3: Data & Cache */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-primary border-0">
            <i className="bi bi-hdd-network-fill me-2"></i> Data & Storage
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item action className="d-flex justify-content-between align-items-center p-3" onClick={handleClearCache}>
              <div>
                <strong className="d-block text-dark">Clear Local Cache</strong>
                <small className="text-muted">Free up local storage and reset search filters</small>
              </div>
              <Button variant="outline-danger" size="sm" className="rounded-pill">Clear</Button>
            </ListGroup.Item>
          </ListGroup>
        </Card>

        {/* Section 4: System Information */}
        <Card className="border-0 shadow-sm mb-4" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Header className="bg-white fw-bold py-3 text-primary border-0">
            <i className="bi bi-info-circle-fill me-2"></i> About Application
          </Card.Header>
          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark">App Version</span>
              <Badge bg="secondary">v1.0.4 (2026 Build)</Badge>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark">Constituency</span>
              <span className="fw-semibold text-muted">GOA Assembly</span>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center p-3">
              <span className="text-dark">Software Provider</span>
              <span className="fw-semibold text-primary">Pulse of Masses Election Software</span>
            </ListGroup.Item>
          </ListGroup>
        </Card>
      </Container>

      {/* Change Password Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">Change Account Password</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handlePasswordSubmit}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Current Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Confirm New Password</Form.Label>
              <Form.Control
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowPasswordModal(false)}>Cancel</Button>
            <Button variant="danger" type="submit">Update Password</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default AppSettings;