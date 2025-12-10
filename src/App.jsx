import { useState, useEffect } from 'react';
import { ALL_SUBJECTS } from './data/subjects';

import Sidebar from './components/Sidebar';
import VideoPlayer from './components/VideoPlayer';
import GeneratorBox from './components/GeneratorBox';
import RedirectModal from './components/RedirectModal';
import './App.css';

const INITIAL_PROMPT = "Hello i’m Daedal ask me anything";

function App() {
    const [theme, setTheme] = useState('light');
    const [videos, setVideos] = useState([]);
    const [selectedVideoId, setSelectedVideoId] = useState(null);
    const [isGeneratorMinimized, setIsGeneratorMinimized] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [playbackProgress, setPlaybackProgress] = useState(0);
    
    // Etat pour la Modal Custom
    const [redirectModal, setRedirectModal] = useState({ isOpen: false, url: '', message: '' });

    const [promptText, setPromptText] = useState(INITIAL_PROMPT);

    const [availableSubjects, setAvailableSubjects] = useState(
        ALL_SUBJECTS.filter(s => s.id.startsWith('X01')) 
    );
    
    // ✅ NEW : Pour stocker les choix précédents et permettre le retour en arrière
    const [previousChoices, setPreviousChoices] = useState([]);

    const [currentVideoSubject, setCurrentVideoSubject] = useState(null);
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    const [playerKey, setPlayerKey] = useState(0);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);

    // Listener clavier
    useEffect(() => {
        let keyBuffer = "";
        const handleKeyDown = (e) => {
            keyBuffer += e.key.toLowerCase();
            if (keyBuffer.length > 10) keyBuffer = keyBuffer.slice(-10);
            if (keyBuffer.endsWith("dark")) { setTheme("dark"); keyBuffer = ""; } 
            else if (keyBuffer.endsWith("light")) { setTheme("light"); keyBuffer = ""; }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
    };

    const handleModalConfirm = () => {
        if (redirectModal.url) {
            window.open(redirectModal.url, '_blank');
        }
        setRedirectModal({ isOpen: false, url: '', message: '' });
    };

    const handleGenerateVideo = ([selectedSubject]) => {
        
        // ✅ GESTION DU BOUTON "GO BACK"
        if (selectedSubject.id === 'GO_BACK') {
            setAvailableSubjects(previousChoices); // On restaure les choix d'avant
            // On peut optionnellement remettre le prompt d'avant si on le stockait, 
            // mais garder le courant ou un défaut marche aussi.
            return; // On ne génère pas de vidéo
        }

        // ✅ SAUVEGARDE DES CHOIX ACTUELS AVANT DE CHANGER
        // (Sauf si on est déjà dans un état vide/go back)
        if (availableSubjects.length > 0 && availableSubjects[0].id !== 'GO_BACK') {
            setPreviousChoices(availableSubjects);
        }

        setIsLoading(true);
        setLoadingProgress(0);
        setIsGeneratorMinimized(true);

        const fakeDuration = 1000 + Math.random() * 1000;
        const startTime = Date.now();

        const interval = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min((elapsed / fakeDuration) * 100, 100);
            setLoadingProgress(progress);

            if (progress >= 100) {
            clearInterval(interval);

            setVideos((prev) => {
                const alreadyExists = prev.some((video) => video.subjectId === selectedSubject.id);

                if (alreadyExists) {
                    const existingVideo = prev.find((video) => video.subjectId === selectedSubject.id);
                    setSelectedVideoId(existingVideo.id); 
                    setCurrentVideoSubject(selectedSubject);
                    setIsLoading(false);
                    setPlayerKey(prev => prev + 1); 
                    return prev;
                }

                const newVideo = {
                    id: Date.now(),
                    title: selectedSubject.name,
                    subjects: [selectedSubject.name],
                    url: selectedSubject.videoUrl,
                    subjectId: selectedSubject.id,
                    createdAt: new Date().toISOString(),
                };

                setSelectedVideoId(newVideo.id);
                setCurrentVideoSubject(selectedSubject);
                setIsLoading(false);
                setPlayerKey(prev => prev + 1);

                return [newVideo, ...prev];
            });
            }
        }, 50);
    };

    const handleVideoSelect = (videoId) => {
        const vid = videos.find(v => v.id === videoId);
        if (vid) {
            const subj = ALL_SUBJECTS.find(s => s.id === vid.subjectId);
            setCurrentVideoSubject(subj);
            setSelectedVideoId(videoId);
            setPlayerKey(prev => prev + 1); 
        }
    };

    const handleVideoEnd = () => {
        if (!currentVideoSubject) return;

        if (currentVideoSubject.choicePrompt) {
            setPromptText(currentVideoSubject.choicePrompt);
        } else {
            setPromptText(INITIAL_PROMPT);
        }

        // 1. ACTIONS DE FIN
        if (currentVideoSubject.endAction) {
            const { type, message, url, alertMessage } = currentVideoSubject.endAction;

            if (type === 'notification' && message) {
                window.alert(message);
            }

            if (type === 'redirect') {
                setRedirectModal({
                    isOpen: true,
                    url: url,
                    message: alertMessage || "REDIRECT ?"
                });
            }
        }

        // 2. AUTO-PLAY
        if (currentVideoSubject.autoPlayNext && currentVideoSubject.nextSubjects?.length) {
            const nextId = currentVideoSubject.nextSubjects[0];
            const nextSubject = ALL_SUBJECTS.find(s => s.id === nextId);
            if (nextSubject) {
                handleGenerateVideo([nextSubject]);
                return;
            }
        }

        // 3. SUITE DU JEU
        if (currentVideoSubject.nextSubjects?.length) {
            const next = ALL_SUBJECTS.filter(s =>
                currentVideoSubject.nextSubjects.includes(s.id)
            );
            setAvailableSubjects(next);
        } else {
            // ✅ CAS DEAD END : AFFICHER "GO BACK"
            setAvailableSubjects([{ 
                id: 'GO_BACK', 
                name: 'GO BACK NOTHING TO SEE' 
            }]);
        }

        setIsGeneratorMinimized(false);
    };

    const selectedVideo = videos.find((video) => video.id === selectedVideoId);

    return (
        <div className="app">
            <RedirectModal 
                isOpen={redirectModal.isOpen} 
                message={redirectModal.message} 
                onConfirm={handleModalConfirm} 
            />

            <Sidebar
                videos={videos}
                selectedVideoId={selectedVideoId}
                onVideoSelect={handleVideoSelect}
                theme={theme}
                isVideoPlaying={isVideoPlaying}
                playbackProgress={playbackProgress}
            />
            <main className="main-content">
                <VideoPlayer
                    key={playerKey} 
                    video={selectedVideo}
                    isLoading={isLoading}
                    loadingProgress={loadingProgress}
                    onVideoPlay={() => setIsGeneratorMinimized(true)}
                    onVideoEnd={handleVideoEnd}
                    setIsVideoPlaying={setIsVideoPlaying}
                    setPlaybackProgress={setPlaybackProgress}
                    theme={theme}
                    onThemeChange={handleThemeChange}
                    currentSubject={currentVideoSubject}
                />

                <GeneratorBox
                    onGenerate={handleGenerateVideo}
                    minimized={isGeneratorMinimized}
                    onExpand={() => setIsGeneratorMinimized(false)}
                    onMinimize={() => setIsGeneratorMinimized(true)}
                    subjects={availableSubjects}
                    isVideoPlaying={isVideoPlaying}
                    lastPlayedSubject={currentVideoSubject}
                    promptText={promptText}
                />
            </main>
        </div>
    );
}

export default App;