import { useEffect, useState } from 'react';
import './GeneratorBox.css';

const REPLAY_PHRASES = [
    "What did you say?",
    "Can you repeat that?",
    "Run It Back",
    "Say it again?",
    "Repeat please"
];

// ✅ Ajout de la prop promptText
function GeneratorBox({ onGenerate, minimized, onExpand, onMinimize, subjects, isVideoPlaying, lastPlayedSubject, promptText }) {
    const [selectedSubjects, setSelectedSubjects] = useState([]);
    const [asciiFrame, setAsciiFrame] = useState(0);
    const [replayPhrase, setReplayPhrase] = useState(REPLAY_PHRASES[0]);

    useEffect(() => {
        setReplayPhrase(REPLAY_PHRASES[Math.floor(Math.random() * REPLAY_PHRASES.length)]);
    }, [subjects, lastPlayedSubject]);

    useEffect(() => {
        if (!minimized || !isVideoPlaying) return;
        const interval = setInterval(() => setAsciiFrame((prev) => (prev + 1) % 2), 500);
        return () => clearInterval(interval);
    }, [minimized, isVideoPlaying]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!minimized && selectedSubjects.length > 0 && e.key === 'Enter') {
                e.preventDefault();
                handleGenerate();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [minimized, selectedSubjects]);

    const toggleSubject = (subjectId) => {
        setSelectedSubjects((prev) => {
            if (prev[0] === subjectId) return [];
            return [subjectId];
        });
    };

    const handleGenerate = () => {
        if (selectedSubjects.length === 0) return;

        if (selectedSubjects[0] === 'replay-action' && lastPlayedSubject) {
            onGenerate([lastPlayedSubject]);
        } else {
            const selectedSubjectObjects = subjects.filter((subject) =>
                selectedSubjects.includes(subject.id)
            );
            onGenerate(selectedSubjectObjects);
        }
        setSelectedSubjects([]);
    };

    const asciiChar = asciiFrame === 0 ? "/" : "\\";
    const statusText = (minimized && isVideoPlaying) ? asciiChar : "";

    return (
        <div className={`generator-box ${minimized ? 'minimized' : 'expanded'}`}>
            
            {/* --- HEADER --- */}
            <div className="generator-header">
                <span className="generator-title-text">
                    {/* ✅ UTILISATION DU PROMPT DYNAMIQUE */}
                    {promptText} <span className="ascii-loader">{statusText}</span>
                </span>

                <button 
                    className="toggle-icon-button"
                    onClick={minimized ? onExpand : onMinimize}
                >
                    {minimized ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 13 13" fill="none">
                            <path d="M0 13V7.5H1.5V11.5H5.5V13H0ZM11.5 5.5V1.5H7.5V0H13V5.5H11.5Z" fill="#737374"/>
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <mask id="mask0_144_1169" style={{maskType:'alpha'}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
                                <rect width="24" height="24" fill="#D9D9D9"/>
                            </mask>
                            <g mask="url(#mask0_144_1169)">
                                <path d="M6 21V19H18V21H6Z" fill="#737374"/>
                            </g>
                        </svg>
                    )}
                </button>
            </div>

            {/* --- BODY --- */}
            {!minimized && (
                <div className="generator-content">
                    <div className="subject-list">
                        {subjects.map(subject => (
                            <button
                                key={subject.id}
                                className={`subject-button ${selectedSubjects[0] === subject.id ? 'selected' : ''}`}
                                onClick={() => toggleSubject(subject.id)}
                                disabled={isVideoPlaying}
                            >
                                {subject.name}
                            </button>
                        ))}

                        {lastPlayedSubject && (
                            <button
                                key="replay-action"
                                className={`subject-button replay-button ${selectedSubjects[0] === 'replay-action' ? 'selected' : ''}`}
                                onClick={() => toggleSubject('replay-action')}
                                disabled={isVideoPlaying}
                            >
                                {replayPhrase}
                            </button>
                        )}
                    </div>

                    <div className="action-row">
                         <div className="confirm-group">
                            <button
                                className="enter-key-button"
                                onClick={handleGenerate}
                                disabled={selectedSubjects.length === 0}
                            >
                                enter ↲
                            </button>
                            <span className="confirm-label">Confirm</span>
                         </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GeneratorBox;