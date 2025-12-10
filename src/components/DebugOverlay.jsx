import { useState, useEffect } from 'react';
import './DebugOverlay.css';

function DebugOverlay({ theme }) {
    const [metrics, setMetrics] = useState({
        gpu: 12,
        cpu: 8,
        ram: 14,
        disk: 5,
        wifi: 100,
        fps: 60
    });

    useEffect(() => {
        const isDark = theme === 'dark';
        
        // Intervalle de mise à jour : Rapide en Dark (100ms), lent en Light (1s)
        const intervalTime = isDark ? 100 : 1000;

        const updateMetrics = () => {
            setMetrics(prev => ({
                // En Dark mode : valeurs entre 80 et 99. En Light : entre 5 et 25.
                gpu: isDark ? Math.floor(Math.random() * (99 - 80) + 80) : Math.floor(Math.random() * (25 - 5) + 5),
                cpu: isDark ? Math.floor(Math.random() * (99 - 70) + 70) : Math.floor(Math.random() * (15 - 2) + 2),
                ram: isDark ? Math.floor(Math.random() * (99 - 85) + 85) : Math.floor(Math.random() * (40 - 20) + 20),
                disk: isDark ? Math.floor(Math.random() * (100 - 50) + 50) : Math.floor(Math.random() * (10 - 0) + 0),
                wifi: isDark ? Math.floor(Math.random() * (100 - 20) + 20) : 100, // Wifi instable en dark
                fps: isDark ? Math.floor(Math.random() * (144 - 10) + 10) : 60,   // FPS chute en dark
            }));
        };

        const intervalId = setInterval(updateMetrics, intervalTime);
        return () => clearInterval(intervalId);
    }, [theme]);

    // Couleur dynamique
    const valueColor = theme === 'dark' ? '#FF5F56' : '#27C93F'; // Rouge vs Vert

    return (
        <div className="debug-overlay">
            <div className="debug-row">
                <span className="debug-label">GPU</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.gpu}%</span>
            </div>
            <div className="debug-row">
                <span className="debug-label">CPU</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.cpu}%</span>
            </div>
            <div className="debug-row">
                <span className="debug-label">RAM</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.ram}%</span>
            </div>
            <div className="debug-row">
                <span className="debug-label">DISK</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.disk}%</span>
            </div>
            <div className="debug-row">
                <span className="debug-label">WIFI</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.wifi}%</span>
            </div>
            <div className="debug-row">
                <span className="debug-label">FPS</span>
                <span className="debug-value" style={{ color: valueColor }}>{metrics.fps}</span>
            </div>
        </div>
    );
}

export default DebugOverlay;