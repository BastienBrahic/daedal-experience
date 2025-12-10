import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logoLightStatic from '../assets/logo_light.svg'; 
import logoDarkAnim from '../assets/logo_dark.webm';
import VideoAnalysis from './VideoAnalysis';
import './Sidebar.css';

// ✅ RETRAIT de la prop onToggleTheme
function Sidebar({ videos, selectedVideoId, onVideoSelect, theme, isVideoPlaying, playbackProgress }) {
    
    const currentVideo = videos.find(v => v.id === selectedVideoId);

    const getTerminalAscii = (progress) => {
        const barLength = 15;
        const safeProgress = progress || 0;
        const filledLength = Math.floor((safeProgress / 100) * barLength);
        const emptyLength = barLength - filledLength;
        const validFilled = Math.max(0, filledLength);
        const validEmpty = Math.max(0, emptyLength);
        return `[${'#'.repeat(validFilled)}${'.'.repeat(validEmpty)}]`;
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="logo-container">
                    {/* LIGHT MODE : SVG */}
                    <AnimatePresence>
                        {theme === 'light' && (
                            <motion.img 
                                key="logo-light"
                                src={logoLightStatic} 
                                alt="Logo Light" 
                                className="logo-svg"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                            />
                        )}
                    </AnimatePresence>

                    {/* DARK MODE : VIDEO */}
                    <video
                        src={logoDarkAnim}
                        className="logo-video"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        style={{ 
                            opacity: theme === 'dark' ? 1 : 0,
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            zIndex: theme === 'dark' ? 1 : -1,
                            transition: 'opacity 0.3s ease'
                        }}
                    />
                </div>
            </div>

            <div className="video-list-wrapper">
                
                {/* --- MODE TERMINAL (DARK) --- */}
                {theme === 'dark' && (
                    <div className="terminal-header">
                        <div className="cmd-prompt-line">
                            <span className="cmd-user">admin</span>
                            <span className="cmd-symbol">%</span>
                            <span className="cmd-command"> run daedal_gen</span>
                        </div>
                        
                        {videos.length === 0 ? (
                            <div className="terminal-empty">
                                <p>{'>'} SYSTEM_INITIALIZED...</p>
                                <p>{'>'} AWAITING_INPUT_DATA</p>
                                <p className="blink">_</p>
                            </div>
                        ) : (
                            <div className="terminal-columns">
                                <span className="col-id">ID</span>
                                <span className="col-name">TASK_NAME</span>
                                <span className="col-status">STATUS</span>
                            </div>
                        )}
                        <div className="terminal-divider">--------------------------------</div>
                    </div>
                )}

                {/* --- CAS VIDE (Light) --- */}
                {videos.length === 0 && theme === 'light' && (
                    <p className="empty-message">Aucune vidéo générée</p>
                )}

                {/* --- LISTE DES VIDÉOS --- */}
                {videos.length > 0 && (
                    <div className="video-list-layout">
                        
                        {/* Track Verticale (LIGHT ONLY) */}
                        {theme === 'light' && (
                            <div className="sidebar-track">
                                <div className="track-line-3px"></div>
                                <div className="track-line-1px-light"></div>
                                <div className="track-line-1px-dark"></div>
                            </div>
                        )}

                        <ul className="video-items">
                            {videos.map((video, index) => {
                                const isActive = selectedVideoId === video.id;
                                const videoNumber = (videos.length - index).toString().padStart(2, '0');

                                return (
                                    <li
                                        key={video.id}
                                        className={`video-item ${isActive ? 'active' : ''}`}
                                        onClick={() => onVideoSelect(video.id)}
                                    >
                                        {/* LIGHT MODE */}
                                        {theme === 'light' && (
                                            <>
                                                {isActive && (
                                                    <motion.div 
                                                        className="sliding-indicator-svg" 
                                                        layoutId="active-indicator-svg"
                                                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="21" height="11" viewBox="0 0 21 11" fill="none">
                                                            <path d="M0 5.3035L5.30339 1.06079L20.6832 5.3035L5.30339 9.54622L0 5.3035Z" fill="#737374"/>
                                                            <ellipse cx="18.0314" cy="1.06068" rx="1.06068" ry="1.06068" fill="#737374"/>
                                                            <ellipse cx="5.30335" cy="5.30335" rx="1.06068" ry="1.06068" fill="#FDFBF8"/>
                                                            <ellipse cx="18.0314" cy="9.54615" rx="1.06068" ry="1.06068" fill="#737374"/>
                                                        </svg>
                                                    </motion.div>
                                                )}
                                                <div className="item-content-light">
                                                    <div className="item-left-group">
                                                        <svg className="play-icon" width="35" height="35" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                            <path d="M12.2354 26.049V8.49878L26.021 17.2739L12.2354 26.049Z" fill="currentColor"/>
                                                        </svg>
                                                        <span className="item-title">{video.title}</span>
                                                    </div>
                                                    <span className="item-number">{videoNumber}</span>
                                                </div>
                                            </>
                                        )}

                                        {/* DARK MODE */}
                                        {theme === 'dark' && (
                                            <div className="item-content-terminal">
                                                <div className="term-row-data">
                                                    <span className="term-id">{videoNumber}</span>
                                                    <span className="term-name">{video.title}</span>
                                                    
                                                    {isActive && isVideoPlaying ? (
                                                        <span className="term-status running">
                                                            {getTerminalAscii(playbackProgress)}
                                                        </span>
                                                    ) : (
                                                        <span className="term-status done">
                                                            [LOGGED]
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="term-meta-line">
                                                    <span className="term-slash">/ / /</span>
                                                    <span className="term-exe">EXEC_ID_{video.id.toString().slice(-4)}</span>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}
            </div>
            
            <VideoAnalysis 
                videoUrl={currentVideo?.url} 
                theme={theme} 
                isPlaying={isVideoPlaying}
            />

            {/* ✅ BOUTON THEME RETIRÉ ICI */}
        </aside>
    );
}

export default Sidebar;