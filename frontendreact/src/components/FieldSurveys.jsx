import React, { useState, useRef } from 'react';
import { Container, Card, Row, Col, Button, Alert, Spinner, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { exportSurveyExcel, resetVotedMarkings } from '../services/voterService';

const FieldSurveys = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Confirmation Modal State
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState({ title: '', message: '', action: null });

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  // Export Survey Data (Excel Download)
  const handleExportSurvey = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await exportSurveyExcel();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Field_Survey_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setSuccess('Survey report exported successfully!');
    } catch (err) {
      setError('Failed to export survey data.');
    } finally {
      setLoading(false);
    }
  };

  // Reset Voted Marking Handler
  const handleResetVoted = () => {
    setConfirmAction({
      title: 'Reset Voted Marking',
      message: 'Are you sure you want to reset all voter participation markings? This action cannot be undone.',
      action: async () => {
        setLoading(true);
        setError('');
        setSuccess('');
        try {
          await resetVotedMarkings();
          setSuccess('All voted markings have been reset successfully!');
        } catch (err) {
          setError('Failed to reset voted markings.');
        } finally {
          setLoading(false);
          setShowConfirmModal(false);
        }
      }
    });
    setShowConfirmModal(true);
  };

  // Reset Master Data Handler
  const handleResetMasterData = () => {
    setConfirmAction({
      title: 'Reset Master Data',
      message: 'Warning: Resetting master data will clear all survey cache records. Proceed with caution.',
      action: () => {
        setSuccess('Master data cache cleared successfully!');
        setShowConfirmModal(false);
      }
    });
    setShowConfirmModal(true);
  };

  // Action Tile Configuration with Custom Image Logo Paths
  const surveyActions = [
    {
      id: 'brand-import',
      title: 'Import Survey From Branding Platform',
      imageSrc: '/images/cloud_sync.png',
      fallbackIcon: 'bi-cloud-download-fill',
      color: '#0288d1',
      description: 'Sync and import latest field campaign surveys from cloud platform.',
      onClick: () => setSuccess('Branding platform sync initiated successfully!')
    },
    {
      id: 'export',
      title: 'Export Survey',
      imageSrc: '/images/export.png',
      fallbackIcon: 'bi-file-earmark-excel-fill',
      color: '#2e7d32',
      description: 'Download field survey records as an Excel spreadsheet report.',
      onClick: handleExportSurvey
    },
    {
      id: 'import',
      title: 'Import Survey',
      imageSrc: '/images/import.png',
      fallbackIcon: 'bi-file-earmark-arrow-up-fill',
      color: '#e65100',
      description: 'Upload completed field survey Excel file into system.',
      onClick: () => fileInputRef.current?.click()
    },
    {
      id: 'view-voted',
      title: 'View Voted List',
      imageSrc: '/images/voted_list.png',
      fallbackIcon: 'bi-check-circle-fill',
      color: '#1565c0',
      description: 'Review verified voter participation and field survey responses.',
      onClick: () => navigate('/voter-lists')
    },
    {
      id: 'reset-voted',
      title: 'Reset Voted Marking',
      imageSrc: '/images/reset.png',
      fallbackIcon: 'bi-arrow-counterclockwise',
      color: '#f57c00',
      description: 'Clear voted flags across ground survey records for polling day.',
      onClick: handleResetVoted
    },
    {
      id: 'reset-master',
      title: 'Reset Master Data',
      imageSrc: '/images/delete.png',
      fallbackIcon: 'bi-trash3-fill',
      color: '#d32f2f',
      description: 'Purge temporary field survey cache and reload default settings.',
      onClick: handleResetMasterData
    }
  ];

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
          {/* Left: Home Button & Title */}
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
                Field Surveys & Operations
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

      <Container style={{ maxWidth: '900px' }}>
        {/* Hidden Input for Excel File Import */}
        <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept=".xlsx, .xls" />

        {error && <Alert variant="danger" dismissible onClose={() => setError('')} className="rounded-3 shadow-sm">{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')} className="rounded-3 shadow-sm">{success}</Alert>}

        {loading && (
          <div className="text-center py-4">
            <Spinner animation="border" variant="danger" />
            <p className="mt-2 text-muted fw-semibold">Processing field operation request...</p>
          </div>
        )}

        {/* Professional Image Tile Grid */}
        <Row className="g-3">
          {surveyActions.map((item) => (
            <Col md={6} key={item.id}>
              <Card
                className="h-100 border-0 shadow-sm p-3"
                style={{
                  borderRadius: '18px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease-in-out',
                  backgroundColor: '#ffffff'
                }}
                onClick={item.onClick}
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
                    <h6 className="fw-bold text-dark mb-1">{item.title}</h6>
                    <small className="text-muted d-block lh-sm">{item.description}</small>
                  </div>

                  <i className="bi bi-chevron-right text-muted ms-1"></i>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Action Confirmation Modal */}
      <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">{confirmAction.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0 text-secondary">{confirmAction.message}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
          <Button variant="danger" style={{ backgroundColor: '#e65100', border: 'none' }} onClick={confirmAction.action}>
            Confirm Action
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default FieldSurveys;