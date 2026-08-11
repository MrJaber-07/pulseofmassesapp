import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Nav, Table, Button, Modal, Form, Badge, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import {
  getVillages, createVillage, updateVillage, deleteVillage,
  getBoothsByVillage, createBooth, updateBooth, deleteBooth,
  getCastes, createCaste, updateCaste, deleteCaste,
  masterSearchVoters, createVoter, updateVoter, deleteVoter
} from '../services/voterService';

const parseApiError = (err, fallbackMsg = 'An error occurred.') => {
  const data = err.response?.data;
  if (typeof data === 'string') return data;
  if (data?.UserMessage) return data.UserMessage;
  if (data?.SupportMessages) return data.SupportMessages;
  if (data?.ValidationMessage) return data.ValidationMessage;
  if (data?.message) return data.message;
  return fallbackMsg;
};

const AdminManagement = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('villages');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Tables & Dropdown Options State
  const [villages, setVillages] = useState([]);
  const [booths, setBooths] = useState([]);
  const [castes, setCastes] = useState([]);
  const [modalBooths, setModalBooths] = useState([]);
  const [voterData, setVoterData] = useState({ items: [], totalCount: 0, totalPages: 1 });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selectedVillageId, setSelectedVillageId] = useState('');

  // Modal Form State
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    boothNumber: '',
    villageId: '',
    boothId: '',
    subCasteId: '',
    epicNo: '',
    srNo: '',
    fullName: '',
    fatherOrHusbandName: '',
    surname: '',
    houseNo: '',
    age: '',
    gender: 'Male',
    status: 'Active',
    reason: 'N/A'
  });

  const loadTabData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      if (activeTab === 'villages') {
        const res = await getVillages();
        setVillages(res.data);
      } else if (activeTab === 'booths') {
        const vRes = await getVillages();
        setVillages(vRes.data);
        const targetVillageId = selectedVillageId || (vRes.data[0]?.id || '');
        if (targetVillageId) {
          setSelectedVillageId(targetVillageId);
          const bRes = await getBoothsByVillage(targetVillageId);
          setBooths(bRes.data);
        } else {
          setBooths([]);
        }
      } else if (activeTab === 'castes') {
        const res = await getCastes();
        setCastes(res.data);
      } else if (activeTab === 'voters') {
        const res = await masterSearchVoters({ pageNumber: currentPage, pageSize: itemsPerPage });
        setVoterData(res.data);
        const [vRes, cRes] = await Promise.all([getVillages(), getCastes()]);
        setVillages(vRes.data);
        setCastes(cRes.data);
      }
    } catch (err) {
      setError(parseApiError(err, 'Failed to load server records.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, currentPage, itemsPerPage, selectedVillageId]);

  useEffect(() => {
    loadTabData();
  }, [loadTabData]);

  // Dynamically load booths whenever village changes in modal
  useEffect(() => {
    if (showModal && activeTab === 'voters' && formData.villageId) {
      getBoothsByVillage(formData.villageId)
        .then((res) => {
          const list = res.data || [];
          setModalBooths(list);
          if (list.length > 0 && !list.some((b) => String(b.id) === String(formData.boothId))) {
            setFormData((prev) => ({ ...prev, boothId: list[0].id }));
          }
        })
        .catch(() => setModalBooths([]));
    }
  }, [showModal, activeTab, formData.villageId]);

  const handleOpenModal = (item = null) => {
    setEditingItem(item);
    const defaultVillage = villages[0]?.id || '';

    if (item) {
      setFormData({
        name: item.name || '',
        boothNumber: item.boothNumber || '',
        villageId: item.villageId || defaultVillage,
        boothId: item.boothId || 1,
        subCasteId: item.subCasteId || 1,
        epicNo: item.epicNo || '',
        srNo: item.srNo || 1,
        fullName: item.fullName || '',
        fatherOrHusbandName: item.fatherOrHusbandName || '',
        surname: item.surname || '',
        houseNo: item.houseNo || '',
        age: item.age || '',
        gender: item.gender || 'Male',
        status: item.status || 'Active',
        reason: item.reason || 'N/A'
      });
    } else {
      setFormData({
        name: '',
        boothNumber: '',
        villageId: selectedVillageId || defaultVillage,
        boothId: 1,
        subCasteId: 1,
        epicNo: '',
        srNo: (voterData.totalCount || 0) + 1,
        fullName: '',
        fatherOrHusbandName: '',
        surname: '',
        houseNo: '',
        age: '',
        gender: 'Male',
        status: 'Active',
        reason: 'N/A'
      });
    }
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      if (activeTab === 'villages') {
        if (editingItem) {
          await updateVillage(editingItem.id, { id: editingItem.id, name: formData.name });
        } else {
          await createVillage({ name: formData.name });
        }
      } else if (activeTab === 'booths') {
        const payload = { boothNumber: parseInt(formData.boothNumber, 10), villageId: formData.villageId };
        if (editingItem) {
          await updateBooth(editingItem.id, { id: editingItem.id, ...payload });
        } else {
          await createBooth(payload);
        }
      } else if (activeTab === 'castes') {
        if (editingItem) {
          await updateCaste(editingItem.id, { id: editingItem.id, name: formData.name });
        } else {
          await createCaste({ name: formData.name });
        }
      } else if (activeTab === 'voters') {
        const payload = {
          epicNo: formData.epicNo,
          srNo: parseInt(formData.srNo, 10) || 1,
          fullName: formData.fullName,
          fatherOrHusbandName: formData.fatherOrHusbandName || '',
          surname: formData.surname || '',
          houseNo: formData.houseNo || '',
          age: parseInt(formData.age, 10) || 0,
          gender: formData.gender,
          status: formData.status,
          reason: formData.reason || 'N/A',
          boothId: parseInt(formData.boothId, 10) || 1,
          subCasteId: formData.subCasteId ? parseInt(formData.subCasteId, 10) : 1
        };

        if (editingItem) {
          await updateVoter(editingItem.id, { id: editingItem.id, ...payload });
        } else {
          await createVoter(payload);
        }
      }

      setShowModal(false);
      setSuccess(`Record successfully ${editingItem ? 'updated' : 'created'}!`);
      loadTabData();
    } catch (err) {
      setError(parseApiError(err, 'Failed to save record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (activeTab === 'villages') await deleteVillage(id);
      if (activeTab === 'booths') await deleteBooth(id);
      if (activeTab === 'castes') await deleteCaste(id);
      if (activeTab === 'voters') await deleteVoter(id);

      setSuccess('Record deleted successfully!');
      loadTabData();
    } catch (err) {
      setError(parseApiError(err, 'Failed to delete record.'));
      setLoading(false);
    }
  };

  const activeList = activeTab === 'voters' ? voterData.items : (activeTab === 'villages' ? villages : activeTab === 'booths' ? booths : castes);
  const totalPages = activeTab === 'voters' ? (voterData.totalPages || 1) : (Math.ceil(activeList.length / itemsPerPage) || 1);
  const displayedItems = activeTab === 'voters' ? voterData.items : activeList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', paddingBottom: '40px' }}>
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
              className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm p-1"
              style={{ width: '44px', height: '44px', cursor: 'pointer' }}
              onClick={() => navigate('/home')}
            >
              <img src="/images/Home.png" alt="Home" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <h4 className="fw-bold mb-0 text-white">Admin CRUD Management</h4>
              <small className="text-white-50 fw-medium">GOA Assembly Constituency</small>
            </div>
          </div>
          <div className="bg-white rounded-circle d-flex align-items-center justify-content-center shadow-sm p-1" style={{ width: '44px', height: '44px' }}>
            <img src="/images/PulseOfTheMasses.png" alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        </Container>
      </header>

      <Container style={{ maxWidth: '1100px' }}>
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

        <Card className="border-0 shadow-sm" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <Card.Header className="bg-white border-0 pt-3 px-4">
            <Nav variant="pills" activeKey={activeTab} onSelect={(tab) => { setActiveTab(tab); setCurrentPage(1); setError(''); setSuccess(''); }}>
              <Nav.Item><Nav.Link eventKey="villages" className="fw-semibold rounded-pill px-4">Villages</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="booths" className="fw-semibold rounded-pill px-4">Booths</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="castes" className="fw-semibold rounded-pill px-4">Castes</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="voters" className="fw-semibold rounded-pill px-4">Voter Master</Nav.Link></Nav.Item>
            </Nav>
          </Card.Header>

          <Card.Body className="p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <h5 className="fw-bold text-dark mb-0 text-capitalize">
                {activeTab} Management <Badge bg="danger" className="ms-1 rounded-pill">{activeTab === 'voters' ? voterData.totalCount : activeList.length}</Badge>
              </h5>
              <Button variant="danger" size="sm" className="rounded-pill px-3 fw-semibold shadow-sm" style={{ backgroundColor: '#e65100', border: 'none' }} onClick={() => handleOpenModal()}>
                <i className="bi bi-plus-lg me-1"></i> Add New {activeTab.slice(0, -1)}
              </Button>
            </div>

            {loading ? (
              <div className="text-center py-5"><Spinner animation="border" variant="danger" /></div>
            ) : (
              <>
                <Table responsive hover className="align-middle border rounded-3 overflow-hidden mb-0">
                  <thead className="table-light text-secondary">
                    <tr>
                      <th>ID / Sr</th>
                      {activeTab === 'villages' && <th>Village Name</th>}
                      {activeTab === 'booths' && <th>Booth Number</th>}
                      {activeTab === 'castes' && <th>Caste Name</th>}
                      {activeTab === 'voters' && (
                        <>
                          <th>EPIC No</th>
                          <th>Full Name</th>
                          <th>Father / Husband</th>
                          <th>Age</th>
                          <th>Gender</th>
                          <th>Status</th>
                        </>
                      )}
                      <th className="text-center pe-3" style={{ width: '120px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedItems.map((item) => (
                      <tr key={item.id}>
                        <td><Badge bg="secondary">{item.srNo || item.id}</Badge></td>
                        {activeTab === 'villages' && <td className="fw-bold text-dark">{item.name}</td>}
                        {activeTab === 'booths' && <td className="fw-bold text-dark">Booth #{item.boothNumber}</td>}
                        {activeTab === 'castes' && <td className="fw-bold text-dark">{item.name}</td>}
                        {activeTab === 'voters' && (
                          <>
                            <td><Badge bg="dark">{item.epicNo}</Badge></td>
                            <td className="fw-bold text-dark">{item.fullName}</td>
                            <td>{item.fatherOrHusbandName || '-'}</td>
                            <td>{item.age}</td>
                            <td>{item.gender}</td>
                            <td><Badge bg={item.status === 'Active' ? 'success' : 'danger'}>{item.status}</Badge></td>
                          </>
                        )}
                        <td className="text-center pe-3">
                          <div className="d-flex align-items-center justify-content-center gap-2">
                            <Button variant="light" size="sm" className="rounded-circle p-1 shadow-sm border" style={{ width: '36px', height: '36px' }} onClick={() => handleOpenModal(item)}>
                              <img src="/images/edit.png" alt="Edit" style={{ width: '20px', height: '20px' }} />
                            </Button>
                            <Button variant="light" size="sm" className="rounded-circle p-1 shadow-sm border" style={{ width: '36px', height: '36px' }} onClick={() => handleDelete(item.id)}>
                              <img src="/images/delete.png" alt="Delete" style={{ width: '20px', height: '20px' }} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <div className="d-flex justify-content-between align-items-center p-3 border-top bg-white flex-wrap gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="small text-muted fw-semibold">Rows per page:</span>
                    <Form.Select size="sm" value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} style={{ width: '100px' }}>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </Form.Select>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <Button variant="outline-danger" size="sm" className="rounded-pill px-3" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => p - 1)}>Previous</Button>
                    <span className="small text-muted fw-semibold">Page {currentPage} of {totalPages}</span>
                    <Button variant="outline-danger" size="sm" className="rounded-pill px-3" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)}>Next</Button>
                  </div>
                </div>
              </>
            )}
          </Card.Body>
        </Card>

        <Modal show={showModal} onHide={() => setShowModal(false)} centered size={activeTab === 'voters' ? 'lg' : 'md'}>
          <Modal.Header closeButton>
            <Modal.Title className="fs-6 fw-bold">{editingItem ? 'Edit' : 'Create'} {activeTab.slice(0, -1)} Record</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSave}>
            <Modal.Body>
              {(activeTab === 'villages' || activeTab === 'castes') && (
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Name</Form.Label>
                  <Form.Control type="text" name="name" required value={formData.name} onChange={handleInputChange} />
                </Form.Group>
              )}

              {activeTab === 'voters' && (
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">EPIC Number</Form.Label>
                    <Form.Control type="text" name="epicNo" required value={formData.epicNo} onChange={handleInputChange} />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Full Name</Form.Label>
                    <Form.Control type="text" name="fullName" required value={formData.fullName} onChange={handleInputChange} />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Father / Husband Name</Form.Label>
                    <Form.Control type="text" name="fatherOrHusbandName" value={formData.fatherOrHusbandName} onChange={handleInputChange} />
                  </Col>
                  <Col md={3}>
                    <Form.Label className="small fw-semibold">Age</Form.Label>
                    <Form.Control type="number" name="age" required value={formData.age} onChange={handleInputChange} />
                  </Col>
                  <Col md={3}>
                    <Form.Label className="small fw-semibold">Gender</Form.Label>
                    <Form.Select name="gender" value={formData.gender} onChange={handleInputChange}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </Form.Select>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Select Village</Form.Label>
                    <Form.Select name="villageId" value={formData.villageId} onChange={handleInputChange} required>
                      {villages.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                    </Form.Select>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Select Booth</Form.Label>
                    <Form.Select name="boothId" value={formData.boothId} onChange={handleInputChange} required>
                      {modalBooths.map((b) => <option key={b.id} value={b.id}>Booth #{b.boothNumber}</option>)}
                    </Form.Select>
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">House No</Form.Label>
                    <Form.Control type="text" name="houseNo" value={formData.houseNo} onChange={handleInputChange} />
                  </Col>
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Status</Form.Label>
                    <Form.Select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="Active">Active</option>
                      <option value="Additions">Additions</option>
                      <option value="Deleted">Deleted</option>
                    </Form.Select>
                  </Col>
                </Row>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button type="submit" disabled={saving} style={{ backgroundColor: '#e65100', border: 'none' }}>
                {saving ? <Spinner animation="border" size="sm" /> : editingItem ? 'Update Changes' : 'Create Record'}
              </Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </div>
  );
};

export default AdminManagement;