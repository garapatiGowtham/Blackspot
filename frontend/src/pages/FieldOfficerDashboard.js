import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import BlackspotMap from '../components/BlackspotMap';
import './Dashboard.css';

const FieldOfficerDashboard = () => {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('map');
  const [blackspots, setBlackspots] = useState([]);
  const [myAccidents, setMyAccidents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    coordinates: [],
    address: '',
    highway: { name: '', number: '' },
    dateTime: new Date().toISOString().slice(0, 16),
    vehiclesInvolved: [{ type: 'Car', count: 1 }],
    totalVehicles: 1,
    victims: {
      total: 0,
      fatalities: 0,
      injuries: 0,
      ageGroups: []
    },
    severity: 'Minor',
    weather: 'Clear',
    roadCondition: 'Dry',
    description: ''
  });

  const fetchData = useCallback(async () => {
    try {
      console.log('Field Officer fetching data...');
      const [blackspotsRes, accidentsRes] = await Promise.all([
        axios.get('/blackspots'),
        axios.get(`/accidents?reportedBy=${user.id}`)
      ]);

      console.log('Blackspots count:', blackspotsRes.data.blackspots?.length || 0);
      setBlackspots(blackspotsRes.data.blackspots || []);
      setMyAccidents(accidentsRes.data.accidents || []);
    } catch (error) {
      console.error('Field Officer fetch error:', error);
      toast.error('Error fetching data');
    }
  }, [user.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
  }, [socket, fetchData]);

  const captureLocation = () => {
    setLocationLoading(true);
    
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          coordinates: [longitude, latitude]
        }));
        toast.success('Location captured successfully!');
        setLocationLoading(false);
      },
      (error) => {
        toast.error('Error capturing location: ' + error.message);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const addVehicle = () => {
    setFormData(prev => ({
      ...prev,
      vehiclesInvolved: [
        ...prev.vehiclesInvolved,
        { type: 'Car', count: 1 }
      ]
    }));
  };

  const updateVehicle = (index, field, value) => {
    const updated = [...formData.vehiclesInvolved];
    updated[index][field] = field === 'count' ? parseInt(value) : value;
    
    const totalVehicles = updated.reduce((sum, v) => sum + v.count, 0);
    
    setFormData(prev => ({
      ...prev,
      vehiclesInvolved: updated,
      totalVehicles
    }));
  };

  const removeVehicle = (index) => {
    const updated = formData.vehiclesInvolved.filter((_, i) => i !== index);
    const totalVehicles = updated.reduce((sum, v) => sum + v.count, 0);
    
    setFormData(prev => ({
      ...prev,
      vehiclesInvolved: updated,
      totalVehicles
    }));
  };

  const addAgeGroup = () => {
    setFormData(prev => ({
      ...prev,
      victims: {
        ...prev.victims,
        ageGroups: [
          ...prev.victims.ageGroups,
          { range: '0-18', count: 1 }
        ]
      }
    }));
  };

  const updateAgeGroup = (index, field, value) => {
    const updatedAgeGroups = [...formData.victims.ageGroups];
    updatedAgeGroups[index][field] = value;
    
    setFormData(prev => ({
      ...prev,
      victims: {
        ...prev.victims,
        ageGroups: updatedAgeGroups
      }
    }));
  };

  const removeAgeGroup = (index) => {
    setFormData(prev => ({
      ...prev,
      victims: {
        ...prev.victims,
        ageGroups: prev.victims.ageGroups.filter((_, i) => i !== index)
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.coordinates || formData.coordinates.length !== 2) {
      toast.error('Please capture location first');
      return;
    }

    if (formData.victims.fatalities > formData.victims.total) {
      toast.error('Fatalities cannot exceed total victims');
      return;
    }

    try {
      setLoading(true);
      
      await axios.post(
        '/accidents',
        formData
      );

      toast.success('Accident reported successfully!');
      
      // Reset form
      setFormData({
        coordinates: [],
        address: '',
        highway: { name: '', number: '' },
        dateTime: new Date().toISOString().slice(0, 16),
        vehiclesInvolved: [{ type: 'Car', count: 1 }],
        totalVehicles: 1,
        victims: {
          total: 0,
          fatalities: 0,
          injuries: 0,
          ageGroups: []
        },
        severity: 'Minor',
        weather: 'Clear',
        roadCondition: 'Dry',
        description: ''
      });

      // Refresh accidents list
      fetchData();
      
      // Switch to history tab
      setActiveTab('history');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error reporting accident');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>👮 Field Officer</h2>
          <p>{user.name}</p>
          <small>{user.employeeId}</small>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={activeTab === 'report' ? 'active' : ''}
            onClick={() => setActiveTab('report')}
          >
            📝 Report Accident
          </button>
          <button 
            className={activeTab === 'map' ? 'active' : ''}
            onClick={() => setActiveTab('map')}
          >
            🗺️ View Map
          </button>
          <button 
            className={activeTab === 'history' ? 'active' : ''}
            onClick={() => setActiveTab('history')}
          >
            📋 My Reports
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
        {activeTab === 'report' && (
          <div className="report-section">
            <h1>Report New Accident</h1>
            
            <div className="card">
              <form onSubmit={handleSubmit}>
                {/* Location Section */}
                <div className="form-section">
                  <h3>📍 Location Information</h3>
                  
                  <div className="form-group">
                    <label>GPS Location *</label>
                    <div className="location-capture">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={captureLocation}
                        disabled={locationLoading}
                      >
                        {locationLoading ? '📡 Capturing...' : '📍 Capture My Location'}
                      </button>
                      {formData.coordinates.length === 2 && (
                        <span className="location-status">
                          ✅ Location captured: {formData.coordinates[1].toFixed(6)}, {formData.coordinates[0].toFixed(6)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Address/Description</label>
                    <input
                      type="text"
                      name="address"
                      className="form-control"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="e.g., NH-44 near Bangalore"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Highway Name</label>
                      <input
                        type="text"
                        name="highway.name"
                        className="form-control"
                        value={formData.highway.name}
                        onChange={handleInputChange}
                        placeholder="e.g., National Highway 44"
                      />
                    </div>

                    <div className="form-group">
                      <label>Highway Number</label>
                      <input
                        type="text"
                        name="highway.number"
                        className="form-control"
                        value={formData.highway.number}
                        onChange={handleInputChange}
                        placeholder="e.g., NH-44"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Date & Time *</label>
                    <input
                      type="datetime-local"
                      name="dateTime"
                      className="form-control"
                      value={formData.dateTime}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                {/* Vehicles Section */}
                <div className="form-section">
                  <h3>🚗 Vehicles Involved</h3>
                  
                  {formData.vehiclesInvolved.map((vehicle, index) => (
                    <div key={index} className="vehicle-entry">
                      <div className="form-row">
                        <div className="form-group">
                          <label>Vehicle Type</label>
                          <select
                            className="form-control"
                            value={vehicle.type}
                            onChange={(e) => updateVehicle(index, 'type', e.target.value)}
                          >
                            <option value="Car">Car</option>
                            <option value="Truck">Truck</option>
                            <option value="Bus">Bus</option>
                            <option value="Motorcycle">Motorcycle</option>
                            <option value="Bicycle">Bicycle</option>
                            <option value="Pedestrian">Pedestrian</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Count</label>
                          <input
                            type="number"
                            className="form-control"
                            min="1"
                            value={vehicle.count}
                            onChange={(e) => updateVehicle(index, 'count', e.target.value)}
                          />
                        </div>

                        {index > 0 && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => removeVehicle(index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addVehicle}
                  >
                    + Add Vehicle
                  </button>

                  <p className="total-vehicles">Total Vehicles: {formData.totalVehicles}</p>
                </div>

                {/* Victims Section */}
                <div className="form-section">
                  <h3>👥 Victims Information</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Total Victims *</label>
                      <input
                        type="number"
                        name="victims.total"
                        className="form-control"
                        min="0"
                        value={formData.victims.total}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Fatalities *</label>
                      <input
                        type="number"
                        name="victims.fatalities"
                        className="form-control"
                        min="0"
                        value={formData.victims.fatalities}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Injuries</label>
                      <input
                        type="number"
                        name="victims.injuries"
                        className="form-control"
                        min="0"
                        value={formData.victims.injuries}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>

                  <h4 style={{ marginTop: '20px', marginBottom: '10px' }}>Age Groups</h4>
                  
                  {formData.victims.ageGroups.map((ageGroup, index) => (
                    <div key={index} className="vehicle-entry">
                      <div className="form-row">
                        <div className="form-group">
                          <label>Age Range</label>
                          <select
                            className="form-control"
                            value={ageGroup.range}
                            onChange={(e) => updateAgeGroup(index, 'range', e.target.value)}
                          >
                            <option value="0-18">0-18 (Children)</option>
                            <option value="19-25">19-25 (Young Adults)</option>
                            <option value="26-40">26-40 (Adults)</option>
                            <option value="41-60">41-60 (Middle Age)</option>
                            <option value="60+">60+ (Senior Citizens)</option>
                          </select>
                        </div>

                        <div className="form-group">
                          <label>Count</label>
                          <input
                            type="number"
                            className="form-control"
                            min="1"
                            value={ageGroup.count}
                            onChange={(e) => updateAgeGroup(index, 'count', parseInt(e.target.value))}
                          />
                        </div>

                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => removeAgeGroup(index)}
                          style={{ marginTop: '25px' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={addAgeGroup}
                    style={{ marginTop: '10px' }}
                  >
                    + Add Age Group
                  </button>
                </div>

                {/* Conditions Section */}
                <div className="form-section">
                  <h3>🌤️ Conditions</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Severity *</label>
                      <select
                        name="severity"
                        className="form-control"
                        value={formData.severity}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="Minor">Minor</option>
                        <option value="Moderate">Moderate</option>
                        <option value="Severe">Severe</option>
                        <option value="Fatal">Fatal</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Weather</label>
                      <select
                        name="weather"
                        className="form-control"
                        value={formData.weather}
                        onChange={handleInputChange}
                      >
                        <option value="Clear">Clear</option>
                        <option value="Rainy">Rainy</option>
                        <option value="Foggy">Foggy</option>
                        <option value="Stormy">Stormy</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Road Condition</label>
                      <select
                        name="roadCondition"
                        className="form-control"
                        value={formData.roadCondition}
                        onChange={handleInputChange}
                      >
                        <option value="Dry">Dry</option>
                        <option value="Wet">Wet</option>
                        <option value="Icy">Icy</option>
                        <option value="Damaged">Damaged</option>
                        <option value="Under Construction">Under Construction</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Additional Description</label>
                    <textarea
                      name="description"
                      className="form-control"
                      rows="4"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Provide any additional details about the accident..."
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-success btn-lg"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : '✅ Submit Accident Report'}
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="map-section">
            <h1>Blackspot Map</h1>
            <div className="card">
              <BlackspotMap
                blackspots={blackspots}
                height="700px"
              />
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-section">
            <h1>My Accident Reports</h1>
            <div className="card">
              {myAccidents.length > 0 ? (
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
                    {myAccidents.map(accident => (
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
              ) : (
                <p>You haven't reported any accidents yet.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FieldOfficerDashboard;
