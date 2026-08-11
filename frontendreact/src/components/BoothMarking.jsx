import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Alert, Row, Col, Badge, Spinner } from 'react-bootstrap';
import axios from 'axios';

const BoothMarking = () => {
  const [epicNo, setEpicNo] = useState('');
  const [voter, setVoter] = useState(null);
  const [parties, setParties] = useState([]);
  const [selectedPartyId, setSelectedPartyId] = useState('');
  
  // UX & Loading States
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const API_BASE = 'https://localhost:7076/api';

  // 1. Load Political Parties on Component Mount
  useEffect(() => {
    const fetchParties = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE}/Analytics/parties`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setParties(res.data);
      } catch (err) {
        console.error('Failed to load political parties:', err);
      }
    };
    fetchParties();
  }, []);

  // 2. Search Voter by EPIC Number
  const handleFindVoter = async (e) => {
    e.preventDefault();
    if (!epicNo.trim()) return;

    setError('');
    setMessage('');
    setSelectedPartyId('');
    setSearching(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE}/Voters/search-epic?epicNo=${epicNo.trim()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setVoter(res.data);

      // Pre-populate dropdown if voter has already voted
      if (res.data?.preferredPartyId) {
        setSelectedPartyId(res.data.preferredPartyId.toString());
      }
    } catch (err) {
      setVoter(null);
      setError(err.response?.data || 'Voter not found with the provided EPIC number.');
    } finally {
      setSearching(false);
    }
  };

  // 3. Submit Mark Voted Request
  const handleMarkVoted = async () => {
    if (!voter) return;

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const payload = {
        preferredPartyId: selectedPartyId ? parseInt(selectedPartyId, 10) : null
      };

      await axios.post(`${API_BASE}/Voters/${voter.id}/mark-voted`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMessage(`Voter ${voter.fullName} successfully marked as VOTED!`);
      
      // Update local state to reflect voted status & recorded party
      setVoter({ 
        ...voter, 
        isVoted: true, 
        preferredPartyId: payload.preferredPartyId 
      });
    } catch (err) {
      setError(err.response?.data || 'Failed to mark voter as voted.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '650px' }}>
      {message && <Alert variant="success" dismissible onClose={() => setMessage('')}>{message}</Alert>}
      {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}

      {/* Search Card */}
      <Card className="shadow-sm border-0 p-4 mb-4 rounded-3">
        <Form onSubmit={handleFindVoter}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold text-dark">Search Voter by EPIC Number</Form.Label>
            <Form.Control
              type="text"
              placeholder="e.g. GOA8308623"
              value={epicNo}
              onChange={(e) => setEpicNo(e.target.value)}
            />
          </Form.Group>
          <Button 
            type="submit" 
            disabled={searching}
            style={{ backgroundColor: '#e65100', borderColor: '#e65100' }} 
            className="w-100 fw-bold py-2 text-white"
          >
            {searching ? <Spinner animation="border" size="sm" /> : 'Find Voter'}
          </Button>
        </Form>
      </Card>

      {/* Voter Details Card */}
      {voter && (
        <Card className="shadow-sm border-0 p-4 rounded-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <Badge bg="dark" className="fs-6 px-3 py-2">{voter.epicNo}</Badge>
            <Badge bg={voter.isVoted ? 'success' : 'warning'} className="fs-6 px-3 py-2 text-uppercase">
              {voter.isVoted ? 'VOTED' : 'NOT VOTED'}
            </Badge>
          </div>

          <h4 className="fw-bold text-dark mb-3">{voter.fullName}</h4>

          <Row className="mb-3 text-secondary" style={{ fontSize: '0.95rem' }}>
            <Col md={6} className="mb-2">Father/Husband: <br /><strong className="text-dark">{voter.fatherOrHusbandName || 'N/A'}</strong></Col>
            <Col md={6} className="mb-2">House No: <br /><strong className="text-dark">{voter.houseNo || 'N/A'}</strong></Col>
            <Col md={6} className="mb-2">Booth No: <br /><strong className="text-dark">Booth #{voter.boothNumber}</strong></Col>
            <Col md={6} className="mb-2">Age / Gender: <br /><strong className="text-dark">{voter.age} Yrs / {voter.gender}</strong></Col>
          </Row>

          {/* Party Dropdown Selector */}
          <Form.Group className="mb-4">
            <Form.Label className="fw-bold text-secondary small">
              Voted / Preferred Party (Optional)
            </Form.Label>
            <Form.Select
              disabled={voter.isVoted}
              value={selectedPartyId}
              onChange={(e) => setSelectedPartyId(e.target.value)}
              className="py-2"
            >
              <option value="">-- Select Party --</option>
              {parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          {/* Action Button */}
          <Button
            variant={voter.isVoted ? 'secondary' : 'warning'}
            disabled={voter.isVoted || submitting}
            onClick={handleMarkVoted}
            className="w-100 fw-bold py-2 text-white"
            style={{ 
              backgroundColor: voter.isVoted ? '#9e9e9e' : '#e65100', 
              borderColor: voter.isVoted ? '#9e9e9e' : '#e65100' 
            }}
          >
            {submitting ? (
              <Spinner animation="border" size="sm" />
            ) : voter.isVoted ? (
              'Voter Already Marked'
            ) : (
              'Mark as Voted'
            )}
          </Button>
        </Card>
      )}
    </div>
  );
};

export default BoothMarking;