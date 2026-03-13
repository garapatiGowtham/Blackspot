import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import BlackspotMap from '../components/BlackspotMap';
import './Dashboard.css';

const PublicDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  const [activeTab, setActiveTab] = useState('map');
  const [blackspots, setBlackspots] = useState([]);
  const [selectedBlackspot, setSelectedBlackspot] = useState(null);
  const [blackspotAccidents, setBlackspotAccidents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  // Real-time updates
  useEffect(() => {
    if (socket) {
      socket.on('new-blackspot', (blackspot) => {
        toast.success('New blackspot identified!');
        fetchData();
      });

      socket.on('blackspot-updated', () => {
        toast.info('Blackspot data updated!');
        fetchData();
      });

      return () => {
        socket.off('new-blackspot');
        socket.off('blackspot-updated');
      };
    }
  }, [socket]);

  useEffect(() => {
    if (selectedBlackspot) {
      fetchBlackspotDetails(selectedBlackspot._id);
    }
  }, [selectedBlackspot]);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('Fetching blackspots from:', '/blackspots');
      const response = await axios.get('/blackspots?limit=1000');
      console.log('Blackspots response:', response.data);
      console.log('Number of blackspots:', response.data.blackspots?.length || 0);
      setBlackspots(response.data.blackspots || []);
    } catch (error) {
      console.error('Error fetching blackspots:', error);
      console.error('Error response:', error.response);
      toast.error('Error fetching blackspot data');
    } finally {
      setLoading(false);
    }
  };

  const fetchBlackspotDetails = async (id) => {
    try {
      const response = await axios.get(`/blackspots/${id}`);
      setBlackspotAccidents(response.data.blackspot.accidents);
    } catch (error) {
      toast.error('Error fetching blackspot details');
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>🌐 Public Portal</h2>
          <p>{user.name}</p>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={activeTab === 'map' ? 'active' : ''}
            onClick={() => setActiveTab('map')}
          >
            🗺️ Blackspot Map
          </button>
          <button 
            className={activeTab === 'list' ? 'active' : ''}
            onClick={() => setActiveTab('list')}
          >
            📋 Blackspot List
          </button>
          <button 
            className={activeTab === 'stats' ? 'active' : ''}
            onClick={() => setActiveTab('stats')}
          >
            📊 Statistics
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
        {activeTab === 'map' && (
          <div className="map-section">
            <h1>Highway Blackspot Map</h1>
            <p className="subtitle">Click on a blackspot to view accident details</p>
            
            <div className="card">
              <BlackspotMap
                blackspots={blackspots}
                accidents={blackspotAccidents}
                selectedBlackspot={selectedBlackspot}
                onBlackspotClick={setSelectedBlackspot}
                showAccidents={!!selectedBlackspot}
                height="700px"
              />
              {selectedBlackspot && (
                <div style={{ marginTop: '20px' }}>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => {
                      setSelectedBlackspot(null);
                      setBlackspotAccidents([]);
                    }}
                  >
                    Clear Selection
                  </button>
                </div>
              )}
            </div>

            {selectedBlackspot && (
              <div className="card" style={{ marginTop: '20px' }}>
                <h3>Selected Blackspot Details</h3>
                <div className="blackspot-details">
                  <p><strong>Location:</strong> {selectedBlackspot.address || 'Unknown'}</p>
                  <p><strong>Highway:</strong> {selectedBlackspot.highway?.name || 'N/A'}</p>
                  <p><strong>Total Accidents:</strong> {selectedBlackspot.accidentCount}</p>
                  <p><strong>Severity:</strong> 
                    <span className={`badge badge-${selectedBlackspot.severity.toLowerCase()}`}>
                      {selectedBlackspot.severity}
                    </span>
                  </p>
                  <p><strong>Fatalities:</strong> {selectedBlackspot.fatalities}</p>
                  <p><strong>Injuries:</strong> {selectedBlackspot.injuries}</p>
                  {selectedBlackspot.statistics && (
                    <>
                      <p><strong>Most Common Vehicle:</strong> {selectedBlackspot.statistics.mostCommonVehicleType}</p>
                      <p><strong>Most Common Weather:</strong> {selectedBlackspot.statistics.mostCommonWeather}</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'list' && (
          <div className="list-section">
            <h1>All Blackspots</h1>
            <p className="subtitle">Complete list of identified highway blackspots</p>
            
            <div className="blackspot-grid">
              {blackspots.map(blackspot => (
                <div key={blackspot._id} className="blackspot-card">
                  <div className={`severity-indicator ${blackspot.severity.toLowerCase()}`}>
                    {blackspot.severity}
                  </div>
                  <h3>{blackspot.address || 'Unknown Location'}</h3>
                  <p className="highway-info">
                    {blackspot.highway?.name || 'Unknown Highway'}
                    {blackspot.highway?.number && ` (${blackspot.highway.number})`}
                  </p>
                  
                  <div className="blackspot-stats">
                    <div className="stat">
                      <span className="stat-value">{blackspot.accidentCount}</span>
                      <span className="stat-label">Accidents</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{blackspot.fatalities}</span>
                      <span className="stat-label">Fatalities</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">{blackspot.injuries}</span>
                      <span className="stat-label">Injuries</span>
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setSelectedBlackspot(blackspot);
                      setActiveTab('map');
                    }}
                  >
                    View on Map
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="stats-section">
            <h1>Overall Statistics</h1>
            <p className="subtitle">Highway safety statistics and trends</p>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">⚫</div>
                <div className="stat-info">
                  <h3>{blackspots.length}</h3>
                  <p>Total Blackspots</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🚗</div>
                <div className="stat-info">
                  <h3>{blackspots.reduce((sum, b) => sum + b.accidentCount, 0)}</h3>
                  <p>Total Accidents</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">💀</div>
                <div className="stat-info">
                  <h3>{blackspots.reduce((sum, b) => sum + b.fatalities, 0)}</h3>
                  <p>Total Fatalities</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">🔴</div>
                <div className="stat-info">
                  <h3>{blackspots.filter(b => b.severity === 'Critical').length}</h3>
                  <p>Critical Zones</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h2>Severity Distribution</h2>
              <div className="severity-chart">
                {['Critical', 'High', 'Medium', 'Low'].map(severity => {
                  const count = blackspots.filter(b => b.severity === severity).length;
                  const percentage = (count / blackspots.length * 100).toFixed(1);
                  
                  return (
                    <div key={severity} className="severity-bar">
                      <div className="severity-label">
                        <span>{severity}</span>
                        <span>{count} ({percentage}%)</span>
                      </div>
                      <div className="bar-container">
                        <div 
                          className={`bar ${severity.toLowerCase()}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="card">
              <h2>Safety Tips</h2>
              <div className="safety-tips">
                <div className="tip">
                  <span className="tip-icon">⚠️</span>
                  <p>Be extra cautious when driving through marked blackspot areas</p>
                </div>
                <div className="tip">
                  <span className="tip-icon">🚗</span>
                  <p>Reduce speed and maintain safe following distance in high-risk zones</p>
                </div>
                <div className="tip">
                  <span className="tip-icon">🌙</span>
                  <p>Exercise additional caution during night hours and adverse weather conditions</p>
                </div>
                <div className="tip">
                  <span className="tip-icon">📱</span>
                  <p>Report any unsafe road conditions to authorities immediately</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicDashboard;
