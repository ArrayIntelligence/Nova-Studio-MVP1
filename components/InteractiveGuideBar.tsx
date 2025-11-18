import React, { useState, useRef, useEffect, useContext } from 'react';
import ChevronLeftIcon from './icons/ChevronLeftIcon';
import ChevronRightIcon from './icons/ChevronRightIcon';
import PauseIcon from './icons/PauseIcon';
import PlayIcon from './icons/PlayIcon';
import CloseIcon from './icons/CloseIcon';
import { InteractiveGuideContext } from '../contexts/InteractiveGuideContext';

const InteractiveGuideBar: React.FC = () => {
    const guideContext = useContext(InteractiveGuideContext);
    const [showCloseConfirm, setShowCloseConfirm] = useState(false);

    const barRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: window.innerWidth / 2 - 160, y: window.innerHeight - 250 });
    const [isDragging, setIsDragging] = useState(false);
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    useEffect(() => {
        if (!guideContext?.isGuideOpen) return;

        let currentTarget: HTMLElement | null = null;
        const targetId = guideContext.currentStep?.targetElementId;
        if (targetId) {
            currentTarget = document.getElementById(targetId);
            if (currentTarget) {
                currentTarget.classList.add('guide-highlight');
            }
        }
        
        return () => {
             if (currentTarget) {
                currentTarget.classList.remove('guide-highlight');
            }
        };
    }, [guideContext?.isGuideOpen, guideContext?.currentStep]);


    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            setPosition({
                x: e.clientX - offset.x,
                y: e.clientY - offset.y,
            });
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, offset]);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (barRef.current) {
            if ((e.target as HTMLElement).closest('button, select')) {
                return;
            }
            setIsDragging(true);
            setOffset({
                x: e.clientX - barRef.current.getBoundingClientRect().left,
                y: e.clientY - barRef.current.getBoundingClientRect().top,
            });
        }
    };

    if (!guideContext || !guideContext.isGuideOpen) return null;
    
    const { 
        isGuideActive, isLoadingSpeech, currentStep, currentModuleKey,
        closeGuide, togglePlayPause, nextStep, prevStep,
        transitionToModule, moduleOrder, moduleNames 
    } = guideContext;

    const handleModuleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        transitionToModule(e.target.value);
    };

    return (
        <>
             <style>{`
                .guide-highlight {
                    outline: 2px solid #a3e635; /* lime-400 */
                    box-shadow: 0 0 15px #a3e635;
                    border-radius: 0.5rem;
                    transition: all 0.3s ease-in-out;
                    z-index: 99;
                    position: relative;
                }
            `}</style>
            <div
                ref={barRef}
                className="fixed top-0 left-0 z-[100] cursor-move"
                style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
                onMouseDown={handleMouseDown}
            >
                <div className={`
                    relative flex flex-col items-stretch gap-2 p-3 rounded-2xl shadow-2xl w-80
                    bg-zinc-800/90 backdrop-blur-md border border-white/10
                    text-white
                `}>
                    <button
                        onClick={() => setShowCloseConfirm(true)}
                        className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/20 transition-colors z-10 cursor-pointer"
                        aria-label="Close interactive guide"
                    >
                        <CloseIcon className="w-4 h-4" />
                    </button>

                    <div className="flex items-center justify-center relative h-10">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2">
                            <span className="relative flex h-3.5 w-3.5">
                                {isGuideActive && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>}
                                <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${isGuideActive ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                            </span>
                        </div>
                        
                        <div className="flex items-center gap-3 p-1 rounded-full bg-black/40">
                             <button onClick={prevStep} className="px-3 py-2 text-sm font-semibold rounded-full hover:bg-white/10 transition-colors cursor-pointer" aria-label="Previous step">
                                &lt; Back
                            </button>
                            <button 
                                onClick={togglePlayPause} 
                                className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer" 
                                aria-label={isGuideActive ? "Pause guide" : "Play guide"}
                            >
                                {isGuideActive ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
                            </button>
                            <button onClick={nextStep} className="px-3 py-2 text-sm font-semibold rounded-full hover:bg-white/10 transition-colors cursor-pointer" aria-label="Next step">
                                Next &gt;
                            </button>
                        </div>
                    </div>

                    <div className="w-full h-px bg-white/20"></div>

                    <div className='px-2 py-1 text-center min-h-[120px] max-h-48 overflow-y-auto'>
                        {isLoadingSpeech ? (
                            <div className="flex justify-center items-center h-full">
                                <p className="text-gray-300 animate-pulse">Working...</p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-200">{currentStep?.text}</p>
                        )}
                    </div>
                     <div className="w-full h-px bg-white/20"></div>

                    <div className="flex flex-col items-center gap-2 w-full px-2">
                        <label htmlFor="guide-module-select" className="text-xs text-gray-400">Move to:</label>
                        <select
                            id="guide-module-select"
                            value={currentModuleKey}
                            onChange={handleModuleChange}
                            className="w-full p-2 text-sm rounded-lg bg-zinc-700 text-gray-200 border border-zinc-600 focus:ring-1 focus:ring-lime-400 focus:outline-none cursor-pointer"
                        >
                            {moduleOrder.map(key => (
                                <option key={key} value={key} disabled={key === currentModuleKey}>
                                    {moduleNames[key]}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>
            
            {showCloseConfirm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[101]">
                    <div className="bg-zinc-800 border border-white/10 rounded-lg shadow-xl p-6 w-full max-w-sm mx-4">
                        <h3 className="text-lg font-semibold text-white">Confirm Close</h3>
                        <p className="mt-2 text-sm text-gray-300">
                            Are you sure you want to close the Interactive Guide?
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setShowCloseConfirm(false)}
                                className="px-4 py-2 text-sm font-medium rounded-md bg-zinc-700 text-gray-200 hover:bg-zinc-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    setShowCloseConfirm(false);
                                    closeGuide();
                                }}
                                className="px-4 py-2 text-sm font-medium rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
                            >
                                Close Guide
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default InteractiveGuideBar;