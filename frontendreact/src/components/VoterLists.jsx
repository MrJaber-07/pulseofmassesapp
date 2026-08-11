import React, { useState, useEffect } from 'react';
import { Container, Card, ListGroup, Button, Form, Modal, Table, Badge, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { getVillages, getCastes, masterSearchVoters } from '../services/voterService';

const VoterLists = () => {
  const navigate = useNavigate();

  const [villages, setVillages] = useState([]);
  const [castes, setCastes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [activeFilter, setActiveFilter] = useState({ label: '' });
  const [voterData, setVoterData] = useState({ items: [], totalCount: 0 });
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    Promise.all([getVillages(), getCastes()])
      .then(([vRes, cRes]) => {
        setVillages(vRes.data);
        setCastes(cRes.data);
      })
      .catch((err) => console.error('Failed to load lookup data:', err));
  }, []);

  const listCategories = [
    {
      id: 'alphabetical',
      title: 'Alphabetical List (A-Z)',
      icon: 'bi-sort-alpha-down',
      action: () => openListWithParams({ sortBy: 'FullName', isDescending: false }, 'Alphabetical List (A-Z)')
    },
    {
      id: 'village',
      title: 'By Village',
      icon: 'bi-house-door',
      type: 'dropdown',
      options: villages.map((v) => ({ id: v.id, label: v.name })),
      onSelect: (item) => openListWithParams({ villageId: item.id }, `Village: ${item.label}`)
    },
    {
      id: 'booth',
      title: 'By Booth / Part No.',
      icon: 'bi-grid-3x3-gap',
      type: 'input',
      placeholder: 'Enter Booth Number (e.g. 10)',
      onSubmit: (val) => openListWithParams({ boothId: val }, `Booth No: ${val}`)
    },
    {
      id: 'gender',
      title: 'By Gender',
      icon: 'bi-gender-ambiguous',
      type: 'dropdown',
      options: [
        { id: 'Male', label: 'Male Voters' },
        { id: 'Female', label: 'Female Voters' }
      ],
      onSelect: (item) => openListWithParams({ gender: item.id }, `Gender: ${item.label}`)
    },
    {
      id: 'age',
      title: 'By Age Group',
      icon: 'bi-person-badge',
      type: 'dropdown',
      options: [
        { min: 18, max: 30, label: 'Youth (18 - 30 Years)' },
        { min: 31, max: 50, label: 'Middle Age (31 - 50 Years)' },
        { min: 51, max: 120, label: 'Senior Citizens (51+ Years)' }
      ],
      onSelect: (item) => openListWithParams({ minAge: item.min, maxAge: item.max }, `Age: ${item.label}`)
    },
    {
      id: 'caste',
      title: 'By Caste',
      icon: 'bi-people',
      type: 'dropdown',
      options: castes.map((c) => ({ id: c.id, label: c.name })),
      onSelect: (item) => openListWithParams({ casteId: item.id }, `Caste: ${item.label}`)
    },
    {
      id: 'status',
      title: 'By Status (Active / Deleted / Additions)',
      icon: 'bi-check-circle',
      type: 'dropdown',
      options: [
        { id: 'Active', label: 'Active Voters' },
        { id: 'Additions', label: 'New Additions' },
        { id: 'Deleted', label: 'Deleted / Dead' }
      ],
      onSelect: (item) => openListWithParams({ status: item.id }, `Status: ${item.label}`)
    },
    {
      id: 'house',
      title: 'By House Number Order',
      icon: 'bi-building',
      action: () => openListWithParams({ sortBy: 'HouseNo', isDescending: false }, 'Ordered by House Number')
    }
  ];

  const openListWithParams = async (params, label) => {
    setActiveFilter({ label });
    setSelectedCategory(null);
    setLoading(true);
    setShowModal(true);

    try {
      const res = await masterSearchVoters({
        pageNumber: 1,
        pageSize: 100,
        ...params
      });
      setVoterData(res.data);
    } catch (err) {
      console.error('Failed to load list records:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8f9fa', minHeight: '100vh', paddingBottom: '30px' }}>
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
        <h4 className="fw-bold mb-0 ms-3">Voter Lists</h4>
      </div>

      <Container style={{ maxWidth: '600px' }}>
        <Card className="border-0 shadow-sm" style={{ borderRadius: '20px', overflow: 'hidden' }}>
          <ListGroup variant="flush">
            {listCategories.map((cat) => (
              <React.Fragment key={cat.id}>
                <ListGroup.Item
                  action
                  className="d-flex align-items-center justify-content-between p-3 border-bottom"
                  onClick={() => {
                    if (cat.action) {
                      cat.action();
                    } else {
                      setSelectedCategory(selectedCategory === cat.id ? null : cat.id);
                    }
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <i className={`bi ${cat.icon} fs-4 text-danger`}></i>
                    <span className="fw-semibold text-dark">{cat.title}</span>
                  </div>
                  <i className={`bi bi-chevron-${selectedCategory === cat.id ? 'up' : 'right'} text-muted`}></i>
                </ListGroup.Item>

                {selectedCategory === cat.id && cat.options && (
                  <div className="bg-light p-3 border-bottom">
                    <div className="d-flex flex-wrap gap-2">
                      {cat.options.map((opt, idx) => (
                        <Button
                          key={idx}
                          variant="outline-danger"
                          size="sm"
                          className="rounded-pill"
                          onClick={() => cat.onSelect(opt)}
                        >
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCategory === cat.id && cat.type === 'input' && (
                  <div className="bg-light p-3 border-bottom">
                    <Form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = e.target.elements.boothVal.value;
                        if (val) cat.onSubmit(val);
                      }}
                      className="d-flex gap-2"
                    >
                      <Form.Control
                        type="number"
                        name="boothVal"
                        placeholder={cat.placeholder}
                        size="sm"
                        required
                      />
                      <Button type="submit" variant="danger" size="sm">
                        View
                      </Button>
                    </Form>
                  </div>
                )}
              </React.Fragment>
            ))}
          </ListGroup>
        </Card>
      </Container>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered scrollable>
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="fs-6 fw-bold">
            {activeFilter.label} <Badge bg="primary" className="ms-2">{voterData.totalCount} Records</Badge>
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="danger" />
            </div>
          ) : (
            <Table responsive hover className="align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Sr</th>
                  <th>EPIC No</th>
                  <th>Name</th>
                  <th>Father / Husband</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {voterData.items.map((v) => (
                  <tr key={v.id}>
                    <td>{v.srNo}</td>
                    <td><Badge bg="secondary">{v.epicNo}</Badge></td>
                    <td><strong>{v.fullName}</strong></td>
                    <td>{v.fatherOrHusbandName || '-'}</td>
                    <td>{v.age}</td>
                    <td>{v.gender}</td>
                    <td>
                      <Badge bg={v.status === 'Active' ? 'success' : 'warning'}>
                        {v.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {voterData.items.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-4 text-muted">No records found for this list filter.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default VoterLists;