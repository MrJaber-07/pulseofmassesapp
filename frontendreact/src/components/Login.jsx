import React, { useState } from 'react';
import axios from 'axios';
import { Container, Card, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await axios.post('https://localhost:7076/api/Auth/login', {
        email: username,
        password: password,
      });

      // Save tokens consistently
      localStorage.setItem('token', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);

      // Direct to main menu grid upon login
      navigate('/home');
    } catch (err) {
      console.error('Login Error:', err.response?.data);

      const errorMsg =
        typeof err.response?.data === 'string'
          ? err.response.data
          : err.response?.data?.message ||
            err.response?.data?.title ||
            'Invalid credentials. Please try again.';

      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container style={{ maxWidth: '440px' }}>
        <Card className="border-0 shadow-lg" style={{ borderRadius: '24px', overflow: 'hidden' }}>
          {/* Signature Orange Gradient Banner */}
          <div
            className="p-4 text-white text-center"
            style={{
              background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)'
            }}
          >
            {/* PulseOfTheMasses Logo */}
            <div 
              className="d-inline-flex align-items-center justify-content-center bg-white rounded-circle mb-3 shadow-sm overflow-hidden"
              style={{ width: '64px', height: '64px' }}
            >
              <img
                src="/images/PulseOfTheMasses.png"
                alt="PulseOfTheMasses Logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <h3 className="fw-bold mb-1">PulseOfTheMasses</h3>
            <small style={{ opacity: 0.9 }}>Goa Electoral Intelligence Portal</small>
          </div>

          <Card.Body className="p-4">
            {error && <Alert variant="danger" className="py-2 text-center rounded-3 mb-3">{error}</Alert>}

            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label className="small fw-semibold text-secondary">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Enter email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="py-2 px-3"
                  style={{ borderRadius: '12px' }}
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="small fw-semibold text-secondary">Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="py-2 px-3"
                  style={{ borderRadius: '12px' }}
                />
              </Form.Group>

              <Button
                type="submit"
                className="w-100 py-2 fw-bold text-white shadow-sm mb-2"
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
                  border: 'none',
                  borderRadius: '12px'
                }}
              >
                {loading ? (
                  <>
                    <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                    <span className="ms-2">Authenticating...</span>
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </Form>
          </Card.Body>

          {/* Consistent Footer Branding */}
          <Card.Footer className="text-center bg-white border-0 pb-4 pt-0">
            <small className="text-muted d-block">Goa Constituency Portal (AppId 167322 v1)</small>
            <small className="fw-semibold text-primary">PulseOfTheMasses Election Software</small>
          </Card.Footer>
        </Card>
      </Container>
    </div>
  );
};

export default Login;