import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Button, Spinner, Alert, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, Legend, CartesianGrid, AreaChart, Area
} from 'recharts';
import { getDashboardStats } from '../services/voterService';
import PartyVoteShareWidget from './PartyVoteShareWidget'; // Added Import

// Dedicated Distinct Color Palettes
const GENDER_COLORS = {
  Female: '#e91e63',  // Vibrant Pink/Rose
  Male: '#1976d2',    // Vibrant Blue
  Other: '#9c27b0',   // Deep Purple
  Unknown: '#757575'  // Neutral Gray
};

const STATUS_COLORS = {
  Active: '#2e7d32',    // Emerald Green
  Additions: '#0288d1', // Cyan/Blue
  Deleted: '#d32f2f',   // Bright Red
  Shifted: '#f57c00'    // Amber Orange
};

const BAR_COLORS = [
  '#e65100', // Deep Orange
  '#1976d2', // Blue
  '#2e7d32', // Emerald Green
  '#8e24aa', // Purple
  '#d81b60', // Rose
  '#00838f', // Teal
  '#f57c00', // Amber
  '#c2185b', // Crimson
  '#0288d1', // Light Blue
  '#43a047'  // Green
];

const PALETTE = ['#1565c0', '#d81b60', '#2e7d32', '#f57c00', '#6a1b9a', '#00838f', '#c2185b', '#43a047'];

const DataDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGraph, setSelectedGraph] = useState('ALL');

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data))
      .catch(() => setError('Failed to load dashboard analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const graphOptions = [
    { id: 'ALL', label: 'All Analytics Overview', icon: 'bi-grid-fill' },
    { id: 'PARTY', label: 'Party Vote Share', icon: 'bi-flag-fill' }, // Added Party Filter
    { id: 'VILLAGE', label: 'Village-wise Distribution', icon: 'bi-house-door-fill' },
    { id: 'GENDER', label: 'Gender Demographics', icon: 'bi-gender-ambiguous' },
    { id: 'STATUS', label: 'Voter Status Breakdown', icon: 'bi-pie-chart-fill' },
    { id: 'CASTE', label: 'Caste Wise Count', icon: 'bi-people-fill' },
    { id: 'AGE', label: 'Age Group Analysis', icon: 'bi-bar-chart-line-fill' }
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
                alt="Home"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  if (e.target.nextSibling) e.target.nextSibling.style.display = 'block';
                }}
              />
              <i className="bi bi-house-fill text-danger fs-5" style={{ display: 'none' }}></i>
            </div>

            <div>
              <div className="d-flex align-items-center gap-2">
                <h4 className="fw-bold mb-0 text-white" style={{ letterSpacing: '0.3px' }}>
                  Data & Analytics Dashboard
                </h4>
                <Badge bg="light" text="dark" className="rounded-pill px-2 py-1 small fw-semibold">
                  Analytics
                </Badge>
              </div>
              <small className="text-white-50 fw-medium">GOA Assembly Constituency</small>
            </div>
          </div>

          {/* Right: Logout Button, Dashboard Icon & PulseOfTheMasses Branding */}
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
              className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-2"
              style={{ width: '44px', height: '44px', flexShrink: 0 }}
              title="Dashboard Overview"
            >
              <img
                src="/images/dashboard.png"
                alt="Dashboard Icon"
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>

            <div
              className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden p-1"
              style={{ width: '44px', height: '44px', flexShrink: 0 }}
            >
              <img
                src="/images/PulseOfTheMasses.png"
                alt="Pulse of Masses Logo"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>
        </Container>
      </header>

      <Container style={{ maxWidth: '1100px' }}>
        {error && <Alert variant="danger" className="rounded-3 shadow-sm">{error}</Alert>}

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="danger" />
            <p className="mt-2 text-muted fw-semibold">Calculating electoral analytics...</p>
          </div>
        ) : (
          <>
            {/* KPI Summary Banner */}
            <Row className="mb-4">
              <Col md={12}>
                <Card
                  className="border-0 shadow-sm p-4 text-center text-white"
                  style={{
                    background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                    borderRadius: '20px'
                  }}
                >
                  <div className="d-flex align-items-center justify-content-center gap-3">
                    <div className="bg-white bg-opacity-10 rounded-circle p-3 d-flex align-items-center justify-content-center">
                      <i className="bi bi-people-fill fs-1 text-white"></i>
                    </div>
                    <div className="text-start">
                      <span className="text-uppercase fw-semibold opacity-75 d-block small" style={{ letterSpacing: '1px' }}>
                        Total Registered Voters
                      </span>
                      <h1 className="fw-bold mb-0 display-5">{stats?.totalVoters?.toLocaleString()}</h1>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>

            {/* Graph View Filters */}
            <Card className="border-0 shadow-sm p-3 mb-4" style={{ borderRadius: '20px' }}>
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <span className="fw-bold text-secondary small text-uppercase" style={{ letterSpacing: '0.5px' }}>
                  <i className="bi bi-filter-circle me-1 text-danger"></i> Select Graph View:
                </span>
                <div className="d-flex flex-wrap gap-2">
                  {graphOptions.map((opt) => (
                    <Button
                      key={opt.id}
                      variant={selectedGraph === opt.id ? 'danger' : 'outline-secondary'}
                      size="sm"
                      className="rounded-pill px-3 d-flex align-items-center gap-2 fw-semibold"
                      style={{
                        backgroundColor: selectedGraph === opt.id ? '#e65100' : 'transparent',
                        borderColor: selectedGraph === opt.id ? '#e65100' : '#dee2e6'
                      }}
                      onClick={() => setSelectedGraph(opt.id)}
                    >
                      <i className={`bi ${opt.icon}`}></i> {opt.label}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Analytics Grid */}
            <Row className="g-4">
              {/* Party Vote Share Real-Time Widget */}
              {(selectedGraph === 'ALL' || selectedGraph === 'PARTY') && (
                <Col md={12}>
                  <PartyVoteShareWidget />
                </Col>
              )}

              {/* Village Wise Chart */}
              {(selectedGraph === 'ALL' || selectedGraph === 'VILLAGE') && (
                <Col md={12}>
                  <Card className="border-0 shadow-sm p-4" style={{ borderRadius: '20px' }}>
                    <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                      <i className="bi bi-house-door-fill text-danger fs-5"></i> Village-Wise Voters (Top 10)
                    </h6>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={stats?.villageWiseVoters}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="label" stroke="#6c757d" />
                        <YAxis stroke="#6c757d" />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {stats?.villageWiseVoters?.map((entry, idx) => (
                            <Cell key={`village-cell-${idx}`} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              )}

              {/* Gender Distribution Pie Chart */}
              {(selectedGraph === 'ALL' || selectedGraph === 'GENDER') && (
                <Col md={6}>
                  <Card className="border-0 shadow-sm p-4 h-100" style={{ borderRadius: '20px' }}>
                    <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                      <i className="bi bi-gender-ambiguous text-primary fs-5"></i> Gender Demographics
                    </h6>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={stats?.genderDistribution}
                          dataKey="value"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          outerRadius={85}
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {stats?.genderDistribution.map((entry, idx) => (
                            <Cell
                              key={`gender-cell-${idx}`}
                              fill={GENDER_COLORS[entry.label] || PALETTE[idx % PALETTE.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              )}

              {/* Status Breakdown Pie Chart */}
              {(selectedGraph === 'ALL' || selectedGraph === 'STATUS') && (
                <Col md={6}>
                  <Card className="border-0 shadow-sm p-4 h-100" style={{ borderRadius: '20px' }}>
                    <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                      <i className="bi bi-pie-chart-fill text-success fs-5"></i> Voter Status Breakdown
                    </h6>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie
                          data={stats?.statusBreakdown}
                          dataKey="value"
                          nameKey="label"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={85}
                          label
                        >
                          {stats?.statusBreakdown.map((entry, idx) => (
                            <Cell
                              key={`status-cell-${idx}`}
                              fill={STATUS_COLORS[entry.label] || PALETTE[idx % PALETTE.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              )}

              {/* Age Demographics Area Chart */}
              {(selectedGraph === 'ALL' || selectedGraph === 'AGE') && (
                <Col md={6}>
                  <Card className="border-0 shadow-sm p-4 h-100" style={{ borderRadius: '20px' }}>
                    <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                      <i className="bi bi-bar-chart-line-fill text-warning fs-5"></i> Age Group Analysis
                    </h6>
                    <ResponsiveContainer width="100%" height={280}>
                      <AreaChart data={stats?.ageDemographics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="label" stroke="#6c757d" />
                        <YAxis stroke="#6c757d" />
                        <Tooltip />
                        <Area type="monotone" dataKey="value" stroke="#00897b" fill="#00897b22" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              )}

              {/* Caste Wise Bar Chart */}
              {(selectedGraph === 'ALL' || selectedGraph === 'CASTE') && (
                <Col md={6}>
                  <Card className="border-0 shadow-sm p-4 h-100" style={{ borderRadius: '20px' }}>
                    <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
                      <i className="bi bi-people-fill text-info fs-5"></i> Caste Wise Voter Representation
                    </h6>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={stats?.casteWiseVoters} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis type="number" stroke="#6c757d" />
                        <YAxis dataKey="label" type="category" width={100} stroke="#6c757d" />
                        <Tooltip />
                        <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                          {stats?.casteWiseVoters?.map((entry, idx) => (
                            <Cell key={`caste-cell-${idx}`} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </Col>
              )}
            </Row>
          </>
        )}
      </Container>
    </div>
  );
};

export default DataDashboard;