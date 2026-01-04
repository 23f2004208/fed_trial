import React, { useState, useEffect } from 'react';
import { dashboardAPI, casesAPI } from '../api';
import Sidebar from '../components/Sidebar';
import './AdminDashboard.css';

const DCADashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const menuItems = [
    { path: '/dca/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/dca/cases', label: 'My Cases', icon: '📋' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const response = await dashboardAPI.getDCA();
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const updateData = {
      status: formData.get('status'),
      remarks: formData.get('remarks'),
      recoveryAmount: parseFloat(formData.get('recoveryAmount')) || 0,
      actionTaken: formData.get('actionTaken'),
    };

    try {
      await casesAPI.updateStatus(selectedCase._id, updateData);
      setShowUpdateModal(false);
      setSelectedCase(null);
      loadData();
    } catch (error) {
      console.error('Error updating case:', error);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const filteredCases = (dashboardData?.assignedCases || []).filter((c) => {
    return !statusFilter || c.status === statusFilter;
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const { summary, dca } = dashboardData || {};

  return (
    <div className="app">
      <Sidebar menuItems={menuItems} />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">DCA Dashboard</h1>
          <p className="dashboard-subtitle">
            {dca?.name} - Manage your assigned cases
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card yellow">
            <div className="stat-header">
              <span className="stat-label">Open Cases</span>
              <span className="stat-icon">📋</span>
            </div>
            <div className="stat-value">{summary?.openCases || 0}</div>
            <div className="stat-change">Active cases</div>
          </div>

          <div className="stat-card blue">
            <div className="stat-header">
              <span className="stat-label">Total Assigned</span>
              <span className="stat-icon">📊</span>
            </div>
            <div className="stat-value">{summary?.totalAssignedCases || 0}</div>
            <div className="stat-change">All time</div>
          </div>

          <div className="stat-card green">
            <div className="stat-header">
              <span className="stat-label">Recovered</span>
              <span className="stat-icon">💰</span>
            </div>
            <div className="stat-value">
              {formatCurrency(summary?.totalRecoveredAmount || 0)}
            </div>
            <div className="stat-change">
              {summary?.recoveredCases || 0} cases recovered
            </div>
          </div>

          <div className="stat-card purple">
            <div className="stat-header">
              <span className="stat-label">Success Rate</span>
              <span className="stat-icon">📈</span>
            </div>
            <div className="stat-value">{summary?.successRate || 0}%</div>
            <div className="stat-change">Performance metric</div>
          </div>

          <div className="stat-card red">
            <div className="stat-header">
              <span className="stat-label">SLA Breached</span>
              <span className="stat-icon">⚠️</span>
            </div>
            <div className="stat-value">{summary?.slaBreached || 0}</div>
            <div className="stat-change">Needs attention</div>
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Assigned Cases</h2>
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
                  <th>Priority Score</th>
                  <th>Status</th>
                  <th>SLA</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((caseItem) => (
                  <tr key={caseItem._id}>
                    <td>{caseItem.caseNumber}</td>
                    <td>
                      <strong>{caseItem.customerName}</strong>
                      <br />
                      <small style={{ color: '#929487' }}>
                        {caseItem.customerEmail}
                      </small>
                    </td>
                    <td>{formatCurrency(caseItem.amountDue)}</td>
                    <td>{caseItem.agingDays} days</td>
                    <td>{caseItem.priorityScore.toFixed(0)}</td>
                    <td>
                      <span
                        className={`status-badge ${caseItem.status.toLowerCase().replace('-', '-')}`}
                      >
                        {caseItem.status}
                      </span>
                    </td>
                    <td>
                      {caseItem.slaBreached ? (
                        <span className="sla-breach">Breached ⚠️</span>
                      ) : (
                        <span style={{ color: '#C3DAC3' }}>On Track ✓</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn-icon"
                        onClick={() => {
                          setSelectedCase(caseItem);
                          setShowUpdateModal(true);
                        }}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredCases.length === 0 && (
              <div className="empty-state">
                <p>No cases found</p>
              </div>
            )}
          </div>
        </div>

        {/* Update Case Modal */}
        {showUpdateModal && selectedCase && (
          <div
            className="modal-overlay"
            onClick={() => setShowUpdateModal(false)}
          >
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Update Case Status</h2>
                <button
                  className="close-btn"
                  onClick={() => setShowUpdateModal(false)}
                >
                  ×
                </button>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <p>
                  <strong>Case:</strong> {selectedCase.caseNumber}
                </p>
                <p>
                  <strong>Customer:</strong> {selectedCase.customerName}
                </p>
                <p>
                  <strong>Amount Due:</strong>{' '}
                  {formatCurrency(selectedCase.amountDue)}
                </p>
                <p>
                  <strong>Current Status:</strong>{' '}
                  <span
                    className={`status-badge ${selectedCase.status.toLowerCase()}`}
                  >
                    {selectedCase.status}
                  </span>
                </p>
              </div>

              <form onSubmit={handleUpdateStatus}>
                <div className="form-group">
                  <label>New Status</label>
                  <select name="status" required defaultValue={selectedCase.status}>
                    <option value="Open">Open</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Recovered">Recovered</option>
                    <option value="Closed">Closed</option>
                    <option value="Written-Off">Written-Off</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Recovery Amount (if recovered)</label>
                  <input
                    type="number"
                    name="recoveryAmount"
                    step="0.01"
                    placeholder="Enter recovery amount"
                  />
                </div>

                <div className="form-group">
                  <label>Action Taken</label>
                  <textarea
                    name="actionTaken"
                    placeholder="Describe the actions taken..."
                  ></textarea>
                </div>

                <div className="form-group">
                  <label>Remarks</label>
                  <textarea
                    name="remarks"
                    placeholder="Add any additional notes..."
                  ></textarea>
                </div>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setShowUpdateModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    Update Case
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

export default DCADashboard;
