import React, { useState, useContext, useRef, useEffect } from 'react';
// Fix: Replaced useHistory with useNavigate for react-router-dom v6+ compatibility.
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { ThemeContext } from '../contexts/ThemeContext';
import * as GeminiService from '../services/geminiService';
import { InteractiveGuideContext } from '../contexts/InteractiveGuideContext';

// Fix: The 'LiveSession' type is not exported from '@google/genai'.
// Defined a minimal interface for the session object based on its usage in the component.
interface LiveSession {
    close: () => void;
}

// --- Types ---
interface TranscriptLine {
    type: 'user' | 'model' | 'system';
    text: string;
    isFinal?: boolean;
}

// --- Icons ---
const LoadingSpinner: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);
const DownloadIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" /><path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg>
);
const MicIcon: React.FC<{ className?: string, isMuted?: boolean }> = ({ className = "w-5 h-5", isMuted = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" />
        <path d="M5.5 10.5a.5.5 0 01.5.5v1a4 4 0 004 4h.5a.5.5 0 010 1h-.5a5 5 0 01-5-5v-1a.5.5 0 01.5-.5z" />
        <path d="M10 18.5a.5.5 0 01.5-.5h.5a4 4 0 004-4v-1a.5.5 0 011 0v1a5 5 0 01-5 5h-.5a.5.5 0 01-.5-.5z" />
        <path d="M14.5 10.5a.5.5 0 01.5.5v1a4 4 0 00-3.5 3.975V17.5a.5.5 0 01-1 0v-2.025A4 4 0 006.5 11.5v-1a.5.5 0 011 0v1a3 3 0 006 0v-1a.5.5 0 01.5-.5z" />
        {isMuted && <path fillRule="evenodd" d="M1.712 2.373a.75.75 0 011.054-.012l14.47 14.47a.75.75 0 11-1.06 1.06L2.766 3.427a.75.75 0 01-.012-1.054z" clipRule="evenodd" />}
    </svg>
);
const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
);

const DiscussionPage: React.FC = () => {
    const themeContext = useContext(ThemeContext);
    const guideContext = useContext(InteractiveGuideContext);
    const navigate = useNavigate();
    const location = useLocation();

    const { initialContent, sources, title } = (location.state as any) || { 
        initialContent: 'No content provided to discuss. Please go back and generate a result first.', 
        sources: [], 
        title: 'Discussion' 
    };

    if (!themeContext) return null;
    const { theme } = themeContext;

    const [isConnecting, setIsConnecting] = useState(false);
    const [isConversing, setIsConversing] = useState(false);
    const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
    const [downloading, setDownloading] = useState<string | null>(null);
    const sessionRef = useRef<LiveSession | null>(null);
    const audioStreamRef = useRef<MediaStream | null>(null);
    const transcriptEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    useEffect(() => {
        return () => {
            sessionRef.current?.close();
            audioStreamRef.current?.getTracks().forEach(track => track.stop());
        };
    }, []);

    const handleMessage = (data: { input: string, output: string, isTurnComplete: boolean, audioChunk: string | null }) => {
        const { input, output, isTurnComplete } = data;
        setTranscript(prev => {
            const newTranscript = prev.filter(l => l.isFinal);
            if (input) newTranscript.push({ type: 'user', text: input, isFinal: isTurnComplete });
            if (output) newTranscript.push({ type: 'model', text: output, isFinal: isTurnComplete });
            return newTranscript;
        });
    };
    
    const handleConversation = async () => {
        if (isConversing) {
            sessionRef.current?.close();
            audioStreamRef.current?.getTracks().forEach(track => track.stop());
            sessionRef.current = null;
            audioStreamRef.current = null;
            setIsConversing(false);
            setTranscript(prev => [...prev, { type: 'system', text: 'Conversation ended.', isFinal: true }]);
            return;
        }

        setIsConnecting(true);
        setTranscript([]);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioStreamRef.current = stream;

            const systemInstruction = `You are Nova, a helpful AI assistant. The user wants to discuss the following content with you. The content may include citations. Start by greeting the user and asking what specifically about the provided text they'd like to explore or discuss.\n\n---\n\nCONTENT:\n${initialContent}`;

            const { session } = await GeminiService.connectLive(stream, handleMessage, systemInstruction);
            sessionRef.current = session;

            setIsConversing(true);
            setTranscript([{ type: 'system', text: 'Connection established. Start speaking.', isFinal: true }]);
        } catch (error) {
            console.error('Failed to start conversation:', error);
            setTranscript([{ type: 'system', text: 'Error: Could not start conversation.', isFinal: true }]);
        } finally {
            setIsConnecting(false);
        }
    };
    
    const handleConversationClick = () => {
        handleConversation();
        guideContext?.notifyAction('discussion-start-button', 'click');
    };

    const handleDownloadDoc = () => {
        if (transcript.length === 0) return;
        setDownloading('DOC');
        
        const content = transcript
            .filter(line => line.type !== 'system' && line.isFinal)
            .map(line => `<strong>${line.type === 'user' ? 'You' : 'Nova'}:</strong> ${line.text}`)
            .join('<br/><br/>');

        const htmlContent = `<!DOCTYPE html><html><head><title>Nova Studio Conversation</title></head><body>${content}</body></html>`;
        const blob = new Blob([htmlContent], { type: 'application/msword' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `NovaStudio_${title || 'Conversation'}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setDownloading(null);
    };

    const buttonClass = (disabled: boolean) => `flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ${theme.colors.primary} ${theme.colors.primaryText} ${disabled ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105'}`;

    return (
        <div className="flex flex-col min-h-screen font-sans">
            <Header />
            <main className="flex-grow container mx-auto p-4 sm:p-6 md:p-8">
                <div className={`relative flex flex-col w-full max-h-[calc(100vh-12rem)] rounded-2xl border ${theme.colors.border} ${theme.colors.cardBg} overflow-hidden`}>
                    <header className={`flex-shrink-0 flex items-center justify-between p-4 border-b ${theme.colors.border}`}>
                         <div className="flex items-center gap-4">
                            <button onClick={() => navigate(-1)} title="Go back" className={`flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-md border transition-colors ${theme.colors.border} hover:bg-white/10`}>
                                <ArrowLeftIcon className="w-5 h-5" />
                                <span>Back</span>
                            </button>
                            <h3 className="text-xl font-bold capitalize">{title ? `Discuss: ${title.replace(/_/g, ' ')}` : 'Discuss Result'}</h3>
                         </div>
                    </header>
                    
                    <div className="flex-grow flex flex-col md:flex-row gap-6 p-6 overflow-y-auto">
                        <div id="discussion-content-panel" className={`md:w-1/2 lg:w-2/5 flex-shrink-0 space-y-4 p-4 rounded-lg border ${theme.colors.border} bg-black/20 overflow-y-auto`}>
                            <h4 className="font-bold text-lg">Original Content</h4>
                            <p className="whitespace-pre-wrap text-sm">{initialContent}</p>
                            {sources?.length > 0 && (
                                 <div>
                                    <h5 className="font-semibold text-sm mt-4 mb-2">Sources:</h5>
                                    <div className="flex flex-col space-y-2">
                                        {sources.map((cite: any, index: number) => (
                                            cite.web?.uri && cite.web?.title &&
                                            <a key={index} href={cite.web.uri} target="_blank" rel="noopener noreferrer" className={`text-xs ${theme.colors.accent} hover:underline`}>
                                                {cite.web.title}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="md:w-1/2 lg:w-3/5 flex flex-col">
                            <h4 className="font-bold text-lg mb-4">Conversation Transcript</h4>
                            <div id="discussion-transcript-panel" className={`flex-grow p-4 rounded-lg border overflow-y-auto flex flex-col gap-4 ${theme.colors.border} ${theme.colors.inputBg}`}>
                                 {transcript.map((line, index) => (
                                    <div key={index} className={`max-w-[85%] rounded-lg p-3 text-sm ${line.type === 'user' ? `self-end ${theme.colors.primary} ${theme.colors.primaryText}` : line.type === 'model' ? `self-start bg-black/20 ${theme.colors.text}` : `self-center text-xs ${theme.colors.mutedText}`}`}>
                                        {line.text}
                                    </div>
                                ))}
                                <div ref={transcriptEndRef} />
                            </div>
                        </div>
                    </div>

                    <footer className={`flex-shrink-0 flex flex-col sm:flex-row items-center justify-between p-4 border-t gap-4 ${theme.colors.border}`}>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold">Downloads:</span>
                             <button id="discussion-download-doc" onClick={handleDownloadDoc} disabled={!!downloading || transcript.length === 0} className={buttonClass(!!downloading || transcript.length === 0)}>
                                {downloading === 'DOC' ? <LoadingSpinner className="w-4 h-4"/> : <DownloadIcon />} DOC
                            </button>
                        </div>
                        <button id="discussion-start-button" onClick={handleConversationClick} disabled={isConnecting} className={`px-5 py-2.5 font-bold rounded-lg transition flex items-center justify-center gap-2 text-base ${theme.colors.primary} ${theme.colors.primaryText} disabled:opacity-60 hover:scale-105`}>
                            {isConnecting ? <LoadingSpinner /> : <MicIcon isMuted={isConversing} />}
                            {isConnecting ? 'Connecting...' : (isConversing ? 'Stop' : 'Start')}
                        </button>
                    </footer>
                </div>
            </main>
        </div>
    );
};

export default DiscussionPage;