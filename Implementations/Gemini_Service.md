# Gemini Service

**File:** `services/geminiService.ts`

## Purpose

The `geminiService` module is the sole point of interaction between the Nova Studio frontend application and the Google Gemini API. It encapsulates all API calls, model configurations, and data transformations, providing a clean, reusable interface for the UI components. This centralization makes it easy to manage API keys, update model versions, and handle API-related logic in one place.

## Core Functions

The service exports a collection of asynchronous functions, each tailored for a specific task.

---

### Text & Multimodal Generation

#### `generateWithSearch(prompt: string, image?: File)`

-   **Purpose**: Powers the Trend Module.
-   **Model**: `gemini-2.5-flash`
-   **Configuration**:
    -   Accepts a text prompt and an optional image file for multimodal queries.
    -   Configured with `tools: [{ googleSearch: {} }]` to ground the model's responses in real-time information from Google Search.
-   **Returns**: An object containing the model's text response and an array of `groundingChunks` (citations).

#### `runBrainstormWorkflow(topic: string)`

-   **Purpose**: Powers the Brainstorm Module's core generation.
-   **Model**: `gemini-2.5-pro`
-   **Configuration**:
    -   Uses a more powerful model for higher-quality, creative, and comprehensive content generation.
    -   Also configured with `tools: [{ googleSearch: {} }]` to ensure the brainstormed content is well-researched.
-   **Returns**: The generated text.

---

### Text Manipulation & Utilities

These functions are primarily used by the Brainstorm and Discuss AI modules for content refinement. They all use the fast and efficient **`gemini-2.5-flash`** model.

-   **`translateText(text: string, language: string)`**: Translates text to a specified language.
-   **`summarizeText(text: string, reductionPercentage: number)`**: Summarizes text to a target percentage of its original length.
-   **`transformText(text: string, format: string, customInstruction?: string)`**: Repurposes text into a different format (e.g., meeting agenda, blog post).
-   **`proofreadText(text: string)`**: Corrects spelling, grammar, and typos.
-   **`generateFilename(text: string)`**: Generates a short, file-safe title for a given block of text.

---

### Audio Services

#### `generateSpeech(text: string)`

-   **Purpose**: Used in the Trend Module to convert the result to audio (WAV download).
-   **Model**: `gemini-2.5-flash-preview-tts`
-   **Configuration**:
    -   Configured with `responseModalities: [Modality.AUDIO]`.
    -   Uses the 'Kore' prebuilt voice.
-   **Returns**: A Base64-encoded string of the raw audio data.

#### `transcribeAudio(audioBase64: string, mimeType: string)`

-   **Purpose**: Used in the Discuss AI Module to transcribe uploaded audio files.
-   **Model**: `gemini-2.5-flash`
-   **Configuration**: Takes the audio data and a text prompt instructing the model to transcribe it.
-   **Returns**: The transcribed text.

---

### Live Conversation

#### `connectLive(...)`

-   **Purpose**: The engine for all real-time voice conversations in the Discuss with AI Module and the Discussion Page.
-   **Model**: `gemini-2.5-flash-native-audio-preview-09-2025`
-   **Configuration**:
    -   `responseModalities: [Modality.AUDIO]`
    -   `outputAudioTranscription: {}` and `inputAudioTranscription: {}` are enabled to get live transcripts.
    -   Uses the 'Zephyr' prebuilt voice for responses.
    -   Accepts a `systemInstruction` to provide context to the model.
-   **Logic**:
    -   Sets up the connection and callbacks (`onopen`, `onmessage`, `onerror`, `onclose`).
    -   Handles processing of the user's microphone input, converting it to the required PCM format and streaming it to the API.
    -   The `onmessage` callback processes incoming server messages, including transcription updates and audio chunks for playback.
