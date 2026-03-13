import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import BlackspotMap from '../components/BlackspotMap';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  
  const [blackspots, setBlackspots] = useState([]);
  const [accidents, setAccidents] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [selectedBlackspot, setSelectedBlackspot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('map');

  useEffect(() => {
    fetchData();
  }, []);

  // Real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('new-accident', (accident) => {
        toast.info('New accident reported!');
        setAccidents(prev => [accident, ...prev]);
        fetchData(); // Refresh to update statistics
      });

      socket.on('new-blackspot', (blackspot) => {
        toast.success('New blackspot identified!');
        fetchData(); // Refresh to update map and statistics
      });

      socket.on('blackspot-updated', () => {
        toast.info('Blackspot data updated!');
        fetchData();
      });

      return () => {
        socket.off('new-accident');
        socket.off('new-blackspot');
        socket.off('blackspot-updated');
      };
    }
  }, [socket]);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('Admin fetching data...');
      const [blackspotsRes, accidentsRes, statsRes] = await Promise.all([
        axios.get('/blackspots?limit=1000'),
        axios.get('/accidents?limit=1000'),
        axios.get('/blackspots/statistics/summary')
      ]);

      console.log('Blackspots count:', blackspotsRes.data.blackspots?.length || 0);
      setBlackspots(blackspotsRes.data.blackspots || []);
      setAccidents(accidentsRes.data.accidents || []);
      setStatistics(statsRes.data.summary);
    } catch (error) {
      console.error('Admin fetch error:', error);
      toast.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type) => {
    try {
      const response = await axios.get(
        `/export/${type}`,
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}_export_${new Date().toISOString().split('T')[0]}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success(`${type} data exported successfully!`);
    } catch (error) {
      toast.error(`Error exporting ${type} data`);
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>🚦 Admin Portal</h2>
          <p>{user.name}</p>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            📊 Overview
          </button>
          <button 
            className={activeTab === 'map' ? 'active' : ''}
            onClick={() => setActiveTab('map')}
          >
            🗺️ Map View
          </button>
          <button 
            className={activeTab === 'blackspots' ? 'active' : ''}
            onClick={() => setActiveTab('blackspots')}
          >
            ⚫ Blackspots
          </button>
          <button 
            className={activeTab === 'accidents' ? 'active' : ''}
            onClick={() => setActiveTab('accidents')}
          >
            🚗 Accidents
          </button>
          <button 
            className={activeTab === 'export' ? 'active' : ''}
            onClick={() => setActiveTab('export')}
          >
            📥 Export Data
          </button>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {activeTab === 'overview' && (
          <div className="overview-section">
            <h1>Dashboard Overview</h1>
            
            {statistics && (
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">⚫</div>
                  <div className="stat-info">
                    <h3>{statistics.totalBlackspots}</h3>
                    <p>Total Blackspots</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🚗</div>
                  <div className="stat-info">
                    <h3>{statistics.totalAccidentsInBlackspots}</h3>
                    <p>Total Accidents</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">💀</div>
                  <div className="stat-info">
                    <h3>{statistics.totalFatalities}</h3>
                    <p>Total Fatalities</p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon">🔴</div>
                  <div className="stat-info">
                    <h3>{statistics.criticalBlackspots.length}</h3>
                    <p>Critical Blackspots</p>
                  </div>
                </div>
              </div>
            )}

            <div className="card">
              <h2>Critical Blackspots</h2>
              {statistics?.criticalBlackspots.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Location</th>
                      <th>Highway</th>
                      <th>Accidents</th>
                      <th>Fatalities</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statistics.criticalBlackspots.map(blackspot => (
                      <tr key={blackspot._id}>
                        <td>{blackspot.address || 'Unknown'}</td>
                        <td>{blackspot.highway?.name || 'N/A'}</td>
                        <td>{blackspot.accidentCount}</td>
                        <td>{blackspot.fatalities}</td>
                        <td>
                          <button 
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setSelectedBlackspot(blackspot);
                              setActiveTab('map');
                            }}
                          >
                            View on Map
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No critical blackspots at this time.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="map-section">
            <h1>Interactive Map</h1>
            <div className="card">
              <BlackspotMap
                blackspots={blackspots}
                accidents={selectedBlackspot ? accidents.filter(a => a.blackspot === selectedBlackspot._id) : []}
                selectedBlackspot={selectedBlackspot}
                onBlackspotClick={setSelectedBlackspot}
                showAccidents={!!selectedBlackspot}
                height="700px"
              />
              {selectedBlackspot && (
                <button 
                  className="btn btn-secondary"
                  style={{ marginTop: '10px' }}
                  onClick={() => setSelectedBlackspot(null)}
                >
                  Clear Selection
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'blackspots' && (
          <div className="blackspots-section">
            <h1>All Blackspots</h1>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Location</th>
                    <th>Highway</th>
                    <th>Severity</th>
                    <th>Accidents</th>
                    <th>Fatalities</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {blackspots.map(blackspot => (
                    <tr key={blackspot._id}>
                      <td>{blackspot.address || 'Unknown'}</td>
                      <td>{blackspot.highway?.name || 'N/A'}</td>
                      <td>
                        <span className={`badge badge-${blackspot.severity.toLowerCase()}`}>
                          {blackspot.severity}
                        </span>
                      </td>
                      <td>{blackspot.accidentCount}</td>
                      <td>{blackspot.fatalities}</td>
                      <td>
                        <span className={`badge ${blackspot.isActive ? 'badge-success' : 'badge-secondary'}`}>
                          {blackspot.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'accidents' && (
          <div className="accidents-section">
            <h1>Recent Accidents</h1>
            <div className="card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date/Time</th>
                    <th>Location</th>
                    <th>Severity</th>
                    <th>Vehicles</th>
                    <th>Fatalities</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {accidents.slice(0, 50).map(accident => (
                    <tr key={accident._id}>
                      <td>{new Date(accident.dateTime).toLocaleString()}</td>
                      <td>{accident.address || 'Unknown'}</td>
                      <td>
                        <span className={`badge badge-${accident.severity.toLowerCase()}`}>
                          {accident.severity}
                        </span>
                      </td>
                      <td>{accident.totalVehicles}</td>
                      <td>{accident.victims.fatalities}</td>
                      <td>
                        <span className={`badge badge-${accident.status.toLowerCase()}`}>
                          {accident.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'export' && (
          <div className="export-section">
            <h1>Export Data</h1>
            <div className="export-grid">
              <div className="card">
                <h3>Export Accidents</h3>
                <p>Download complete accident data in Excel format</p>
                <button 
                  className="btn btn-success"
                  onClick={() => handleExport('accidents')}
                >
                  📥 Export Accidents
                </button>
              </div>

              <div className="card">
                <h3>Export Blackspots</h3>
                <p>Download blackspot data with statistics in Excel format</p>
                <button 
                  className="btn btn-success"
                  onClick={() => handleExport('blackspots')}
                >
                  📥 Export Blackspots
                </button>
              </div>

              <div className="card">
                <h3>Comprehensive Report</h3>
                <p>Download complete report with all data and summary</p>
                <button 
                  className="btn btn-success"
                  onClick={() => handleExport('comprehensive')}
                >
                  📥 Export Complete Report
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
