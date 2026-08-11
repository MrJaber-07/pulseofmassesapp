import React, { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import { Container, Card, Row, Col, ProgressBar, Badge, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const LiveTurnoutTracker = () => {
  const navigate = useNavigate();
  const [turnoutData, setTurnoutData] = useState({});
  const [isConnected, setIsConnected] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7076/hubs/turnout', {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => {
        setIsConnected(true);
      })
      .catch((err) => console.error('SignalR Connection Error:', err));

    connection.on('ReceiveGlobalTurnoutUpdate', (data) => {
      setTurnoutData((prev) => ({
        ...prev,
        [data.boothId]: data
      }));
    });

    return () => {
      connection.stop();
    };
  }, []);

  const boothList = Object.values(turnoutData);

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '50px' }}>
      <header
        className="text-white px-4 py-3 mb-4"
        style={{
          background: 'linear-gradient(135deg, #e65100 0%, #ff7043 50%, #ff8a65 100%)',
          borderBottomLeftRadius: '20px',
          borderBottomRightRadius: '20px'
        }}
      >
        <Container fluid className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <div
              className="bg-white rounded-circle d-flex align-items-center justify-content-center p-1"
              style={{ width: '44px', height: '44px', cursor: 'pointer' }}
              onClick={() => navigate('/home')}
            >
              <img src="/images/Home.png" alt="Home" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2">
                <h4 className="fw-bold mb-0 text-white">Live Polling Turnout Tracker</h4>
                <Badge bg={isConnected ? 'success' : 'danger'} className="rounded-pill px-2">
                  {isConnected ? 'LIVE' : 'CONNECTING...'}
                </Badge>
              </div>
              <small className="text-white-50">GOA Assembly Constituency</small>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Button variant="outline-light" size="sm" className="rounded-pill px-3" onClick={handleLogout}>
              Logout
            </Button>
            <div className="bg-white rounded-circle p-1" style={{ width: '44px', height: '44px' }}>
              <img src="/images/PulseOfTheMasses.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </Container>
      </header>

      <Container style={{ maxWidth: '1000px' }}>
        {boothList.length === 0 ? (
          <Card className="border-0 shadow-sm p-5 text-center" style={{ borderRadius: '20px' }}>
            <h5 className="text-muted mb-0">Waiting for polling day activity... Real-time turnout data will stream here automatically.</h5>
          </Card>
        ) : (
          <Row className="g-3">
            {boothList.map((stat) => (
              <Col md={6} key={stat.boothId}>
                <Card className="border-0 shadow-sm p-3 h-100" style={{ borderRadius: '18px' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="fw-bold text-dark mb-0">Booth #{stat.boothId}</h6>
                    <Badge bg="danger" className="fs-6 rounded-pill">{stat.percentage}%</Badge>
                  </div>
                  <ProgressBar
                    now={stat.percentage}
                    variant={stat.percentage > 60 ? 'success' : 'warning'}
                    style={{ height: '10px', borderRadius: '6px' }}
                    className="mb-2"
                  />
                  <div className="d-flex justify-content-between text-muted small">
                    <span>Voted: {stat.votedCount} / {stat.totalVoters}</span>
                    <span>Last Update: {new Date(stat.timestamp).toLocaleTimeString()}</span>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default LiveTurnoutTracker;