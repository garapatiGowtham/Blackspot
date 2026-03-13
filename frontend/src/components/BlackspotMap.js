import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './BlackspotMap.css';

// Fix Leaflet default icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icons for different severity levels
const createBlackspotIcon = (severity) => {
  const colors = {
    Low: '#28a745',
    Medium: '#ffc107',
    High: '#ff5722',
    Critical: '#dc3545'
  };

  return L.divIcon({
    className: 'custom-blackspot-icon',
    html: `
      <div style="
        position: relative;
        width: 50px;
        height: 50px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <!-- Waypoint Pin -->
        <svg width="50" height="50" viewBox="0 0 50 50" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.5));">
          <!-- Pin body -->
          <path d="M25 5 L25 35" stroke="#000" stroke-width="3" fill="none"/>
          <!-- Pin base circle -->
          <circle cx="25" cy="38" r="3" fill="#000"/>
          <!-- Pin top marker -->
          <circle cx="25" cy="5" r="12" fill="${colors[severity] || '#000'}" stroke="#fff" stroke-width="3"/>
          <!-- Inner icon -->
          <text x="25" y="10" text-anchor="middle" font-size="14" font-weight="bold" fill="#fff">⚠</text>
        </svg>
        <!-- Pulsing animation ring -->
        <div style="
          position: absolute;
          width: 60px;
          height: 60px;
          border: 3px solid ${colors[severity] || '#000'};
          border-radius: 50%;
          animation: pulse 2s infinite;
          opacity: 0.6;
        "></div>
      </div>
    `,
    iconSize: [50, 50],
    iconAnchor: [25, 38],
    popupAnchor: [0, -40]
  });
};

const createAccidentIcon = (severity) => {
  const colors = {
    Minor: '#28a745',
    Moderate: '#ffc107',
    Severe: '#ff5722',
    Fatal: '#dc3545'
  };

  return L.divIcon({
    className: 'custom-accident-icon',
    html: `
      <div style="
        background-color: ${colors[severity] || '#666'};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 2px solid white;
        box-shadow: 0 1px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};

// Component to update map view when center/zoom changes
const MapController = ({ center, zoom }) => {
  const map = useMap();
  
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  
  return null;
};

const BlackspotMap = ({ 
  blackspots = [], 
  accidents = [], 
  selectedBlackspot = null,
  onBlackspotClick,
  onAccidentClick,
  showAccidents = false,
  center = [16.5062, 80.6480], // Default center (Vijayawada, NTR District)
  zoom = 12,
  height = '600px'
}) => {
  const [mapCenter, setMapCenter] = useState(center);
  const [mapZoom, setMapZoom] = useState(zoom);
  const [roadBearings, setRoadBearings] = useState({}); // Store road bearings for each blackspot

  useEffect(() => {
    if (selectedBlackspot) {
      setMapCenter([
        selectedBlackspot.center.coordinates[1],
        selectedBlackspot.center.coordinates[0]
      ]);
      setMapZoom(14);
    }
  }, [selectedBlackspot]);

  // Fetch road bearings for blackspots using Overpass API
  useEffect(() => {
    const fetchRoadBearings = async () => {
      const bearings = {};
      let successCount = 0;
      let failCount = 0;
      
      // Process blackspots in smaller batches to avoid overwhelming the API
      const batchSize = 5;
      const batches = [];
      
      for (let i = 0; i < blackspots.length; i += batchSize) {
        batches.push(blackspots.slice(i, i + batchSize));
      }
      
      for (const batch of batches) {
        const promises = batch.map(async (blackspot) => {
          try {
            const lat = blackspot.center.coordinates[1];
            const lon = blackspot.center.coordinates[0];
            
            // Try multiple search radii in case road is farther away
            const radii = [50, 100, 200];
            let roadData = null;
            
            for (const radius of radii) {
              try {
                // Query Overpass API for nearest road - search for all highway types
                const query = `[out:json][timeout:10];(way(around:${radius},${lat},${lon})[highway];);out geom 1;`;
                const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`, {
                  method: 'GET',
                  headers: { 'Accept': 'application/json' }
                });
                
                if (response.ok) {
                  const data = await response.json();
                  if (data.elements && data.elements.length > 0 && data.elements[0].geometry) {
                    roadData = data.elements[0];
                    break; // Found road, stop trying larger radii
                  }
                }
              } catch (err) {
                console.error(`Error with radius ${radius}:`, err);
              }
            }
            
            if (roadData && roadData.geometry && roadData.geometry.length >= 2) {
              const road = roadData;
              
              // Find the closest segment to the blackspot
              let minDist = Infinity;
              let bestBearing = null;
              
              for (let i = 0; i < road.geometry.length - 1; i++) {
                const p1 = road.geometry[i];
                const p2 = road.geometry[i + 1];
                
                // Calculate distance from blackspot to segment midpoint
                const midLat = (p1.lat + p2.lat) / 2;
                const midLon = (p1.lon + p2.lon) / 2;
                const dist = Math.sqrt(Math.pow(lat - midLat, 2) + Math.pow(lon - midLon, 2));
                
                if (dist < minDist) {
                  minDist = dist;
                  // Calculate bearing from p1 to p2 (direction of road)
                  const dLat = p2.lat - p1.lat;
                  const dLon = p2.lon - p1.lon;
                  bestBearing = Math.atan2(dLon, dLat);
                }
              }
              
              if (bestBearing !== null) {
                successCount++;
                return { id: blackspot._id, bearing: bestBearing, address: blackspot.address };
              }
            }
            
            failCount++;
            console.warn(`No road found for blackspot: ${blackspot.address}`);
          } catch (error) {
            failCount++;
            console.error(`Error fetching road bearing for ${blackspot.address}:`, error);
          }
          return null;
        });
        
        const results = await Promise.all(promises);
        results.forEach(result => {
          if (result) {
            bearings[result.id] = result.bearing;
          }
        });
        
        // Delay between batches to respect rate limits
        if (batches.indexOf(batch) < batches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      console.log(`Road bearing detection complete: ${successCount} successful, ${failCount} failed out of ${blackspots.length} blackspots`);
      setRoadBearings(bearings);
    };

    if (blackspots.length > 0 && Object.keys(roadBearings).length === 0) {
      fetchRoadBearings();
    }
  }, [blackspots]);

  return (
    <div className="map-container" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <MapController center={mapCenter} zoom={mapZoom} />
        
        {/* OpenStreetMap Tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Render Blackspots */}
        {blackspots.map((blackspot) => {
          const position = [
            blackspot.center.coordinates[1],
            blackspot.center.coordinates[0]
          ];

          // Calculate blackspot line based on 200m length along the road
          // Use road bearing if available, otherwise use horizontal orientation
          const offset = 0.0018; // approximately 200m in degrees (~0.0018 deg ≈ 200m)
          
          let linePositions;
          const bearing = roadBearings[blackspot._id];
          
          if (bearing !== undefined) {
            // Use actual road bearing to create line along the road
            const latOffset = offset * Math.cos(bearing);
            const lonOffset = offset * Math.sin(bearing);
            linePositions = [
              [position[0] - latOffset, position[1] - lonOffset],
              [position[0] + latOffset, position[1] + lonOffset]
            ];
          } else {
            // Fallback: horizontal line (along longitude - typical for many roads)
            linePositions = [
              [position[0], position[1] - offset],
              [position[0], position[1] + offset]
            ];
          }

          // Determine line color based on severity
          const severityColors = {
            Low: '#000000',
            Medium: '#1a1a1a',
            High: '#000000',
            Critical: '#000000'
          };

          return (
            <React.Fragment key={blackspot._id}>
              {/* Blackspot as thick black line on road */}
              <Polyline
                positions={linePositions}
                pathOptions={{
                  color: severityColors[blackspot.severity] || '#000000',
                  weight: 12,
                  opacity: 0.9,
                  lineCap: 'round'
                }}
                eventHandlers={{
                  click: () => onBlackspotClick && onBlackspotClick(blackspot)
                }}
              />

              {/* Danger zone circle around blackspot */}
              <Circle
                center={position}
                radius={blackspot.radius || 500}
                pathOptions={{
                  color: '#ff0000',
                  fillColor: '#ff0000',
                  fillOpacity: 0.1,
                  weight: 1,
                  dashArray: '5, 10'
                }}
              />

              {/* Blackspot Marker */}
              <Marker
                position={position}
                icon={createBlackspotIcon(blackspot.severity)}
                eventHandlers={{
                  click: () => onBlackspotClick && onBlackspotClick(blackspot)
                }}
              >
                <Popup>
                  <div className="blackspot-popup">
                    <h3>⚫ Blackspot</h3>
                    <p><strong>Location:</strong> {blackspot.address || 'Unknown'}</p>
                    <p><strong>Highway:</strong> {blackspot.highway?.name || 'N/A'}</p>
                    <p><strong>Accidents:</strong> {blackspot.accidentCount}</p>
                    <p><strong>Severity:</strong> 
                      <span className={`badge badge-${blackspot.severity.toLowerCase()}`}>
                        {blackspot.severity}
                      </span>
                    </p>
                    <p><strong>Fatalities:</strong> {blackspot.fatalities}</p>
                    <p><strong>Injuries:</strong> {blackspot.injuries}</p>
                    {onBlackspotClick && (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => onBlackspotClick(blackspot)}
                      >
                        View Details
                      </button>
                    )}
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}

        {/* Render Accidents (when zoomed in or selected blackspot) */}
        {showAccidents && accidents.map((accident) => {
          const position = [
            accident.location.coordinates[1],
            accident.location.coordinates[0]
          ];

          return (
            <Marker
              key={accident._id}
              position={position}
              icon={createAccidentIcon(accident.severity)}
              eventHandlers={{
                click: () => onAccidentClick && onAccidentClick(accident)
              }}
            >
              <Popup>
                <div className="accident-popup">
                  <h4>🚗 Accident</h4>
                  <p><strong>Date:</strong> {new Date(accident.dateTime).toLocaleDateString()}</p>
                  <p><strong>Time:</strong> {new Date(accident.dateTime).toLocaleTimeString()}</p>
                  <p><strong>Severity:</strong> 
                    <span className={`badge badge-${accident.severity.toLowerCase()}`}>
                      {accident.severity}
                    </span>
                  </p>
                  <p><strong>Vehicles:</strong> {accident.totalVehicles}</p>
                  <p><strong>Victims:</strong> {accident.victims.total}</p>
                  <p><strong>Fatalities:</strong> {accident.victims.fatalities}</p>
                  {accident.description && (
                    <p><strong>Description:</strong> {accident.description.substring(0, 100)}...</p>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div className="map-legend">
        <h4>Legend</h4>
        <div className="legend-item">
          <span className="legend-icon" style={{ backgroundColor: '#28a745' }}></span>
          <span>Low Severity</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ backgroundColor: '#ffc107' }}></span>
          <span>Medium Severity</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ backgroundColor: '#ff5722' }}></span>
          <span>High Severity</span>
        </div>
        <div className="legend-item">
          <span className="legend-icon" style={{ backgroundColor: '#dc3545' }}></span>
          <span>Critical Severity</span>
        </div>
      </div>
    </div>
  );
};

export default BlackspotMap;
