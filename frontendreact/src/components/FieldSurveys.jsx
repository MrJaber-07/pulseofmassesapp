import React, { useState } from 'react';
import { Container, Card, ListGroup, Button, Modal, Form, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { exportSurveyExcel, uploadVoterExcel, resetVotedMarkings } from '../services/voterService';

const FieldSurveys = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Import Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [excelFile, setExcelFile] = useState(null);

  // Handle Export File Download
  const handleExport = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await exportSurveyExcel();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Survey_Export_${new Date().toISOString().slice(0, 10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setMessage({ type: 'success', text: 'Survey exported successfully!' });
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to export survey data.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle Import Submit
  const handleImportSubmit = async (e) => {
    e.preventDefault();
    if (!excelFile) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('file', excelFile);

    try {
      const res = await uploadVoterExcel(formData);
      setMessage({ type: 'success', text: `Imported ${res.data.totalImported} records successfully!` });
      setShowImportModal(false);
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to import survey Excel file.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle Reset Voted Marking
  const handleResetVoted = async () => {
    if (!window.confirm('Are you sure you want to reset all Voted markings?')) return;
    setLoading(true);
    try {
      const res = await resetVotedMarkings();
      setMessage({ type: 'success', text: `${res.data.resetCount} voted records reset to active.` });
    } catch (err) {
      setMessage({ type: 'danger', text: 'Failed to reset voted markings.' });
    } finally {
      setLoading(false);
    }
  };

  const surveyOptions = [
    {
      title: 'Import Survey From Branding Platform',
      icon: 'bi-cloud-download-fill',
      action: () => setShowImportModal(true)
    },
    {
      title: 'Export Survey',
      icon: 'bi-box-arrow-up-right',
      action: handleExport
    },
    {
      title: 'Import Survey',
      icon: 'bi-box-arrow-in-down',
      action: () => setShowImportModal(true)
    },
    {
      title: 'View Voted',
      icon: 'bi-check-square',
      action: () => navigate('/voters?status=Voted')
    },
    {
      title: 'Reset voted marking',
      icon: 'bi-trash',
      action: handleResetVoted
    },
    {
      title: 'Reset Master Data',
      icon: 'bi-arrow-clockwise',
      action: () => alert('Reset Master Data feature initiated.')
    }
  ];

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '30px' }}>
      {/* Header */}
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
        <h4 className="fw-bold mb-0 ms-3">Field Surveys</h4>
      </div>

      <Container style={{ maxWidth: '600px' }}>
        {message && <Alert variant={message.type}>{message.text}</Alert>}

        <Card className="border-0 shadow-sm" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <ListGroup variant="flush">
            {surveyOptions.map((opt, idx) => (
              <ListGroup.Item
                key={idx}
                action
                disabled={loading}
                className="d-flex align-items-center gap-3 p-3 border-bottom"
                onClick={opt.action}
              >
                <i className={`bi ${opt.icon} fs-4 text-danger`}></i>
                <span className="fw-semibold text-dark">{opt.title}</span>
              </ListGroup.Item>
            ))}
          </ListGroup>
        </Card>
      </Container>

      {/* Import Modal */}
      <Modal show={showImportModal} onHide={() => setShowImportModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Import Survey Data</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleImportSubmit}>
          <Modal.Body>
            <Form.Group>
              <Form.Label>Select Excel File (.xlsx)</Form.Label>
              <Form.Control
                type="file"
                accept=".xlsx, .xls"
                onChange={(e) => setExcelFile(e.target.files[0])}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowImportModal(false)}>Close</Button>
            <Button variant="danger" type="submit" disabled={loading}>
              {loading ? <Spinner animation="border" size="sm" /> : 'Upload'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default FieldSurveys;