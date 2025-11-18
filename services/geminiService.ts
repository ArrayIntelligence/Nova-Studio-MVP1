import { GoogleGenAI, Modality, Blob, LiveServerMessage } from "@google/genai";
import { MutableRefObject } from 'react';

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY! });

// --- Audio Utility Functions ---

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const playAudio = async (base64Audio: string, audioContextRef: MutableRefObject<AudioContext | null>) => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const audioContext = audioContextRef.current;

    const audioBytes = decode(base64Audio);
    // This assumes PCM16 audio, which is what the TTS returns.
    const dataInt16 = new Int16Array(audioBytes.buffer);
    const frameCount = dataInt16.length / 1; // 1 channel
    const buffer = audioContext.createBuffer(1, frameCount, 24000);
    const channelData = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i] / 32768.0;
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    
    return new Promise<void>(resolve => {
        source.onended = () => resolve();
        source.start();
    });
};

function createBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// --- File Utility ---

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

// --- Gemini API Services ---

export const generateFilename = async (text: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = `Generate a short, filename-safe title (3-5 words, lowercase, underscores for spaces) for the following text:\n\n---\n\n${text.substring(0, 500)}`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    // Sanitize the filename
    return response.text
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '') || 'untitled';
  } catch (error) {
    console.error('Error generating filename:', error);
    return 'untitled_result';
  }
};


export const generateWithSearch = async (prompt: string, image?: File) => {
  if (!prompt) throw new Error("Prompt is required.");
  const ai = getAiClient();

  const contents: any = { parts: [{ text: prompt }] };

  if (image) {
    const base64Data = await fileToBase64(image);
    contents.parts.unshift({
      inlineData: {
        mimeType: image.type,
        data: base64Data,
      },
    });
  }
  
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  return {
    text: response.text,
    citations: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
  };
};

export const runBrainstormWorkflow = async (topic: string) => {
  if (!topic) throw new Error("Topic is required.");
  const ai = getAiClient();
  const prompt = `You are an expert brainstormer. Your task is to provide a detailed, creative, and comprehensive brainstorm on the following topic. Use your internal knowledge and supplement it with real-time search results to ensure your response is current and well-informed. Present the final result in clear, well-structured markdown.\n\nTOPIC: "${topic}"`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-pro",
    contents: { parts: [{ text: prompt }] },
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  return { text: response.text };
};

export const translateText = async (text: string, language: string) => {
    const ai = getAiClient();
    const prompt = `Translate the following text into ${language}. Only return the translated text, without any introductory phrases or explanations.\n\n---\n\n${text}`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return { text: response.text };
};

export const summarizeText = async (text: string, reductionPercentage: number) => {
    const ai = getAiClient();
    const targetLength = 100 - reductionPercentage;
    const prompt = `Summarize the following text to approximately ${targetLength}% of its original length. Maintain the key points and core message. Only return the summarized text.\n\n---\n\n${text}`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return { text: response.text };
};

export const transformText = async (text: string, format: string, customInstruction?: string) => {
    const ai = getAiClient();
    let prompt: string;
    if (format === 'Custom' && customInstruction) {
        prompt = `Transform the following text based on this instruction: "${customInstruction}". Only return the transformed content.\n\n---\n\n${text}`;
    } else {
        prompt = `Transform the following text into a ${format}. Only return the transformed content, formatted appropriately for its new structure.\n\n---\n\n${text}`;
    }
     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return { text: response.text };
};

export const proofreadText = async (text: string) => {
    if (!text) return { text: '' };
    const ai = getAiClient();
    const prompt = `Proofread the following text for any spelling mistakes, grammatical errors, and typos. Only return the corrected text, without any additional comments, headings, or explanations.\n\n---\n\n${text}`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return { text: response.text };
};

export const generateSpeech = async (text: string) => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
      },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received.");
  return base64Audio;
};

export const transcribeAudio = async (audioBase64: string, mimeType: string) => {
    const ai = getAiClient();
    const audioPart = {
        inlineData: {
            mimeType: mimeType,
            data: audioBase64
        }
    };
    const textPart = { text: "Transcribe this audio file precisely." };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [audioPart, textPart] }
    });

    return { text: response.text };
};

export const connectLive = async (
    stream: MediaStream, 
    onMessageCallback: (data: {
        input: string;
        output: string;
        isTurnComplete: boolean;
        audioChunk: string | null;
    }) => void,
    systemInstruction?: string
) => {
    const ai = getAiClient();
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputNode = outputAudioContext.createGain();
    outputNode.connect(outputAudioContext.destination);

    let nextStartTime = 0;
    let currentInputTranscription = '';
    let currentOutputTranscription = '';

    const defaultSystemInstruction = 'You are Nova, a friendly and helpful AI assistant from Nova Studio. Introduce yourself briefly and ask how you can help with one of the trend module tasks: discussing current events, citing news, fact-checking, or research.';

    const sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: () => {
          const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
          const source = inputAudioContext.createMediaStreamSource(stream);
          const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
          scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
            const pcmBlob = createBlob(inputData);
            sessionPromise.then((session) => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(scriptProcessor);
          scriptProcessor.connect(inputAudioContext.destination);
        },
        onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.outputTranscription) {
                currentOutputTranscription += message.serverContent.outputTranscription.text;
            }
            if (message.serverContent?.inputTranscription) {
                currentInputTranscription += message.serverContent.inputTranscription.text;
            }

            const isTurnComplete = !!message.serverContent?.turnComplete;
            const base64EncodedAudioString = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data || null;

            onMessageCallback({
                input: currentInputTranscription,
                output: currentOutputTranscription,
                isTurnComplete,
                audioChunk: base64EncodedAudioString,
            });

            if (isTurnComplete) {
                currentInputTranscription = '';
                currentOutputTranscription = '';
            }
            
            if (base64EncodedAudioString) {
                nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                const audioBuffer = await decodeAudioData(decode(base64EncodedAudioString), outputAudioContext, 24000, 1);
                const source = outputAudioContext.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                source.start(nextStartTime);
                nextStartTime += audioBuffer.duration;
            }
        },
        onerror: (e: ErrorEvent) => {
          console.error('Live API Error:', e);
        },
        onclose: (e: CloseEvent) => {
          console.log('Live API connection closed.');
          outputAudioContext.close();
        },
      },
      config: {
        responseModalities: [Modality.AUDIO],
        outputAudioTranscription: {},
        inputAudioTranscription: {},
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: systemInstruction || defaultSystemInstruction,
      },
    });

    const session = await sessionPromise;
    return { session };
};