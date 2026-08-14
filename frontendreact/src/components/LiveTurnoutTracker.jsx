import React, { useEffect, useState } from 'react';
import { Container, Card, Row, Col, ProgressBar, Badge, Button, Form, InputGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';

const LiveTurnoutTracker = () => {
  const navigate = useNavigate();
  const [turnoutData, setTurnoutData] = useState({});
  const [isConnected, setIsConnected] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    const connection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7076/hubs/turnout', {
        accessTokenFactory: () => token || ''
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => {
        setIsConnected(true);
      })
      .catch((err) => console.error('SignalR Connection Error:', err));

    // Listen to real-time C# SignalR broadcasts
    connection.on('ReceiveGlobalTurnoutUpdate', (data) => {
      if (!data) return;

      setTurnoutData((prev) => ({
        ...prev,
        [data.boothId]: {
          boothId: data.boothId,
          votedCount: Number(data.votedCount || 0),
          totalVoters: Number(data.totalVoters || 0),
          percentage: Number(data.percentage || 0),
          timestamp: data.timestamp
            ? new Date(data.timestamp).toLocaleTimeString()
            : new Date().toLocaleTimeString()
        }
      }));
    });

    return () => {
      connection.stop();
    };
  }, []);

  const boothList = Object.values(turnoutData);

  // Constituency KPI Aggregations
  const totalEnrolled = boothList.reduce((acc, b) => acc + (b.totalVoters || 0), 0);
  const totalVoted = boothList.reduce((acc, b) => acc + (b.votedCount || 0), 0);
  const overallPercentage = totalEnrolled > 0 ? ((totalVoted / totalEnrolled) * 100).toFixed(2) : '0.00';

  // Search and Pace Filters
  const filteredBooths = boothList.filter((b) => {
    const matchesSearch = `Booth #${b.boothId}`.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterType === 'HIGH') return matchesSearch && b.percentage >= 50;
    if (filterType === 'MID') return matchesSearch && b.percentage >= 20 && b.percentage < 50;
    if (filterType === 'LOW') return matchesSearch && b.percentage < 20;

    return matchesSearch;
  });

  const getVariant = (percentage) => {
    if (percentage >= 50) return 'success';
    if (percentage >= 20) return 'warning';
    return 'danger';
  };

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '50px' }}>
      {/* Header Bar */}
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
          <div className="d-flex align-items-center gap-3">
            <div
              className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-1"
              style={{ width: '44px', height: '44px', flexShrink: 0, cursor: 'pointer' }}
              onClick={() => navigate('/home')}
              title="Go to Home"
            >
              <img
                src="/images/Home.png"
                alt="Home"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>

            <div>
              <div className="d-flex align-items-center gap-2">
                <h4 className="fw-bold mb-0 text-white" style={{ letterSpacing: '0.3px' }}>
                  Live Polling Turnout Tracker
                </h4>
                <Badge bg={isConnected ? 'success' : 'danger'} className="rounded-pill px-2 py-1 small">
                  {isConnected ? '● LIVE' : 'CONNECTING...'}
                </Badge>
              </div>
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

            <div className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-1" style={{ width: '44px', height: '44px' }}>
              <img src="/images/PulseOfTheMasses.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </Container>
      </header>

      <Container style={{ maxWidth: '1100px' }}>
        {/* KPI Summary Banner */}
        <Row className="mb-4 g-3">
          <Col lg={6}>
            <Card className="border-0 shadow-sm p-4 text-white h-100" style={{ background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)', borderRadius: '20px' }}>
              <span className="text-uppercase fw-semibold opacity-75 small" style={{ letterSpacing: '1px' }}>
                Overall Constituency Turnout
              </span>
              <h1 className="fw-bold display-4 my-2">{overallPercentage}%</h1>
              <ProgressBar now={parseFloat(overallPercentage)} variant="success" style={{ height: '8px', borderRadius: '4px' }} />
            </Card>
          </Col>

          <Col lg={6}>
            <Row className="g-3 h-100">
              <Col xs={4}>
                <Card className="border-0 shadow-sm p-3 text-center h-100" style={{ borderRadius: '18px' }}>
                  <small className="text-muted fw-semibold">Votes Cast</small>
                  <h4 className="fw-bold text-dark mt-2 mb-0">{totalVoted.toLocaleString()}</h4>
                </Card>
              </Col>
              <Col xs={4}>
                <Card className="border-0 shadow-sm p-3 text-center h-100" style={{ borderRadius: '18px' }}>
                  <small className="text-muted fw-semibold">Total Voters</small>
                  <h4 className="fw-bold text-dark mt-2 mb-0">{totalEnrolled.toLocaleString()}</h4>
                </Card>
              </Col>
              <Col xs={4}>
                <Card className="border-0 shadow-sm p-3 text-center h-100" style={{ borderRadius: '18px' }}>
                  <small className="text-muted fw-semibold">Active Booths</small>
                  <h4 className="fw-bold text-dark mt-2 mb-0">{boothList.length}</h4>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Filter Controls */}
        <Card className="border-0 shadow-sm p-3 mb-4" style={{ borderRadius: '20px' }}>
          <Row className="align-items-center g-3">
            <Col md={6}>
              <InputGroup className="border rounded-pill overflow-hidden">
                <Form.Control
                  type="text"
                  placeholder="Search booth number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-0 shadow-none py-2 px-3"
                />
              </InputGroup>
            </Col>

            <Col md={6} className="d-flex justify-content-md-end gap-2 flex-wrap">
              <Button
                size="sm"
                variant={filterType === 'ALL' ? 'danger' : 'outline-secondary'}
                className="rounded-pill px-3 fw-semibold"
                style={filterType === 'ALL' ? { backgroundColor: '#e65100', borderColor: '#e65100' } : {}}
                onClick={() => setFilterType('ALL')}
              >
                All Booths
              </Button>
              <Button
                size="sm"
                variant={filterType === 'HIGH' ? 'success' : 'outline-secondary'}
                className="rounded-pill px-3 fw-semibold"
                onClick={() => setFilterType('HIGH')}
              >
                High (&gt;50%)
              </Button>
              <Button
                size="sm"
                variant={filterType === 'MID' ? 'warning' : 'outline-secondary'}
                className="rounded-pill px-3 fw-semibold"
                onClick={() => setFilterType('MID')}
              >
                Mid (20-50%)
              </Button>
              <Button
                size="sm"
                variant={filterType === 'LOW' ? 'danger' : 'outline-secondary'}
                className="rounded-pill px-3 fw-semibold"
                onClick={() => setFilterType('LOW')}
              >
                Low (&lt;20%)
              </Button>
            </Col>
          </Row>
        </Card>

        {/* Real-Time Booth Stream Cards */}
        {filteredBooths.length === 0 ? (
          <Card className="border-0 shadow-sm p-5 text-center text-muted" style={{ borderRadius: '20px' }}>
            <h5 className="mb-0">
              {boothList.length === 0
                ? 'Waiting for polling day activity... Real-time turnout data will stream here automatically.'
                : 'No booth activity matches the current search/filter.'}
            </h5>
          </Card>
        ) : (
          <Row className="g-4">
            {filteredBooths.map((stat) => {
              const variant = getVariant(stat.percentage);
              const remaining = stat.totalVoters - stat.votedCount;

              return (
                <Col key={stat.boothId} md={6} lg={4}>
                  <Card className="border-0 shadow-sm p-4 h-100" style={{ borderRadius: '20px' }}>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="fw-bold text-dark mb-0">Booth #{stat.boothId}</h5>
                        <small className="text-muted fw-medium">GOA Constituency</small>
                      </div>
                      <Badge bg={variant} className="fs-6 px-3 py-2 rounded-pill">
                        {stat.percentage.toFixed(2)}%
                      </Badge>
                    </div>

                    <ProgressBar
                      now={stat.percentage}
                      variant={variant}
                      className="my-3"
                      style={{ height: '10px', borderRadius: '6px' }}
                    />

                    <div className="bg-light p-3 rounded-3 mb-3" style={{ fontSize: '0.88rem' }}>
                      <div className="d-flex justify-content-between mb-1">
                        <span className="text-muted">Voted / Enrolled:</span>
                        <strong className="text-dark">
                          {stat.votedCount} / {stat.totalVoters}
                        </strong>
                      </div>
                      <div className="d-flex justify-content-between">
                        <span className="text-muted">Remaining:</span>
                        <strong className="text-dark">{remaining > 0 ? remaining : 0}</strong>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top small text-muted">
                      <span>⏱️ {stat.timestamp}</span>
                      <span className={`fw-bold text-${variant}`}>
                        {stat.percentage >= 50 ? '🔥 High Pace' : stat.percentage >= 20 ? '⚡ Steady' : '🐢 Slow'}
                      </span>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>
    </div>
  );
};

export default LiveTurnoutTracker;