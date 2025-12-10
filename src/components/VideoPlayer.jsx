import { useEffect, useRef } from 'react';
import DebugOverlay from './DebugOverlay';
import './VideoPlayer.css';

function VideoPlayer({ 
    video, 
    isLoading, 
    loadingProgress, 
    onVideoEnd, 
    setIsVideoPlaying, 
    setPlaybackProgress, 
    theme, 
    onThemeChange, 
    currentSubject 
}) {
  const videoRef = useRef(null);
  const lastTriggeredEventIndex = useRef(-1);

  // On s'assure de reset si la vidéo change (double sécurité)
  useEffect(() => {
    lastTriggeredEventIndex.current = -1;
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch((error) => {
        console.log("Autoplay prevented:", error);
      });
    }
  }, [video]);

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;

    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration;

    if (duration > 0) {
        const percent = (current / duration) * 100;
        setPlaybackProgress(percent);
    }

    // Gestion de la TIMELINE
    if (currentSubject?.timeline) {
        const events = currentSubject.timeline;
        for (let i = 0; i < events.length; i++) {
            const event = events[i];
            
            // Si on dépasse le temps de l'event ET qu'il n'a pas encore été joué
            if (current >= event.time && i > lastTriggeredEventIndex.current) {
                if (event.theme) {
                    onThemeChange(event.theme);
                }
                lastTriggeredEventIndex.current = i;
            }
        }
    }
  };

  const generateAsciiBar = (percent) => {
    const totalChars = 20; 
    const filledChars = Math.round((percent / 100) * totalChars);
    const emptyChars = totalChars - filledChars;
    return '▇'.repeat(filledChars) + '▁'.repeat(emptyChars);
  };

  if (isLoading) {
    return (
        <div className="video-player">
            <div className="video-loading">
                <p className="loading-text">Generating video...</p>
                <div className="ascii-loading-container">
                    <span className="ascii-bar">{generateAsciiBar(loadingProgress)}</span>
                    <span className="ascii-percent">{Math.round(loadingProgress)}%</span>
                </div>
            </div>
            <DebugOverlay theme={theme} />
        </div>
    );
  }

// ✅ MODIFICATION ICI : Affiche l'image de fond si aucune vidéo
  if (!video) {
    return (
      <div className="video-player">
        <img 
            src="/assets/bg_intro.png" 
            alt="Intro Background" 
            className="video-element" /* Réutilise le style cover/full size */
        />
        <DebugOverlay theme={theme} />
      </div>
    );
  }

  return (
    <div className="video-player">
        <video
            ref={videoRef}
            className="video-element"
            autoPlay
            onPlay={() => setIsVideoPlaying(true)}
            onPause={() => setIsVideoPlaying(false)}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => {
                setIsVideoPlaying(false);
                setPlaybackProgress(100);
                onVideoEnd();
            }}
        >
            <source src={video.url} type="video/mp4" />
            Votre navigateur ne supporte pas la lecture de vidéos.
        </video>

        <DebugOverlay theme={theme} />
    </div>
  );
}

export default VideoPlayer;