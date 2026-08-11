import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Row, Col, Card, Form, Table, Button,
  Badge, Spinner, Modal, Alert
} from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  masterSearchVoters,
  getVillages,
  getBoothsByVillage,
  getCastes,
  getSubCastesByCaste,
  uploadVoterExcel
} from '../services/voterService';

const VoterDashboard = () => {
  const navigate = useNavigate();

  // Master Data State
  const [villages, setVillages] = useState([]);
  const [booths, setBooths] = useState([]);
  const [castes, setCastes] = useState([]);
  const [subCastes, setSubCastes] = useState([]);

  // Search & Filter State
  const [filters, setFilters] = useState({
    searchTerm: '',
    villageId: '',
    boothId: '',
    casteId: '',
    subCasteId: '',
    gender: '',
    status: '',
    minAge: '',
    maxAge: '',
    pageNumber: 1,
    pageSize: 10,
    sortBy: 'FullName',
    isDescending: false
  });

  // Results State
  const [voterData, setVoterData] = useState({ items: [], totalCount: 0, totalPages: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Excel Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [excelFile, setExcelFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  // Logout Handler
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  // Load initial lookup dropdowns
  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [vRes, cRes] = await Promise.all([getVillages(), getCastes()]);
        setVillages(vRes.data);
        setCastes(cRes.data);
      } catch (err) {
        console.error('Failed to load master lookup data:', err);
      }
    };
    loadMasterData();
  }, []);

  // Cascading Booth Dropdown
  useEffect(() => {
    if (filters.villageId) {
      getBoothsByVillage(filters.villageId).then((res) => setBooths(res.data));
    } else {
      setBooths([]);
    }
    setFilters((prev) => ({ ...prev, boothId: '' }));
  }, [filters.villageId]);

  // Cascading SubCaste Dropdown
  useEffect(() => {
    if (filters.casteId) {
      getSubCastesByCaste(filters.casteId).then((res) => setSubCastes(res.data));
    } else {
      setSubCastes([]);
    }
    setFilters((prev) => ({ ...prev, subCasteId: '' }));
  }, [filters.casteId]);

  // Execute Master Search
  const fetchVoters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null)
      );
      const res = await masterSearchVoters(cleanParams);
      setVoterData(res.data);
    } catch (err) {
      setError('Failed to fetch voter records. Please check your network or session.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchVoters();
  }, [fetchVoters]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      pageNumber: 1
    }));
  };

  const handleReset = () => {
    setFilters({
      searchTerm: '',
      villageId: '',
      boothId: '',
      casteId: '',
      subCasteId: '',
      gender: '',
      status: '',
      minAge: '',
      maxAge: '',
      pageNumber: 1,
      pageSize: 10,
      sortBy: 'FullName',
      isDescending: false
    });
  };

  // Excel Upload Handler
  const handleUploadExcel = async (e) => {
    e.preventDefault();
    if (!excelFile) return;

    setUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', excelFile);

    try {
      const res = await uploadVoterExcel(formData);
      setUploadStatus({
        type: 'success',
        msg: `Import completed! ${res.data.totalImported} voters added/updated.`
      });
      fetchVoters();
    } catch (err) {
      setUploadStatus({
        type: 'danger',
        msg: err.response?.data || 'Failed to upload Excel file.'
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '40px' }}>
      {/* Signature Orange Gradient Header Bar */}
      <div
        className="p-3 text-white shadow-sm d-flex align-items-center justify-content-between mb-4"
        style={{
          background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
          borderBottomLeftRadius: '24px',
          borderBottomRightRadius: '24px'
        }}
      >
        <div className="d-flex align-items-center gap-3">
          {/* Home Icon Container */}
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
                if (e.target.nextSibling) {
                  e.target.nextSibling.style.display = 'block';
                }
              }}
            />
            <i className="bi bi-house-fill text-danger fs-5" style={{ display: 'none' }}></i>
          </div>

          <div>
            <h4 className="fw-bold mb-0">Quick Search & Voters</h4>
            <small style={{ opacity: 0.9 }}>GOA Assembly Constituency</small>
          </div>
        </div>

        {/* Right Header Section */}
        <div className="d-flex align-items-center gap-2">
          {/* <Button
            variant="light"
            size="sm"
            className="fw-bold text-danger rounded-pill px-3 shadow-sm"
            onClick={() => setShowUploadModal(true)}
          >
            <i className="bi bi-file-earmark-excel me-1"></i> Import Excel
          </Button> */}
          <Button
            variant="outline-light"
            size="sm"
            className="rounded-pill px-3"
            onClick={handleLogout}
          >
            Logout
          </Button>

          {/* Pulse of the Masses Logo Positioned on the Right */}
          <div
            className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm overflow-hidden ms-1"
            style={{ width: '44px', height: '44px', flexShrink: 0 }}
          >
            <img
              src="/images/PulseOfTheMasses.png"
              alt="Pulse of Masses Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      </div>

      <Container fluid className="px-4">
        {error && <Alert variant="danger" className="rounded-3">{error}</Alert>}

        {/* Filters Card */}
        <Card className="shadow-sm mb-4 border-0" style={{ borderRadius: '20px' }}>
          <Card.Body className="p-4">
            <h6 className="fw-bold mb-3 text-secondary">
              <i className="bi bi-funnel-fill me-2 text-danger"></i>Master Search & Filters
            </h6>
            <Form>
              <Row className="g-3">
                <Col md={4}>
                  <Form.Control
                    type="text"
                    name="searchTerm"
                    placeholder="Search Full Name, EPIC No, House No..."
                    value={filters.searchTerm}
                    onChange={handleInputChange}
                    className="rounded-3"
                  />
                </Col>

                <Col md={2}>
                  <Form.Select name="villageId" value={filters.villageId} onChange={handleInputChange} className="rounded-3">
                    <option value="">All Villages</option>
                    {villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Select name="boothId" value={filters.boothId} onChange={handleInputChange} disabled={!filters.villageId} className="rounded-3">
                    <option value="">All Booths</option>
                    {booths.map((b) => <option key={b.id} value={b.id}>Booth #{b.boothNumber}</option>)}
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Select name="casteId" value={filters.casteId} onChange={handleInputChange} className="rounded-3">
                    <option value="">All Castes</option>
                    {castes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Select name="subCasteId" value={filters.subCasteId} onChange={handleInputChange} disabled={!filters.casteId} className="rounded-3">
                    <option value="">All Sub-Castes</option>
                    {subCastes.map((sc) => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Select name="gender" value={filters.gender} onChange={handleInputChange} className="rounded-3">
                    <option value="">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Select name="status" value={filters.status} onChange={handleInputChange} className="rounded-3">
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Additions">Additions</option>
                    <option value="Deleted">Deleted</option>
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Form.Control type="number" name="minAge" placeholder="Min Age" value={filters.minAge} onChange={handleInputChange} className="rounded-3" />
                </Col>

                <Col md={2}>
                  <Form.Control type="number" name="maxAge" placeholder="Max Age" value={filters.maxAge} onChange={handleInputChange} className="rounded-3" />
                </Col>

                <Col md={2}>
                  <Form.Select name="pageSize" value={filters.pageSize} onChange={handleInputChange} className="rounded-3">
                    <option value={10}>10 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                    <option value={500}>500 per page</option>
                    <option value={1000}>1000 per page</option>
                  </Form.Select>
                </Col>

                <Col md={2}>
                  <Button
                    variant="secondary"
                    onClick={handleReset}
                    className="w-100 rounded-3 fw-semibold"
                  >
                    Reset Filters
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>

        {/* Voter Table Card */}
        <Card className="shadow-sm border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Body className="p-0">
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom bg-white">
              <span className="fw-bold text-dark">
                Total Found: <Badge bg="danger" className="ms-1 px-3 py-2 rounded-pill">{voterData.totalCount}</Badge>
              </span>
              {loading && <Spinner animation="border" size="sm" variant="danger" />}
            </div>

            <Table responsive hover className="align-middle mb-0">
              <thead className="table-light text-secondary">
                <tr>
                  <th>Sr No</th>
                  <th>EPIC No</th>
                  <th>Full Name</th>
                  <th>Father / Husband</th>
                  <th>House No</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Village</th>
                  <th>Booth</th>
                  <th>Caste / Sub-Caste</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {voterData.items.map((v) => (
                  <tr key={v.id}>
                    <td>{v.srNo}</td>
                    <td><Badge bg="dark" className="rounded-pill px-2 py-1">{v.epicNo}</Badge></td>
                    <td className="fw-bold text-dark">{v.fullName}</td>
                    <td>{v.fatherOrHusbandName || '-'}</td>
                    <td>{v.houseNo || '-'}</td>
                    <td>{v.age}</td>
                    <td>{v.gender}</td>
                    <td>{v.villageName || '-'}</td>
                    <td>{v.boothNumber ? `Booth #${v.boothNumber}` : '-'}</td>
                    <td>
                      {v.casteName ? `${v.casteName}${v.subCasteName ? ` (${v.subCasteName})` : ''}` : '-'}
                    </td>
                    <td>
                      <Badge bg={v.status === 'Active' ? 'success' : v.status === 'Additions' ? 'info' : 'danger'} className="rounded-pill px-2 py-1">
                        {v.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {!loading && voterData.items.length === 0 && (
                  <tr>
                    <td colSpan="11" className="text-center py-4 text-muted">
                      No matching voter records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>

            {/* Pagination & Page Size Control */}
            <div className="d-flex justify-content-between align-items-center p-3 border-top bg-white flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <span className="small text-muted fw-semibold">Rows per page:</span>
                <Form.Select
                  size="sm"
                  name="pageSize"
                  value={filters.pageSize}
                  onChange={handleInputChange}
                  style={{ width: '110px' }}
                  className="rounded-2"
                >
                  <option value={10}>10</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={500}>500</option>
                  <option value={1000}>1000</option>
                </Form.Select>
              </div>

              <div className="d-flex align-items-center gap-3">
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="rounded-pill px-3"
                  disabled={filters.pageNumber <= 1}
                  onClick={() => setFilters((p) => ({ ...p, pageNumber: p.pageNumber - 1 }))}
                >
                  Previous
                </Button>
                <span className="small text-muted fw-semibold">
                  Page {filters.pageNumber} of {voterData.totalPages || 1}
                </span>
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="rounded-pill px-3"
                  disabled={filters.pageNumber >= voterData.totalPages}
                  onClick={() => setFilters((p) => ({ ...p, pageNumber: p.pageNumber + 1 }))}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* Excel Upload Modal */}
        <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} centered>
          <Modal.Header closeButton>
            <Modal.Title className="fs-6 fw-bold">Import Voter Excel File</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleUploadExcel}>
            <Modal.Body>
              {uploadStatus && <Alert variant={uploadStatus.type}>{uploadStatus.msg}</Alert>}
              <Form.Group className="mb-3">
                <Form.Label>Select Spreadsheet (.xlsx)</Form.Label>
                <Form.Control
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={(e) => setExcelFile(e.target.files[0])}
                  required
                />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowUploadModal(false)}>Close</Button>
              <Button
                type="submit"
                disabled={uploading}
                style={{
                  background: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)',
                  border: 'none'
                }}
              >
                {uploading ? <Spinner animation="border" size="sm" /> : 'Start Upload'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </div>
  );
};

export default VoterDashboard;