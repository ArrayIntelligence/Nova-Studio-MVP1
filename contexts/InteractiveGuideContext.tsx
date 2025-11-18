import React, { createContext, useState, ReactNode, useContext, useEffect, useRef } from 'react';
import * as GeminiService from '../services/geminiService';

// Define the structure for each guide step
interface GuideStep {
    id: string;
    text: string;
    targetElementId?: string; // The ID of the element to highlight
    awaits?: 'change' | 'input' | 'click' | 'none'; // What user action to wait for
}

// Define the guide content
const guideContent: Record<string, GuideStep[]> = {
    trend: [
        {
            id: 'welcome',
            text: `Greetings welcome to Nova Studio, my name is Nova, and I will guide you on how to use our Ai Powered productivity studio. We developed this platform after we discovered that three major things are needed to be on the cutting edge of productivity for individuals, businesses, professionals and influencers. First, it’s Trend discovery, analysis, and intelligent sentiment extraction. Secondly, you need a companion or a buddy if you will, that you can discuss all these Trends and extracted intelligence with using Natural Language, specifically Conversational AI. Thirdly, you need an intelligent, context aware assistant that you can brainstorm new or fine-tune existing ideas, thoughts and contents with. This is where Nova Studio comes-in. Using the advanced, intelligent, and dynamic features of the family of Gemini AI Models you can: 1. Bring your creative ideas to life. 2. Enjoy interactive discussions using human like, responsive Conversational AI. 3. Are you a student, doctor, content creator, CEO, athlete, Parent, researcher or Journalist? You could even be all, for we got you covered. 4. With Nova Studio, you can express different parts of your creativity using the AI-powered generative features of the Gemini 2.5 family of AI Models. 5. Get from Zero to 100 using our easy-breezy assistant named “Brainstorm Fly Mode”. This is Nova Studio, we shine the light, so you find and see where you want to go. Nova Studio... Go anywhere you want. We are starting with the First Module which is the Trend module, so please click the next button to proceed.`,
            awaits: 'none',
        },
        {
            id: 'module-load-and-intro',
            text: "Welcome to the Trend Module. Here, you can discover, analyze, and extract intelligence from current trends. To begin, please select a task from the dropdown menu.",
            targetElementId: 'trend-task-select',
            awaits: 'change',
        },
        {
            id: 'enter-prompt',
            text: "Excellent choice. Now, type a prompt related to your selected task. For example, 'What are the latest advancements in AI?' You can also upload an image to make your prompt multimodal.",
            targetElementId: 'trend-prompt-textarea',
            awaits: 'input',
        },
        {
            id: 'generate',
            text: "All set. Now, click the 'Generate' button and let Gemini find the latest information for you.",
            targetElementId: 'trend-generate-button',
            awaits: 'click',
        },
        {
            id: 'results',
            text: "Great work! Your results are ready. You can explore the generated content, check the sources, and use the download options.",
            targetElementId: 'trend-result-card',
            awaits: 'none',
        },
        {
            id: 'discuss-cta',
            text: "To dive deeper into this topic, click the 'Discuss with Gemini AI' button to start a live voice conversation with me. This will take you to a dedicated discussion page.",
            targetElementId: 'trend-discuss-button',
            awaits: 'click',
        },
    ],
    discuss: [
         {
            id: 'discuss-dashboard-welcome',
            text: "This is the 'Discuss with AI' module. It's a powerful workspace for content creation. You can write, paste, or load text and even transcribe audio files right here in this editor.",
            targetElementId: 'discuss-editor',
            awaits: 'input',
        },
        {
            id: 'discuss-dashboard-load',
            text: "Great! You can also load content from your computer. Use these buttons to load a text file or transcribe an audio file directly into the editor.",
            targetElementId: 'discuss-load-text-button',
            awaits: 'none',
        },
        {
            id: 'discuss-dashboard-proofread',
            text: "Once you have some text, you can ask Gemini to proofread it for any errors by clicking this button.",
            targetElementId: 'discuss-proofread-button',
            awaits: 'click',
        },
        {
            id: 'discuss-dashboard-start-convo',
            text: "Ready to talk it over? Click 'Start Conversation' to begin a live voice chat with me about the content in the editor. I can help you refine it, brainstorm ideas, or answer questions.",
            targetElementId: 'discuss-start-convo-button',
            awaits: 'click',
        },
        {
            id: 'discuss-dashboard-transcript',
            text: "Our conversation will appear here in real-time. When we're done, you can download the entire transcript.",
            targetElementId: 'discuss-transcript-container',
            awaits: 'none',
        },
    ],
    brainstorm: [
        {
            id: 'brainstorm-welcome',
            text: "Welcome to 'Brainstorm (Fly Mode)'! This is your creative launchpad. Just give me a topic, and I'll perform a multi-step analysis and research process to generate a detailed brainstorm for you.",
            targetElementId: 'brainstorm-topic-textarea',
            awaits: 'input',
        },
        {
            id: 'brainstorm-start',
            text: "Perfect. Now, click 'Start Brainstorming' to kick off the workflow. I'll analyze your idea, search for information, and synthesize the results.",
            targetElementId: 'brainstorm-start-button',
            awaits: 'click',
        },
        {
            id: 'brainstorm-results',
            text: "And here we are! The brainstorm is complete. Take a look at the generated content.",
            targetElementId: 'brainstorm-result-card',
            awaits: 'none',
        },
        {
            id: 'brainstorm-actions',
            text: "Now for the fun part. You can use these powerful action buttons to instantly modify your result. You can download it, translate it, summarize it, or even transform it into a completely different format like a blog post or meeting agenda.",
            targetElementId: 'brainstorm-actions-panel',
            awaits: 'none',
        }
    ],
    discussPage: [
        {
            id: 'discuss-page-welcome',
            text: "Welcome to our dedicated Discussion page! On your left, you can see the original content we're going to talk about.",
            targetElementId: 'discussion-content-panel',
            awaits: 'none',
        },
        {
            id: 'discuss-page-start',
            text: "Ready to chat? Click the 'Start' button to begin our conversation. You may need to grant microphone access if prompted. When you're finished, simply say that's all for now, then click the 'Stop' button to end the session.",
            targetElementId: 'discussion-start-button',
            awaits: 'click',
        },
        {
            id: 'discuss-page-in-progress',
            text: "Excellent, our session is live! Just start speaking, and I'll respond. As we talk, our conversation will appear here in the transcript panel. Remember to click 'Stop' when you're done.",
            targetElementId: 'discussion-transcript-panel',
            awaits: 'none',
        },
        {
            id: 'discuss-page-complete',
            text: "That was a great chat! You can now download our full conversation as a document using the download button.",
            targetElementId: 'discussion-download-doc',
            awaits: 'none',
        },
    ],
};

const moduleOrder = ['trend', 'discuss', 'brainstorm', 'discussPage'];
const moduleNames: Record<string, string> = {
    trend: "Trend Module",
    discuss: "Discuss with AI",
    brainstorm: "Brainstorm (Fly Mode)",
    discussPage: "Discussion Page (Live)"
};

interface InteractiveGuideState {
    isGuideOpen: boolean;
    isGuideActive: boolean; // playing vs paused
    isLoadingSpeech: boolean;
    currentModuleKey: string;
    currentStepIndex: number;
    currentStep: GuideStep | null;
    moduleOrder: string[];
    moduleNames: Record<string, string>;
    
    openGuide: () => void;
    closeGuide: () => void;
    togglePlayPause: () => void;
    
    nextStep: () => void;
    prevStep: () => void;
    
    transitionToModule: (moduleKey: string) => void;
    notifyAction: (elementId: string, actionType: 'change' | 'input' | 'click') => void;
}

export const InteractiveGuideContext = createContext<InteractiveGuideState | undefined>(undefined);

export const InteractiveGuideProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [isGuideOpen, setIsGuideOpen] = useState(false);
    const [isGuideActive, setIsGuideActive] = useState(false);
    const [isLoadingSpeech, setIsLoadingSpeech] = useState(false);
    const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    const isClosedRef = useRef(true);
    const audioContextRef = useRef<AudioContext | null>(null);
    const audioQueueRef = useRef<string[]>([]);
    const isPlayingRef = useRef(false);

    const currentModuleKey = moduleOrder[currentModuleIndex];
    const currentStep = guideContent[currentModuleKey]?.[currentStepIndex] || null;

    const playNextInQueue = async () => {
        if (isPlayingRef.current || audioQueueRef.current.length === 0) {
            setIsLoadingSpeech(false);
            return;
        }
         if (isClosedRef.current) {
            audioQueueRef.current = [];
            setIsLoadingSpeech(false);
            return;
        }
        isPlayingRef.current = true;
        setIsLoadingSpeech(false);
        const base64Audio = audioQueueRef.current.shift();
        if (base64Audio) {
            await GeminiService.playAudio(base64Audio, audioContextRef);
        }
        isPlayingRef.current = false;
        playNextInQueue();
    };
    
    const speak = async (text: string) => {
        if (!isGuideActive || isClosedRef.current) return;
    
        // This function splits a long text into smaller, sentence-aware chunks
        // suitable for a text-to-speech API, avoiding character limits.
        const splitTextIntoChunks = (text: string, maxLength = 300): string[] => {
            const sentences = text.match(/[^.!?\n]+[.!?\n]*/g) || [];
            if (sentences.length === 0 && text.trim()) return [text.trim()];
    
            const chunks: string[] = [];
            let currentChunk = "";
    
            for (const sentence of sentences) {
                const trimmedSentence = sentence.trim();
                if (!trimmedSentence) continue;
    
                if ((currentChunk + ' ' + trimmedSentence).length > maxLength && currentChunk) {
                    chunks.push(currentChunk);
                    currentChunk = trimmedSentence;
                } else {
                    currentChunk = currentChunk ? `${currentChunk} ${trimmedSentence}` : trimmedSentence;
                }
            }
            if (currentChunk) {
                chunks.push(currentChunk);
            }
            return chunks;
        };
    
        const textChunks = splitTextIntoChunks(text);
        if (textChunks.length === 0) return;
    
        setIsLoadingSpeech(true);
        try {
            for (const chunk of textChunks) {
                if (isClosedRef.current) {
                    audioQueueRef.current = [];
                    break;
                }
                const base64Audio = await GeminiService.generateSpeech(chunk);
                 if (isClosedRef.current) { // Check again after await
                    audioQueueRef.current = [];
                    break;
                }
                audioQueueRef.current.push(base64Audio);
                playNextInQueue(); // Start playing as soon as the first chunk is ready
            }
        } catch (error) {
            console.error("Speech generation failed:", error);
            audioQueueRef.current = []; // Clear queue on error
            setIsLoadingSpeech(false); // Reset loading state on error
        }
    };
    
    useEffect(() => {
        if (isGuideOpen && currentStep && isGuideActive) {
            speak(currentStep.text);
        }
    }, [isGuideOpen, currentStep?.id, isGuideActive]);


    const openGuide = () => {
        isClosedRef.current = false;
        setIsGuideOpen(true);
        setIsGuideActive(true);
        setCurrentModuleIndex(0);
        setCurrentStepIndex(0);
    };

    const closeGuide = () => {
        isClosedRef.current = true;
        setIsGuideOpen(false);
        setIsGuideActive(false);
        audioQueueRef.current = [];
        isPlayingRef.current = false;
        audioContextRef.current?.close().then(() => audioContextRef.current = null);
    };
    
    const togglePlayPause = () => {
        setIsGuideActive(prev => !prev);
    };

    const advanceStep = (direction: 1 | -1) => {
        const newStepIndex = currentStepIndex + direction;
        const currentModuleSteps = guideContent[currentModuleKey];

        if (newStepIndex >= 0 && newStepIndex < currentModuleSteps.length) {
            setCurrentStepIndex(newStepIndex);
        }
    };

    const nextStep = () => advanceStep(1);
    const prevStep = () => advanceStep(-1);

    const transitionToModule = (moduleKey: string) => {
        if (!isGuideOpen) return;
        const newModuleIndex = moduleOrder.indexOf(moduleKey);
        if (newModuleIndex > -1) {
            setCurrentModuleIndex(newModuleIndex);
            setCurrentStepIndex(0);
        }
    };

    const notifyAction = (elementId: string, actionType: 'change' | 'input' | 'click') => {
        if (!isGuideOpen || !currentStep || !isGuideActive) return;
        
        if (currentStep.targetElementId === elementId && currentStep.awaits === actionType) {
            setTimeout(() => {
                nextStep();
            }, 500);
        }
    };

    const value = {
        isGuideOpen,
        isGuideActive,
        isLoadingSpeech,
        currentModuleKey,
        currentStepIndex,
        currentStep,
        moduleOrder,
        moduleNames,
        openGuide,
        closeGuide,
        togglePlayPause,
        nextStep,
        prevStep,
        transitionToModule,
        notifyAction,
    };

    return (
        <InteractiveGuideContext.Provider value={value}>
            {children}
        </InteractiveGuideContext.Provider>
    );
};