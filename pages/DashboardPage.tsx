import React, { useState, useContext, useRef, useEffect } from 'react';
// Fix: Replaced useHistory with useNavigate for react-router-dom v6+ compatibility.
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { ThemeContext } from '../contexts/ThemeContext';
import { TrendModuleContext } from '../contexts/TrendModuleContext';
import { TrendTask } from '../types';
import * as GeminiService from '../services/geminiService';
import { jsPDF } from 'jspdf';
import { InteractiveGuideContext } from '../contexts/InteractiveGuideContext';

// Fix: The 'LiveSession' type is not exported from '@google/genai'.
// Defined a minimal interface for the session object based on its usage in the component.
interface LiveSession {
    close: () => void;
}

// --- Icons ---
const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
);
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
const ChatBubbleIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2c-4.418 0-8 3.134-8 7 0 2.444 1.206 4.634 3.09 5.982.164.093.285.25.328.429l.379 1.516.003.011a.75.75 0 001.23.498l1.79-1.79a.75.75 0 01.53-.22h.002a7.022 7.022 0 003.65-.992 7 7 0 004.282-5.965C18 5.134 14.418 2 10 2z" clipRule="evenodd" /></svg>
);
const CloseIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
);
const FilePlusIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path d="M3.5 3.75A.75.75 0 003 4.5v11a.75.75 0 00.75.75h12.5a.75.75 0 00.75-.75V8.542a.75.75 0 00-.22-.53L12.53 4.22a.75.75 0 00-.53-.22H3.5zM12 5.75v2.5h2.5L12 5.75z" /><path d="M9.25 11.5a.75.75 0 000 1.5h1.5v1.5a.75.75 0 001.5 0v-1.5h1.5a.75.75 0 000-1.5h-1.5v-1.5a.75.75 0 00-1.5 0v1.5H9.25z" /></svg>
);
const MusicalNoteIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor"><path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3V3z" /></svg>
);
const DocumentCheckIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M15.28 5.22a.75.75 0 00-1.06 0l-5.47 5.47-2.47-2.47a.75.75 0 10-1.06 1.06l3 3a.75.75 0 001.06 0l6-6a.75.75 0 000-1.06z" clipRule="evenodd" />
        <path d="M4.5 2A2.5 2.5 0 002 4.5v11A2.5 2.5 0 004.5 18h11a2.5 2.5 0 002.5-2.5V8.35a.75.75 0 00-1.5 0v7.15a1 1 0 01-1 1h-11a1 1 0 01-1-1v-11a1 1 0 011-1h5.35a.75.75 0 000-1.5H4.5z" />
    </svg>
);


// --- Utilities ---
const decode = (base64: string): Uint8Array => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
};
const writeString = (view: DataView, offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
    }
};
const getWavHeader = (dataLength: number, sampleRate: number, numChannels: number, bitsPerSample: number): ArrayBuffer => {
    const header = new ArrayBuffer(44);
    const view = new DataView(header);
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const byteRate = sampleRate * blockAlign;

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    return header;
};

// --- Module Components ---
type Tab = 'trend' | 'discuss' | 'brainstorm';
interface TranscriptLine {
    type: 'user' | 'model' | 'system';
    text: string;
    isFinal?: boolean;
}

const TrendModule: React.FC = () => {
    const themeContext = useContext(ThemeContext);
    const trendContext = useContext(TrendModuleContext);
    const guideContext = useContext(InteractiveGuideContext);
    const navigate = useNavigate();

    if (!themeContext || !trendContext || !guideContext) return null;
    const { theme } = themeContext;

    const {
        task, setTask,
        prompt, setPrompt,
        imageFile, setImageFile,
        result, setResult,
        resultTitle, setResultTitle
    } = trendContext;

    const [isLoading, setIsLoading] = useState(false);
    const [downloading, setDownloading] = useState<string | null>(null);
    const notifiedOnPrompt = useRef(false);

    useEffect(() => {
        if (!prompt) notifiedOnPrompt.current = false;
    }, [prompt]);
    
    const handleGenerate = async () => {
        if (!prompt) return;
        setIsLoading(true);
        setResult(null);
        setResultTitle('');
        try {
            const response = await GeminiService.generateWithSearch(prompt, imageFile || undefined);
            setResult(response);
            if (response && response.text) {
                // Fire and forget: generate title in the background
                GeminiService.generateFilename(response.text).then(setResultTitle);
            }
        } catch (error) {
            console.error("Generation failed:", error);
            setResult({ error: "Failed to generate content. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };
    
    const getSourcesText = (format: 'md' | 'html' | 'text' | 'csv-rows'): string => {
        const sources = result?.citations;
        if (!Array.isArray(sources) || sources.length === 0) {
            return '';
        }

        const validSources = sources
            .map(cite => cite?.web)
            .filter(web => web && typeof web.uri === 'string' && web.uri && typeof web.title === 'string' && web.title);

        if (validSources.length === 0) {
            return '';
        }

        const createCleanUrl = (title: string) => `https://${title.replace(/\s/g, '').toLowerCase()}`;

        if (format === 'md') {
            const mdLinks = validSources.map(web => `- [${web.title}](${createCleanUrl(web.title)})`).join('\n');
            return `\n\n---\n\n**Sources:**\n${mdLinks}`;
        }
        if (format === 'html') {
            const htmlLinks = validSources.map(web => `<li><a href="${createCleanUrl(web.title)}" target="_blank" rel="noopener noreferrer">${web.title}</a></li>`).join('');
            return `<hr><p><b>Sources:</b></p><ul>${htmlLinks}</ul>`;
        }
        if (format === 'csv-rows') {
            const csvRows = validSources.map(web => `"${web.title.replace(/"/g, '""')}","${createCleanUrl(web.title)}"`).join('\n');
            return `\n\n"Sources"\n"Title","URL"\n${csvRows}`;
        }
        // Plain text for PDF
        const textLines = validSources.map(web => `- ${web.title}\n  ${createCleanUrl(web.title)}`).join('\n');
        return `\n\n---\n\nSources:\n${textLines}`;
    };


    const handleDownload = (format: 'md' | 'doc' | 'csv') => {
        if (!result || !result.text) return;
        
        let blob: Blob;
        const baseFilename = `NovaStudio_${resultTitle || 'Result'}`;
        let filename = `${baseFilename}.${format}`;

        if (format === 'md') {
            const content = result.text + getSourcesText('md');
            blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
        } else if (format === 'doc') {
            const content = `<!DOCTYPE html><html><head><title>Result</title></head><body>${result.text.replace(/\n/g, '<br/>')}${getSourcesText('html')}</body></html>`;
            blob = new Blob([content], { type: 'application/msword' });
            filename = `${baseFilename}.doc`;
        } else { // csv
            const mainContentCsv = result.text.split('\n')
                .map((line: string) => line.split('|').map(cell => `"${cell.trim().replace(/"/g, '""')}"`).join(','))
                .join('\n');
            const fullCsv = mainContentCsv + getSourcesText('csv-rows');
            blob = new Blob([fullCsv], { type: 'text/csv;charset=utf-8;' });
        }

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownloadPdf = async () => {
        if (!result || !result.text) return;
        setDownloading('PDF');
        await new Promise(res => setTimeout(res, 10)); 
        try {
            const doc = new jsPDF();
            const fullText = result.text + getSourcesText('text');
            const splitText = doc.splitTextToSize(fullText, 180);
            doc.text(splitText, 10, 10);
            doc.save(`NovaStudio_${resultTitle || 'Result'}.pdf`);
        }
        catch (error) { console.error("PDF generation failed:", error); }
        finally { setDownloading(null); }
    };
    
    const handleDownloadWav = async () => {
        if (!result || !result.text) return;
        setDownloading('WAV');
        try {
            const base64Audio = await GeminiService.generateSpeech(result.text);
            const audioBytes = decode(base64Audio);
            const wavHeader = getWavHeader(audioBytes.length, 24000, 1, 16);
            const wavBlob = new Blob([wavHeader, audioBytes], { type: 'audio/wav' });

            const link = document.createElement('a');
            link.href = URL.createObjectURL(wavBlob);
            link.download = `NovaStudio_${resultTitle || 'Speech'}.wav`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        catch (error) { console.error("WAV generation failed:", error); }
        finally { setDownloading(null); }
    };

    const handleDiscuss = () => {
        if (!result) return;
        guideContext.notifyAction('trend-discuss-button', 'click');
        guideContext.transitionToModule('discussPage');
        navigate('/discuss', {
            state: {
                initialContent: result.text,
                sources: result.citations,
                title: resultTitle,
            }
        });
    };

    const buttonClass = `flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ${theme.colors.primary} ${theme.colors.primaryText} disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105`;
    
    // --- Guide Interaction Handlers ---
    const handleTaskChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setTask(e.target.value as TrendTask);
        guideContext.notifyAction('trend-task-select', 'change');
    };

    const handlePromptInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
        const newPrompt = e.currentTarget.value;
        setPrompt(newPrompt);
        if (!notifiedOnPrompt.current && newPrompt.length > 20) {
            guideContext.notifyAction('trend-prompt-textarea', 'input');
            notifiedOnPrompt.current = true;
        }
    };
    
    const handleGenerateClick = () => {
        handleGenerate();
        guideContext.notifyAction('trend-generate-button', 'click');
    };

    return (
        <div id="trend-module-container" className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold">Trend Module</h3>
                <p className={`${theme.colors.mutedText} mt-1`}>Search for content, information, and sources online using multimodal prompts.</p>
            </div>
            
            <div className="space-y-4">
                 <label className="block font-medium text-sm">Select Task</label>
                <select id="trend-task-select" value={task} onChange={handleTaskChange} className={`w-full p-3 rounded-lg border transition-all duration-200 ${theme.colors.border} ${theme.colors.inputBg} ${theme.colors.inputText} focus:ring-2 focus:ring-purple-500 focus:border-purple-500`}>
                    {Object.values(TrendTask).map(t => <option key={t} value={t}>{t}</option>)}
                </select>

                <label className="block font-medium text-sm">Your Prompt</label>
                <textarea id="trend-prompt-textarea" value={prompt} onInput={handlePromptInput} rows={4} placeholder="e.g., What are the latest trends in AI development?" className={`w-full p-3 rounded-lg border transition-all duration-200 ${theme.colors.border} ${theme.colors.inputBg} ${theme.colors.inputText} focus:ring-2 focus:ring-purple-500 focus:border-purple-500`}></textarea>

                <label className="block font-medium text-sm">Upload Image (Optional)</label>
                <input id="trend-image-upload" type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)} className={`w-full text-sm rounded-lg border ${theme.colors.border} ${theme.colors.inputBg} ${theme.colors.inputText} file:mr-4 file:py-2.5 file:px-4 file:rounded-l-lg file:border-0 file:text-sm file:font-semibold ${theme.colors.primary} ${theme.colors.primaryText} hover:file:opacity-90 transition-all duration-200`}/>

                <button id="trend-generate-button" onClick={handleGenerateClick} disabled={isLoading || !prompt} className={`w-full py-3 font-bold rounded-lg transition duration-200 flex items-center justify-center gap-2 ${theme.colors.primary} ${theme.colors.primaryText} disabled:opacity-60 disabled:cursor-not-allowed`}>
                    {isLoading && <LoadingSpinner />}
                    {isLoading ? 'Generating...' : 'Generate'}
                </button>
            </div>

            {result && (
                <div id="trend-result-card" className={`mt-6 p-6 rounded-lg border ${theme.colors.border} bg-black/20`}>
                    <h4 className="text-xl font-bold mb-4">Result</h4>
                    {result.error ? ( <p className="text-red-500">{result.error}</p> ) : (
                        <div className="space-y-4">
                            <p className={`whitespace-pre-wrap ${theme.colors.text}`}>{result.text}</p>
                            {result.citations?.length > 0 && (
                                <div>
                                    <h5 className="font-semibold text-sm mb-2">Sources:</h5>
                                    <div className="flex flex-col space-y-2">
                                        {result.citations.map((cite: any, index: number) => (
                                            cite.web?.uri && cite.web?.title &&
                                            <a key={index} href={cite.web.uri} target="_blank" rel="noopener noreferrer" className={`text-xs ${theme.colors.accent} hover:underline`}>
                                                {cite.web.title}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div className={`pt-4 mt-4 border-t ${theme.colors.border} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4`}>
                                <div>
                                    <h5 className="font-semibold mb-3">Download Options</h5>
                                    <div className="flex flex-wrap gap-2">
                                        <button onClick={() => handleDownload('md')} className={buttonClass}><DownloadIcon /> Markdown</button>
                                        <button onClick={() => handleDownload('doc')} className={buttonClass}><DownloadIcon /> DOC</button>
                                        <button onClick={() => handleDownload('csv')} className={buttonClass}><DownloadIcon /> CSV</button>
                                        <button onClick={handleDownloadPdf} disabled={!!downloading} className={buttonClass}>
                                            {downloading === 'PDF' ? <LoadingSpinner className="w-4 h-4" /> : <DownloadIcon />}
                                            {downloading === 'PDF' ? 'Generating...' : 'PDF'}
                                        </button>
                                        <button onClick={handleDownloadWav} disabled={!!downloading} className={buttonClass}>
                                            {downloading === 'WAV' ? <LoadingSpinner className="w-4 h-4" /> : <DownloadIcon />}
                                            {downloading === 'WAV' ? 'Generating...' : 'WAV'}
                                        </button>
                                        <button disabled className={buttonClass}>
                                            <DownloadIcon /> MP3 (Coming Soon)
                                        </button>
                                    </div>
                                </div>
                                <button id="trend-discuss-button" onClick={handleDiscuss} className={`mt-4 sm:mt-0 flex items-center justify-center gap-2 px-4 py-2 font-semibold rounded-lg transition-all duration-200 ${theme.colors.primary} ${theme.colors.primaryText} hover:scale-105`}>
                                    <ChatBubbleIcon /> Discuss with Gemini AI
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const DiscussAIModule: React.FC = () => {
    const context = useContext(ThemeContext);
    const guideContext = useContext(InteractiveGuideContext);
    if (!context || !guideContext) return null;
    const { theme } = context;

    const WORD_LIMIT = 10000;

    const [editorContent, setEditorContent] = useState('');
    const editorRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const audioFileInputRef = useRef<HTMLInputElement>(null);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const exportMenuRef = useRef<HTMLDivElement>(null);

    const [isConnecting, setIsConnecting] = useState(false);
    const [isConversing, setIsConversing] = useState(false);
    const [transcript, setTranscript] = useState<TranscriptLine[]>([]);
    const sessionRef = useRef<LiveSession | null>(null);
    const audioStreamRef = useRef<MediaStream | null>(null);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [transcriptionStatus, setTranscriptionStatus] = useState('');
    const [isProofreading, setIsProofreading] = useState(false);
    const [proofreadStatus, setProofreadStatus] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcript]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
                setShowExportMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const countWords = (str: string) => {
        if (!str.trim()) return 0;
        return str.trim().split(/\s+/).length;
    };

    const truncateTextByWords = (str: string, limit: number) => {
        return str.trim().split(/\s+/).slice(0, limit).join(' ');
    };

    const applyFormat = (command: string) => {
        document.execCommand(command, false, undefined);
        editorRef.current?.focus();
    };

    const handleProofread = async () => {
        guideContext.notifyAction('discuss-proofread-button', 'click');
        const currentText = editorRef.current?.innerText;
        if (!currentText || !currentText.trim()) return;

        setIsProofreading(true);
        setProofreadStatus(null);
        try {
            const proofreadResult = await GeminiService.proofreadText(currentText);
            if (editorRef.current) {
                editorRef.current.innerText = proofreadResult.text;
                setEditorContent(proofreadResult.text);
            }
            setProofreadStatus({ message: 'Proofreading complete!', type: 'success' });
        } catch (error) {
            console.error("Proofreading failed:", error);
            setProofreadStatus({ message: 'Proofreading failed.', type: 'error' });
        } finally {
            setIsProofreading(false);
            setTimeout(() => {
                setProofreadStatus(null);
            }, 3000);
        }
    };

    const handleLoadFileClick = () => {
        guideContext.notifyAction('discuss-load-text-button', 'click');
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                let text = e.target?.result as string;
                if (countWords(text) > WORD_LIMIT) {
                    text = truncateTextByWords(text, WORD_LIMIT);
                    alert(`File content is too long and has been truncated to ${WORD_LIMIT} words (approx. 20 single-spaced pages).`);
                }
                if (editorRef.current) {
                    editorRef.current.innerText = text;
                    setEditorContent(text);
                    guideContext.notifyAction('discuss-editor', 'input');
                }
            };
            reader.readAsText(file);
        }
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleLoadAudioClick = () => {
        guideContext.notifyAction('discuss-load-audio-button', 'click');
        audioFileInputRef.current?.click();
    };

    const handleAudioFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
    
        if (audioFileInputRef.current) {
            audioFileInputRef.current.value = "";
        }
    
        const fileSizeLimit = 10 * 1024 * 1024; // 10 MB
        if (file.size > fileSizeLimit) {
            alert('Audio file is too large. Please upload a file under 10 MB (approx. 10 minutes of MP3 audio).');
            return;
        }
    
        setIsTranscribing(true);
        try {
            setTranscriptionStatus('Reading audio file...');
            const base64Audio = await GeminiService.fileToBase64(file);
    
            setTranscriptionStatus('Transcribing audio... this may take a moment.');
            const result = await GeminiService.transcribeAudio(base64Audio, file.type);
            const transcribedText = result.text;
            
            setTranscriptionStatus('Transcription successful! Adding text to editor.');
    
            const currentText = editorRef.current?.innerText || '';
            const combinedText = (currentText.trim() ? currentText + '\n\n' : '') + transcribedText;
            
            let finalText = combinedText;
            if (countWords(combinedText) > WORD_LIMIT) {
                finalText = truncateTextByWords(combinedText, WORD_LIMIT);
                alert(`The transcribed text was too long and has been truncated to fit the ${WORD_LIMIT}-word limit.`);
            }
    
            if (editorRef.current) {
                editorRef.current.innerText = finalText;
            }
            setEditorContent(finalText);
            guideContext.notifyAction('discuss-editor', 'input');
    
        } catch (error) {
            console.error("Audio transcription failed:", error);
            setTranscriptionStatus('Transcription failed. Please check the console for details.');
        } finally {
            setTimeout(() => {
                setIsTranscribing(false);
                setTranscriptionStatus('');
            }, 5000);
        }
    };
    
    const handleExport = (format: 'md' | 'doc' | 'pdf') => {
        const contentHtml = editorRef.current?.innerHTML || '';
        const contentText = editorRef.current?.innerText || '';
        if (!contentText) return;

        setShowExportMenu(false);
        let blob: Blob;
        const filename = `NovaStudio_Content`;

        if (format === 'md') {
            blob = new Blob([contentText], { type: 'text/markdown;charset=utf-8;' });
            downloadBlob(blob, `${filename}.md`);
        } else if (format === 'doc') {
            const html = `<!DOCTYPE html><html><body>${contentHtml}</body></html>`;
            blob = new Blob([html], { type: 'application/msword' });
            downloadBlob(blob, `${filename}.doc`);
        } else if (format === 'pdf') {
            const doc = new jsPDF();
            const splitText = doc.splitTextToSize(contentText, 180);
            doc.text(splitText, 10, 10);
            doc.save(`${filename}.pdf`);
        }
    };
    
    const downloadBlob = (blob: Blob, filename: string) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleTranscriptDownload = (format: 'txt' | 'md' | 'doc') => {
        const conversation = transcript.filter(line => line.type === 'user' || line.type === 'model');
        if (conversation.length === 0) return;

        let content: string;
        let blobType: string;
        let fileExtension = format;

        if (format === 'txt') {
            content = conversation.map(line => `${line.type === 'user' ? 'You' : 'Nova'}: ${line.text}`).join('\n\n');
            blobType = 'text/plain;charset=utf-8;';
        } else if (format === 'md') {
            content = conversation.map(line => `**${line.type === 'user' ? 'You' : 'Nova'}:** ${line.text}`).join('\n\n');
            blobType = 'text/markdown;charset=utf-8;';
        } else { // doc
            const htmlContent = conversation.map(line => `<p><strong>${line.type === 'user' ? 'You' : 'Nova'}:</strong> ${line.text}</p>`).join('');
            content = `<!DOCTYPE html><html><body>${htmlContent}</body></html>`;
            blobType = 'application/msword';
        }

        const blob = new Blob([content], { type: blobType });
        downloadBlob(blob, `NovaStudio_Conversation.${fileExtension}`);
    };


    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        const currentTarget = e.currentTarget;
        let text = currentTarget.innerText;
        const wordCount = countWords(text);

        if (wordCount > WORD_LIMIT) {
            const truncatedText = truncateTextByWords(text, WORD_LIMIT);
            if (truncatedText !== text) {
                const selection = window.getSelection();
                currentTarget.innerText = truncatedText;
                
                const newRange = document.createRange();
                newRange.selectNodeContents(currentTarget);
                newRange.collapse(false); // to end
                selection?.removeAllRanges();
                selection?.addRange(newRange);
                
                text = truncatedText;
            }
        }
        setEditorContent(text);
        guideContext.notifyAction('discuss-editor', 'input');
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        const pastedText = e.clipboardData.getData('text');
        const currentText = editorRef.current?.innerText || '';
        const currentWords = countWords(currentText);
        const remainingWords = WORD_LIMIT - currentWords;

        if (remainingWords <= 0) {
            alert(`Word limit of ${WORD_LIMIT} words has been reached. Cannot paste more text.`);
            return;
        }

        const wordsInPaste = countWords(pastedText);
        let textToInsert = pastedText;

        if (wordsInPaste > remainingWords) {
            textToInsert = truncateTextByWords(pastedText, remainingWords);
            alert(`Pasted content has been truncated to fit the ${WORD_LIMIT}-word limit (approx. 20 single-spaced pages).`);
        }
        
        document.execCommand('insertText', false, textToInsert);
    };

    const handleMessage = (data: { input: string, output: string, isTurnComplete: boolean }) => {
        const { input: currentInput, output: currentOutput, isTurnComplete } = data;
        setTranscript(prev => {
            let nextTranscript = [...prev];
            let changed = false;

            if (currentInput) {
                let lastUserIndex = -1;
                for (let i = nextTranscript.length - 1; i >= 0; i--) {
                    if (nextTranscript[i].type === 'user') {
                        lastUserIndex = i;
                        break;
                    }
                }
                if (lastUserIndex !== -1 && !nextTranscript[lastUserIndex].isFinal) {
                    nextTranscript[lastUserIndex] = { ...nextTranscript[lastUserIndex], text: currentInput };
                } else {
                    nextTranscript.push({ type: 'user', text: currentInput, isFinal: false });
                }
                changed = true;
            }

            if (currentOutput) {
                let lastModelIndex = -1;
                for (let i = nextTranscript.length - 1; i >= 0; i--) {
                    if (nextTranscript[i].type === 'model') {
                        lastModelIndex = i;
                        break;
                    }
                }
                if (lastModelIndex !== -1 && !nextTranscript[lastModelIndex].isFinal) {
                    nextTranscript[lastModelIndex] = { ...nextTranscript[lastModelIndex], text: currentOutput };
                } else {
                    nextTranscript.push({ type: 'model', text: currentOutput, isFinal: false });
                }
                changed = true;
            }

            if (isTurnComplete) {
                return nextTranscript.map(line => ({ ...line, isFinal: true }));
            }

            return changed ? nextTranscript : prev;
        });
    };
    
    const handleConversation = async () => {
        guideContext.notifyAction('discuss-start-convo-button', 'click');
        if (isConversing) {
            sessionRef.current?.close();
            audioStreamRef.current?.getTracks().forEach(track => track.stop());
            sessionRef.current = null;
            audioStreamRef.current = null;
            setIsConversing(false);
            setTranscript(prev => [...prev.map(l => ({...l, isFinal: true})), { type: 'system', text: 'Conversation ended.', isFinal: true }]);
            return;
        }

        const contentToDiscuss = editorRef.current?.innerText.trim();
        if (!contentToDiscuss) {
            alert("Please add some content to the editor before starting a conversation.");
            return;
        }

        setIsConnecting(true);
        setTranscript([]);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audioStreamRef.current = stream;

            const systemInstruction = `You are Nova, a helpful AI assistant. The user wants to discuss the following content with you. Start by greeting the user and asking what specifically about the provided text they'd like to explore or discuss.\n\n---\n\nCONTENT:\n${contentToDiscuss}`;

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
    
    const toolbarButtonClass = `p-1.5 rounded-md hover:bg-white/10 transition-colors`;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-2xl font-bold">Discuss with AI</h3>
                <p className={`${theme.colors.mutedText} mt-1`}>Write, paste, or load content, then start a live conversation with Gemini.</p>
                <p className={`${theme.colors.mutedText} mt-1`}>Paste or load a file that contains 10,000 Words or 20 Pages of Text contents.</p>
                <p className={`${theme.colors.mutedText} mt-1`}>Upload an MP3 Audio file up to 10 minutes long, and 10MB max file size.</p>
            </div>
            
            <div className={`rounded-xl border ${theme.colors.border} bg-black/20 overflow-hidden`}>
                <div className={`flex items-center gap-2 p-2 border-b ${theme.colors.border} flex-wrap`}>
                    <button onClick={() => applyFormat('bold')} title="Bold" className={`${toolbarButtonClass} w-7 h-7 flex items-center justify-center text-sm font-bold`}>B</button>
                    <button onClick={() => applyFormat('italic')} title="Italic" className={`${toolbarButtonClass} w-7 h-7 flex items-center justify-center text-sm italic`}>I</button>
                    <button onClick={() => applyFormat('underline')} title="Underline" className={`${toolbarButtonClass} w-7 h-7 flex items-center justify-center text-sm`}>U</button>
                    <div className="flex-grow"></div>
                    <button id="discuss-proofread-button" onClick={handleProofread} disabled={isProofreading || isTranscribing || !editorContent.trim()} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border} disabled:opacity-50 disabled:cursor-not-allowed`}>
                        {isProofreading ? <LoadingSpinner className="w-4 h-4" /> : <DocumentCheckIcon className="w-4 h-4" />}
                        Proofread
                    </button>
                    {proofreadStatus && (
                        <span className={`text-xs font-medium ${proofreadStatus.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                            {proofreadStatus.message}
                        </span>
                    )}
                    <button id="discuss-load-text-button" onClick={handleLoadFileClick} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border}`}>
                        <FilePlusIcon className="w-4 h-4" /> Load Text File
                    </button>
                    <button id="discuss-load-audio-button" onClick={handleLoadAudioClick} disabled={isTranscribing} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border} disabled:opacity-50 disabled:cursor-not-allowed`}>
                        <MusicalNoteIcon className="w-4 h-4" /> Load Audio File
                    </button>
                    <div className="relative" ref={exportMenuRef}>
                        <button onClick={() => setShowExportMenu(prev => !prev)} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border}`}>
                           <DownloadIcon /> Export As...
                        </button>
                         {showExportMenu && (
                            <div className={`absolute right-0 top-full mt-2 w-32 rounded-md shadow-lg py-1 z-10 ${theme.colors.cardBg} border ${theme.colors.border}`}>
                                <a onClick={() => handleExport('md')} className="cursor-pointer block px-4 py-2 text-sm hover:bg-white/10">Markdown</a>
                                <a onClick={() => handleExport('doc')} className="cursor-pointer block px-4 py-2 text-sm hover:bg-white/10">DOC</a>
                                <a onClick={() => handleExport('pdf')} className="cursor-pointer block px-4 py-2 text-sm hover:bg-white/10">PDF</a>
                            </div>
                        )}
                    </div>
                </div>

                {isTranscribing && (
                    <div className={`flex items-center gap-2 text-sm px-4 py-2 border-b ${theme.colors.border} bg-black/20`}>
                        <LoadingSpinner className="w-4 h-4" /> 
                        <span className={`${theme.colors.mutedText}`}>{transcriptionStatus}</span>
                    </div>
                )}

                <style>{`
                    .editable-div:empty:before {
                        content: attr(data-placeholder);
                        color: ${theme.key.startsWith('white') ? '#6b7280' : '#9ca3af'};
                        pointer-events: none;
                    }
                `}</style>

                <div
                    id="discuss-editor"
                    ref={editorRef}
                    contentEditable
                    onInput={handleInput}
                    onPaste={handlePaste}
                    className={`editable-div p-4 min-h-[200px] max-h-80 overflow-y-auto focus:outline-none`}
                    data-placeholder="Paste or type your content here..."
                ></div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,.md" />
                <input type="file" ref={audioFileInputRef} onChange={handleAudioFileChange} className="hidden" accept=".mp3,audio/mpeg" />
            </div>

            <div className="flex justify-center">
                 <button id="discuss-start-convo-button" onClick={handleConversation} disabled={isConnecting || !editorContent.trim()} className={`px-6 py-3 font-bold rounded-lg transition flex items-center justify-center gap-2 text-lg ${theme.colors.primary} ${theme.colors.primaryText} disabled:opacity-60 hover:scale-105`}>
                    {isConnecting ? <LoadingSpinner /> : <MicIcon isMuted={isConversing} />}
                    {isConnecting ? 'Connecting...' : (isConversing ? 'Stop Conversation' : 'Start Conversation')}
                </button>
            </div>

             {(transcript.length > 0) && (
                <div id="discuss-transcript-container">
                    <div className={`mt-6 p-4 rounded-lg border h-80 overflow-y-auto flex flex-col gap-4 ${theme.colors.border} ${theme.colors.inputBg}`}>
                        {transcript.map((line, index) => (
                            <div key={index} className={`max-w-[85%] rounded-lg p-3 text-sm ${line.type === 'user' ? `self-end ${theme.colors.primary} ${theme.colors.primaryText}` : line.type === 'model' ? `self-start bg-black/20 ${theme.colors.text}` : `self-center text-xs ${theme.colors.mutedText}`}`}>
                                <p className={line.isFinal ? '' : 'opacity-70'}>{line.text}</p>
                            </div>
                        ))}
                        <div ref={transcriptEndRef} />
                    </div>
                     <div className={`mt-4 p-3 rounded-lg border flex flex-col sm:flex-row items-center justify-between gap-3 ${theme.colors.border} bg-black/20`}>
                        <span className="text-sm font-semibold">Download Transcript:</span>
                        <div className="flex flex-wrap gap-2">
                            <button onClick={() => handleTranscriptDownload('txt')} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border}`}>
                                <DownloadIcon className="w-4 h-4" /> Text
                            </button>
                            <button onClick={() => handleTranscriptDownload('md')} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border}`}>
                                <DownloadIcon className="w-4 h-4" /> Markdown
                            </button>
                            <button onClick={() => handleTranscriptDownload('doc')} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border}`}>
                                <DownloadIcon className="w-4 h-4" /> DOC
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const BrainstormModule: React.FC = () => {
    const context = useContext(ThemeContext);
    const guideContext = useContext(InteractiveGuideContext);
    if (!context || !guideContext) return null;
    const { theme } = context;

    const [topic, setTopic] = useState('');
    const [workflowStep, setWorkflowStep] = useState(0); // 0: idle, 1: analyzing, 2: searching, 3: synthesizing, 4: complete
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [originalResult, setOriginalResult] = useState('');
    const [displayResult, setDisplayResult] = useState('');

    const [isActionLoading, setIsActionLoading] = useState<string | null>(null); // 'translate', 'summarize', 'transform'
    const [customTransform, setCustomTransform] = useState('');
    const [showCustomInput, setShowCustomInput] = useState(false);
    const [showTranslateMenu, setShowTranslateMenu] = useState(false);
    const translateMenuRef = useRef<HTMLDivElement>(null);
    const notifiedOnInput = useRef(false);

    const languages = { 'Arabic': 'ar', 'Spanish': 'es', 'French': 'fr', 'German': 'de', 'Chinese (Mandarin)': 'zh-CN', 'Japanese': 'ja', 'Russian': 'ru', 'Portuguese': 'pt', 'Hindi': 'hi', 'Italian': 'it' };
    const transformOptions = ['A Meeting agenda', 'A Blog Article', 'A Short Story', 'A YouTube Content Script'];
    
    const isModified = originalResult !== displayResult;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (translateMenuRef.current && !translateMenuRef.current.contains(event.target as Node)) {
                setShowTranslateMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleStartBrainstorm = async () => {
        if (!topic) return;
        guideContext.notifyAction('brainstorm-start-button', 'click');
        setIsLoading(true);
        setError(null);
        setWorkflowStep(1); // Analyzing
        setOriginalResult('');
        setDisplayResult('');

        try {
            await new Promise(res => setTimeout(res, 1000));
            setWorkflowStep(2); // Searching

            const response = await GeminiService.runBrainstormWorkflow(topic);
            
            await new Promise(res => setTimeout(res, 1500));
            setWorkflowStep(3); // Synthesizing

            await new Promise(res => setTimeout(res, 1000));
            setOriginalResult(response.text);
            setDisplayResult(response.text);
            setWorkflowStep(4); // Complete
        } catch (e) {
            console.error(e);
            setError("An error occurred during brainstorming. Please try again.");
            setWorkflowStep(0);
        } finally {
            setIsLoading(false);
        }
    };
    
    const downloadBlob = (blob: Blob, filename: string) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleBrainstormDownload = (format: 'txt' | 'md' | 'doc' | 'pdf') => {
        if (!displayResult) return;

        const filename = `NovaStudio_Brainstorm`;
        let blob: Blob;

        if (format === 'txt') {
            blob = new Blob([displayResult], { type: 'text/plain;charset=utf-8;' });
            downloadBlob(blob, `${filename}.txt`);
        } else if (format === 'md') {
            blob = new Blob([displayResult], { type: 'text/markdown;charset=utf-8;' });
            downloadBlob(blob, `${filename}.md`);
        } else if (format === 'doc') {
            const html = `<!DOCTYPE html><html><body>${displayResult.replace(/\n/g, '<br/>')}</body></html>`;
            blob = new Blob([html], { type: 'application/msword' });
            downloadBlob(blob, `${filename}.doc`);
        } else if (format === 'pdf') {
            const doc = new jsPDF();
            const splitText = doc.splitTextToSize(displayResult, 180);
            doc.text(splitText, 10, 10);
            doc.save(`${filename}.pdf`);
        }
    };

    const handleTranslate = async (language: string) => {
        setIsActionLoading(`Translating to ${language}...`);
        setShowTranslateMenu(false);
        try {
            const result = await GeminiService.translateText(originalResult, language);
            setDisplayResult(result.text);
        } catch (e) {
            console.error(e);
            setDisplayResult("Error: Could not translate the text.");
        } finally {
            setIsActionLoading(null);
        }
    };

    const handleSummarize = async (percentage: number) => {
        setIsActionLoading(`Summarizing (${percentage}%)...`);
        try {
            const result = await GeminiService.summarizeText(originalResult, percentage);
            setDisplayResult(result.text);
        } catch (e) {
            console.error(e);
            setDisplayResult("Error: Could not summarize the text.");
        } finally {
            setIsActionLoading(null);
        }
    };

    const handleTransform = async (format: string) => {
        if (format === 'Custom') {
            setShowCustomInput(true);
            return;
        }
        setShowCustomInput(false);
        setIsActionLoading(`Transforming to ${format}...`);
        try {
            const result = await GeminiService.transformText(originalResult, format);
            setDisplayResult(result.text);
        } catch (e) {
            console.error(e);
            setDisplayResult("Error: Could not transform the text.");
        } finally {
            setIsActionLoading(null);
        }
    };
    
    const handleCustomTransform = async () => {
        if (!customTransform) return;
        setIsActionLoading('Applying custom transform...');
        try {
            const result = await GeminiService.transformText(originalResult, 'Custom', customTransform);
            setDisplayResult(result.text);
        } catch (e) {
            console.error(e);
            setDisplayResult("Error: Could not perform custom transformation.");
        } finally {
            setIsActionLoading(null);
            setShowCustomInput(false);
            setCustomTransform('');
        }
    };
    
    const handleTopicInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newTopic = e.target.value;
        setTopic(newTopic);
        if (!notifiedOnInput.current && newTopic.length > 20) {
            guideContext.notifyAction('brainstorm-topic-textarea', 'input');
            notifiedOnInput.current = true;
        }
    };

    const WorkflowStepper = ({ step }: { step: number }) => {
        const steps = ['Analyzing Idea', 'Searching for Information', 'Synthesizing Results', 'Brainstorm Complete'];
        return (
            <div className="flex items-center justify-center space-x-4">
                {steps.map((label, index) => {
                    const stepNumber = index + 1;
                    const isActive = step === stepNumber;
                    const isComplete = step > stepNumber;
                    return (
                        <React.Fragment key={label}>
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                                    isComplete ? `${theme.colors.primary} border-purple-500` :
                                    isActive ? `border-purple-500 ring-2 ring-purple-500/50 ${theme.colors.cardBg}` :
                                    `border-gray-600 ${theme.colors.cardBg}`
                                }`}>
                                    {isComplete ? '✓' : isActive ? <LoadingSpinner className="w-4 h-4"/> : stepNumber}
                                </div>
                                <span className={`text-xs mt-2 ${isActive || isComplete ? theme.colors.text : theme.colors.mutedText}`}>{label}</span>
                            </div>
                            {index < steps.length - 1 && <div className={`flex-1 h-0.5 rounded ${isComplete ? theme.colors.primary.split(' ')[0] : 'bg-gray-600'}`}></div>}
                        </React.Fragment>
                    );
                })}
            </div>
        );
    };

    const actionButtonClass = `px-3 py-1.5 text-xs font-semibold rounded-md transition-colors hover:bg-white/10 border ${theme.colors.border} disabled:opacity-50 disabled:cursor-not-allowed`;
    const downloadButtonClass = `${actionButtonClass} flex items-center gap-2`;

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-2xl font-bold">Brainstorm (Fly Mode)</h3>
                <p className={`${theme.colors.mutedText} mt-1`}>Start a new brainstorming session. Gemini will analyze your idea, research if needed, and generate content.</p>
            </div>
            
            <div className="space-y-4">
                <textarea 
                    id="brainstorm-topic-textarea"
                    value={topic} 
                    onChange={handleTopicInput} 
                    rows={3} 
                    placeholder="e.g., A marketing campaign for a new sustainable coffee brand..." 
                    className={`w-full p-3 rounded-lg border transition-all duration-200 ${theme.colors.border} ${theme.colors.inputBg} ${theme.colors.inputText} focus:ring-2 focus:ring-purple-500 focus:border-purple-500`}
                    disabled={isLoading}
                />
                <button 
                    id="brainstorm-start-button"
                    onClick={handleStartBrainstorm} 
                    disabled={isLoading || !topic} 
                    className={`w-full py-3 font-bold rounded-lg transition duration-200 flex items-center justify-center gap-2 ${theme.colors.primary} ${theme.colors.primaryText} disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                    {isLoading ? <LoadingSpinner /> : 'Start Brainstorming'}
                </button>
            </div>

            {isLoading && (
                <div className={`mt-6 p-6 rounded-lg border ${theme.colors.border} bg-black/20`}>
                    <WorkflowStepper step={workflowStep} />
                </div>
            )}
            
            {error && <p className="text-red-500 text-center">{error}</p>}
            
            {workflowStep === 4 && (
                <div className="space-y-6">
                    <div id="brainstorm-result-card" className={`p-6 rounded-lg border ${theme.colors.border} bg-black/20`}>
                         <h4 className="text-xl font-bold mb-4">Brainstorm Result</h4>
                         <div className={`prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-white prose-strong:text-white whitespace-pre-wrap`}>
                             {isActionLoading ? (
                                <div className="flex items-center gap-3"><LoadingSpinner /> {isActionLoading}</div>
                             ) : displayResult}
                         </div>
                    </div>
                    
                    <div id="brainstorm-actions-panel" className={`p-4 rounded-lg border ${theme.colors.border} bg-black/20 space-y-4`}>
                        <div className="flex items-center justify-between">
                            <h5 className="font-semibold">Actions</h5>
                             <button 
                                onClick={() => setDisplayResult(originalResult)} 
                                className={actionButtonClass} 
                                disabled={!isModified}
                                title="Reverts the text to the original brainstorm result after modifications."
                             >Reset</button>
                        </div>
                       
                        {/* Download */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium mr-2">Download as:</span>
                            <button onClick={() => handleBrainstormDownload('txt')} className={downloadButtonClass}><DownloadIcon /> Text</button>
                            <button onClick={() => handleBrainstormDownload('md')} className={downloadButtonClass}><DownloadIcon /> Markdown</button>
                            <button onClick={() => handleBrainstormDownload('doc')} className={downloadButtonClass}><DownloadIcon /> DOC</button>
                            <button onClick={() => handleBrainstormDownload('pdf')} className={downloadButtonClass}><DownloadIcon /> PDF</button>
                        </div>

                        <div className={`border-t ${theme.colors.border}`}></div>

                        {/* Translate */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium mr-2">Translate to:</span>
                            <div className="relative" ref={translateMenuRef}>
                                <button onClick={() => setShowTranslateMenu(p => !p)} className={actionButtonClass}>Select Language...</button>
                                {showTranslateMenu && (
                                     <div className={`absolute bottom-full mb-2 w-48 rounded-md shadow-lg py-1 z-10 ${theme.colors.cardBg} border ${theme.colors.border}`}>
                                        {Object.entries(languages).map(([name, code]) => (
                                            <a key={code} onClick={() => handleTranslate(name)} className="cursor-pointer block px-4 py-2 text-sm hover:bg-white/10">{name}</a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={`border-t ${theme.colors.border}`}></div>

                        {/* Summarize */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium mr-2">Summarize:</span>
                            {[25, 50, 75].map(p => (
                                <button key={p} onClick={() => handleSummarize(p)} className={actionButtonClass}>{p}% Reduction</button>
                            ))}
                        </div>

                        <div className={`border-t ${theme.colors.border}`}></div>

                        {/* Transform */}
                         <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium mr-2">Transform to:</span>
                            {transformOptions.map(opt => (
                                <button key={opt} onClick={() => handleTransform(opt)} className={actionButtonClass}>{opt}</button>
                            ))}
                             <button onClick={() => handleTransform('Custom')} className={actionButtonClass}>Custom</button>
                        </div>
                        {showCustomInput && (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={customTransform}
                                    onChange={e => setCustomTransform(e.target.value)}
                                    placeholder="e.g., a tweet thread"
                                    className={`flex-grow p-2 rounded-lg border transition-all duration-200 ${theme.colors.border} ${theme.colors.inputBg} ${theme.colors.inputText} focus:ring-2 focus:ring-purple-500 focus:border-purple-500`}
                                />
                                <button onClick={handleCustomTransform} className={actionButtonClass}>Apply</button>
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    );
};

const DashboardPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('trend');
    const themeContext = useContext(ThemeContext);
    const guideContext = useContext(InteractiveGuideContext);
    const navigate = useNavigate();

    if (!themeContext || !guideContext) return null;
    const { theme } = themeContext;

    const handleTabChange = (tabId: Tab) => {
        setActiveTab(tabId);
        guideContext.transitionToModule(tabId);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'trend':
                return <TrendModule />;
            case 'discuss':
                return <DiscussAIModule />;
            case 'brainstorm':
                return <BrainstormModule />;
            default:
                return null;
        }
    };

    const tabs: { id: Tab; label: string }[] = [
        { id: 'trend', label: 'Trend Module' },
        { id: 'discuss', label: 'Discuss with AI' },
        { id: 'brainstorm', label: 'Brainstorm (Fly Mode)' },
    ];

    return (
        <div className="flex flex-col min-h-screen font-sans">
            <Header />
            <main className="flex-grow container mx-auto p-4 sm:p-6 md:p-8">
                 <button 
                    onClick={() => navigate('/')} 
                    className={`flex items-center gap-2 mb-6 px-3 py-1.5 text-sm font-semibold rounded-md border transition-colors ${theme.colors.border} hover:bg-white/10`}
                >
                    <ArrowLeftIcon className="w-5 h-5" />
                    <span>Back to Home</span>
                </button>
                <div className={`mb-6 border-b ${theme.colors.border}`}>
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {tabs.map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)} 
                                className={`relative px-1 py-4 text-base font-medium transition-colors duration-200 whitespace-nowrap focus:outline-none ${activeTab === tab.id ? theme.colors.text : `${theme.colors.mutedText} hover:${theme.colors.text}`}`}
                            >
                                {activeTab === tab.id && <span className={`absolute inset-x-0 bottom-0 h-0.5 ${theme.colors.primary.split(' ')[0]}`}></span>}
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className={`p-6 sm:p-8 rounded-2xl ${theme.colors.cardBg} ${theme.colors.border} border`}>
                    {renderContent()}
                </div>
            </main>
        </div>
    );
};

export default DashboardPage;