import React, { useState, useEffect } from 'react';
import { dashboardAPI, casesAPI, dcasAPI } from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [cases, setCases] = useState([]);
  const [dcas, setDCAs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const menuItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/admin/cases', label: 'All Cases', icon: '📋' },
    { path: '/admin/dcas', label: 'DCAs', icon: '🏢' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashRes, casesRes, dcasRes] = await Promise.all([
        dashboardAPI.getAdmin(),
        casesAPI.getAll(),
        dcasAPI.getAll(),
      ]);
      setDashboardData(dashRes.data);
      setCases(casesRes.data);
      setDCAs(dcasRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCase = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const caseData = {
      customerName: formData.get('customerName'),
      customerEmail: formData.get('customerEmail'),
      customerPhone: formData.get('customerPhone'),
      amountDue: parseFloat(formData.get('amountDue')),
      agingDays: parseInt(formData.get('agingDays')),
      riskScore: parseInt(formData.get('riskScore')),
      slaDays: parseInt(formData.get('slaDays')) || 30,
      remarks: formData.get('remarks'),
    };

    try {
      await casesAPI.create(caseData);
      setShowCreateModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating case:', error);
    }
  };

  const handleAssignCase = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const dcaId = formData.get('dcaId');

    try {
      await casesAPI.assign(selectedCase._id, dcaId);
      setShowAssignModal(false);
      setSelectedCase(null);
      loadData();
    } catch (error) {
      console.error('Error assigning case:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getPriorityLabel = (score) => {
    if (score >= 60) return <span className="priority-high">High</span>;
    if (score >= 30) return <span className="priority-medium">Medium</span>;
    return <span className="priority-low">Low</span>;
  };

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const { summary } = dashboardData || {};

  return (
    <div className="app">
      <Sidebar menuItems={menuItems} />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Admin Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back! Here's what's happening with your DCA operations.
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card yellow">
            <div className="stat-header">
              <span className="stat-label">Total Cases</span>
              <span className="stat-icon">📋</span>
            </div>
            <div className="stat-value">{summary?.totalCases || 0}</div>
            <div className="stat-change">All cases in system</div>
          </div>

          <div className="stat-card red">
            <div className="stat-header">
              <span className="stat-label">Overdue Amount</span>
              <span className="stat-icon">💰</span>
            </div>
            <div className="stat-value">
              {formatCurrency(summary?.totalOverdueAmount || 0)}
            </div>
            <div className="stat-change">Pending recovery</div>
          </div>

          <div className="stat-card green">
            <div className="stat-header">
              <span className="stat-label">Recovered</span>
              <span className="stat-icon">✅</span>
            </div>
            <div className="stat-value">
              {formatCurrency(summary?.totalRecoveredAmount || 0)}
            </div>
            <div className="stat-change">
              Recovery Rate: {summary?.recoveryRate || 0}%
            </div>
          </div>

          <div className="stat-card blue">
            <div className="stat-header">
              <span className="stat-label">SLA Compliance</span>
              <span className="stat-icon">⏱️</span>
            </div>
            <div className="stat-value">{summary?.slaCompliance || 0}%</div>
            <div className="stat-change">On-time resolution</div>
          </div>

          <div className="stat-card purple">
            <div className="stat-header">
              <span className="stat-label">High Priority</span>
              <span className="stat-icon">🔥</span>
            </div>
            <div className="stat-value">{summary?.highPriorityCases || 0}</div>
            <div className="stat-change">Require attention</div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">All Cases</h2>
            <button
              className="btn-secondary"
              onClick={() => setShowCreateModal(true)}
            >
              + Create New Case
            </button>
          </div>

          <div className="search-filter">
            <input
              type="text"
              className="search-input"
              placeholder="Search by case number or customer name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In-Progress">In-Progress</option>
              <option value="Closed">Closed</option>
              <option value="Recovered">Recovered</option>
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Case Number</th>
                  <th>Customer</th>
                  <th>Amount Due</th>
                  <th>Aging Days</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned DCA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((caseItem) => (
                  <tr key={caseItem._id}>
                    <td>{caseItem.caseNumber}</td>
                    <td>{caseItem.customerName}</td>
                    <td>{formatCurrency(caseItem.amountDue)}</td>
                    <td>
                      {caseItem.agingDays}{' '}
                      {caseItem.slaBreached && (
                        <span className="sla-breach">⚠️</span>
                      )}
                    </td>
                    <td>{getPriorityLabel(caseItem.priorityScore)}</td>
                    <td>
                      <span className={`status-badge ${caseItem.status.toLowerCase().replace('-', '-')}`}>
                        {caseItem.status}
                      </span>
                    </td>
                    <td>{caseItem.assignedDCA?.name || 'Unassigned'}</td>
                    <td>
                      <div className="action-buttons">
                        {!caseItem.assignedDCA && (
                          <button
                            className="btn-icon"
                            onClick={() => {
                              setSelectedCase(caseItem);
                              setShowAssignModal(true);
                            }}
                          >
                            Assign
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Case Modal */}
        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Create New Case</h2>
                <button
                  className="close-btn"
                  onClick={() => setShowCreateModal(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleCreateCase}>
                <div className="form-group">
                  <label>Customer Name</label>
                  <input type="text" name="customerName" required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Customer Email</label>
                    <input type="email" name="customerEmail" />
                  </div>
                  <div className="form-group">
                    <label>Customer Phone</label>
                    <input type="tel" name="customerPhone" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Amount Due</label>
                    <input
                      type="number"
                      name="amountDue"
                      step="0.01"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Aging Days</label>
                    <input type="number" name="agingDays" required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Risk Score (0-100)</label>
                    <input
                      type="number"
                      name="riskScore"
                      min="0"
                      max="100"
                      defaultValue="50"
                    />
                  </div>
                  <div className="form-group">
                    <label>SLA Days</label>
                    <input
                      type="number"
                      name="slaDays"
                      defaultValue="30"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Remarks</label>
                  <textarea name="remarks"></textarea>
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Create Case
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Assign Case Modal */}
        {showAssignModal && selectedCase && (
          <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Assign Case to DCA</h2>
                <button
                  className="close-btn"
                  onClick={() => setShowAssignModal(false)}
                >
                  ×
                </button>
              </div>
              <form onSubmit={handleAssignCase}>
                <p>
                  <strong>Case:</strong> {selectedCase.caseNumber} -{' '}
                  {selectedCase.customerName}
                </p>
                <p>
                  <strong>Amount:</strong> {formatCurrency(selectedCase.amountDue)}
                </p>
                <div className="form-group">
                  <label>Select DCA</label>
                  <select name="dcaId" required>
                    <option value="">Choose a DCA...</option>
                    {dcas.map((dca) => (
                      <option key={dca._id} value={dca._id}>
                        {dca.name} - Success Rate: {dca.successRate}%
                      </option>
                    ))}
                  </select>
                </div>
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setShowAssignModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Assign Case
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
