import { useEffect, useRef, useState } from 'react';
import './VideoAnalysis.css';

function VideoAnalysis({ videoUrl, theme, isPlaying }) {
    const canvasRef = useRef(null);
    const videoRef = useRef(null);
    const [dimensions, setDimensions] = useState({ w: 0, h: 0 });

    const objectsRef = useRef([
        { x: 20, y: 30, w: 40, h: 60, label: 'PED', conf: 98, speedX: 0.5, speedY: 0.2 },
        { x: 100, y: 50, w: 30, h: 50, label: 'PED', conf: 85, speedX: -0.3, speedY: 0.1 },
    ]);
    const chartDataRef = useRef(Array(10).fill(0).map(() => Math.random()));

    useEffect(() => {
        // ✅ Si pas de vidéo, on ne lance pas l'analyse
        if (!videoUrl) return;

        const vid = videoRef.current;
        const cvs = canvasRef.current;
        if (!vid || !cvs) return;

        const ctx = cvs.getContext('2d', { willReadFrequently: true });
        let animationFrameId;

        const render = () => {
            if (vid.paused || vid.ended) return;

            // 1. Dessiner la vidéo
            ctx.drawImage(vid, 0, 0, cvs.width, cvs.height);

            // 2. Filtres
            const isDark = theme === 'dark';
            ctx.save();
            if (isDark) {
                ctx.globalCompositeOperation = 'color';
                ctx.fillStyle = 'rgba(255, 69, 0, 0.6)';
                ctx.fillRect(0, 0, cvs.width, cvs.height);
                ctx.globalCompositeOperation = 'overlay';
                ctx.fillStyle = 'rgba(255, 0, 0, 0.2)';
                ctx.fillRect(0, 0, cvs.width, cvs.height);
            } else {
                ctx.globalCompositeOperation = 'color';
                ctx.fillStyle = 'rgba(0, 200, 255, 0.6)';
                ctx.fillRect(0, 0, cvs.width, cvs.height);
                ctx.globalCompositeOperation = 'overlay';
                ctx.fillStyle = 'rgba(0, 0, 100, 0.2)';
                ctx.fillRect(0, 0, cvs.width, cvs.height);
            }
            ctx.restore();

            // 3. Bounding Boxes
            const color = isDark ? '#FF5F56' : '#FDFBF8';
            objectsRef.current.forEach(obj => {
                obj.x += obj.speedX;
                obj.y += obj.speedY;
                if (obj.x < 0 || obj.x > cvs.width - 50) obj.speedX *= -1;
                if (obj.y < 0 || obj.y > cvs.height - 50) obj.speedY *= -1;

                ctx.strokeStyle = color;
                ctx.lineWidth = 1;
                ctx.strokeRect(obj.x, obj.y, obj.w, obj.h);

                ctx.fillStyle = color;
                ctx.font = '8px "Ubuntu Condensed"';
                ctx.fillText(`${obj.label} ${Math.floor(obj.conf)}%`, obj.x, obj.y - 4);
                
                ctx.fillRect(obj.x - 1, obj.y - 1, 4, 1);
                ctx.fillRect(obj.x - 1, obj.y - 1, 1, 4);
                ctx.fillRect(obj.x + obj.w - 3, obj.y + obj.h, 4, 1);
                ctx.fillRect(obj.x + obj.w, obj.y + obj.h - 3, 1, 4);
            });

            // 4. Chart
            drawChart(ctx, cvs.width, cvs.height, color);

            animationFrameId = requestAnimationFrame(render);
        };

        const drawChart = (ctx, w, h, color) => {
            const chartW = 30;
            const startX = w - chartW - 5;
            const barW = 2;
            const gap = 2;
            ctx.fillStyle = color;
            
            if (Math.random() > 0.8) {
                chartDataRef.current = chartDataRef.current.map(v => Math.max(0.1, Math.min(1, v + (Math.random() - 0.5) * 0.2)));
            }

            chartDataRef.current.forEach((val, i) => {
                const barH = val * (h * 0.6);
                const y = h - barH - 10;
                const x = startX + i * (barW + gap);
                ctx.fillRect(x, y, barW, barH);
            });
            
            ctx.font = '6px "Ubuntu Condensed"';
            ctx.fillText("DATA", startX, h - 5);
        };

        const playVideo = () => {
            if (vid && videoUrl) {
                vid.play().then(() => {
                    render();
                }).catch(e => console.log("Analysis play error", e));
            }
        };

        // ✅ SYNC LECTURE / PAUSE
        if (isPlaying) {
            playVideo();
        } else {
            if (vid) vid.pause();
            cancelAnimationFrame(animationFrameId);
        }

        return () => cancelAnimationFrame(animationFrameId);
    }, [videoUrl, theme, isPlaying]); // ✅ Dépendances mises à jour

    useEffect(() => {
        setDimensions({ w: 260, h: 146 });
    }, []);

    // ✅ GESTION DU CAS "VIDEO NOT FOUND" (Rendu Conditionnel interne)
    return (
        <div className="video-analysis-container">
            <h4 className="analysis-title">Real-time Analysis</h4>
            <div className="analysis-frame">
                
                {videoUrl ? (
                    <>
                        {/* Source cachée */}
                        <video 
                            ref={videoRef} 
                            src={videoUrl} 
                            muted 
                            loop 
                            className="hidden-source-video" 
                            crossOrigin="anonymous"
                        />
                        {/* Canvas */}
                        <canvas 
                            ref={canvasRef} 
                            width={dimensions.w} 
                            height={dimensions.h} 
                            className="analysis-canvas"
                        />
                    </>
                ) : (
                    /* ✅ ECRAN "VIDEO NOT FOUND" */
                    <div className="no-signal-screen">
                        <span className="no-signal-text">NO VIDEO SIGNAL</span>
                        <span className="no-signal-sub">WAITING FOR INPUT...</span>
                    </div>
                )}
                
                {/* Décorations toujours visibles */}
                <div className="analysis-overlay-deco">
                    <div className="deco-corner tl"></div>
                    <div className="deco-corner tr"></div>
                    <div className="deco-corner bl"></div>
                    <div className="deco-corner br"></div>
                </div>
            </div>
            
            <div className="analysis-footer">
                <span>OBJ: {videoUrl ? objectsRef.current.length : 0}</span>
                <span>MODE: {theme === 'dark' ? 'THERMAL' : 'DEPTH'}</span>
            </div>
        </div>
    );
}

export default VideoAnalysis;