import React, { useEffect, useState } from 'react';
import { Card, Row, Col, ProgressBar, Spinner, Alert } from 'react-bootstrap';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const PartyVoteShareWidget = ({ boothId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_BASE = 'https://localhost:7076/api';

  useEffect(() => {
    const fetchPartyShare = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem('token');
        const url = boothId
          ? `${API_BASE}/Analytics/party-wise-share?boothId=${boothId}`
          : `${API_BASE}/Analytics/party-wise-share`;

        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error('Failed to load party vote distribution:', err);
        setError('Unable to load party vote share analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchPartyShare();
  }, [boothId]);

  if (loading) {
    return (
      <Card className="border-0 shadow-sm rounded-4 p-4 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2 text-muted small fw-semibold">Loading Party Vote Distribution...</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-0 shadow-sm rounded-4 p-4">
        <Alert variant="danger" className="mb-0">{error}</Alert>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm rounded-4 p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold text-dark mb-0">
          <i className="bi bi-flag-fill text-danger me-2"></i>
          Party-Wise Vote Preference & Distribution
        </h5>
        {boothId && (
          <span className="badge bg-secondary px-3 py-2">Booth #{boothId}</span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="text-center py-4">
          <i className="bi bi-inbox fs-2 text-muted d-block mb-2"></i>
          <p className="text-muted mb-0 fw-medium">No voter preference data recorded yet.</p>
        </div>
      ) : (
        <Row className="align-items-center g-4">
          {/* Pie Chart Representation */}
          <Col md={6} style={{ height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="voteCount"
                  nameKey="partyName"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label={({ partyName, sharePercentage }) => `${partyName}: ${sharePercentage}%`}
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`party-cell-${index}`} 
                      fill={entry.colorHex || '#1976d2'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value, name, item) => [
                    `${value} Votes (${item.payload.sharePercentage}%)`, 
                    item.payload.partyName
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </Col>

          {/* Progress Bar Breakdown */}
          <Col md={6}>
            {data.map((party) => (
              <div key={party.partyId} className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-semibold text-dark">{party.partyName}</span>
                  <span className="fw-bold text-secondary">
                    {party.voteCount} Votes ({party.sharePercentage}%)
                  </span>
                </div>
                
                {/* Corrected React-Bootstrap ProgressBar syntax */}
                <ProgressBar style={{ height: '10px', backgroundColor: '#e9ecef', borderRadius: '5px' }}>
                  <ProgressBar 
                    now={party.sharePercentage} 
                    style={{ backgroundColor: party.colorHex || '#1976d2', borderRadius: '5px' }} 
                  />
                </ProgressBar>
              </div>
            ))}
          </Col>
        </Row>
      )}
    </Card>
  );
};

export default PartyVoteShareWidget;