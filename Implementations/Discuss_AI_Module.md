# Discuss with AI Module

**File:** `pages/DashboardPage.tsx` (component: `DiscussAIModule`)
**Service:** `services/geminiService.ts` (functions: `connectLive`, `proofreadText`, `transcribeAudio`)

## Purpose

This module serves as an advanced content creation and discussion hub. It provides a rich text editor where users can write, paste, or load content, and then interact with that content using powerful AI tools, including proofreading, audio transcription, and a real-time voice conversation with Gemini.

## Core Features

### 1. Content Editor

-   **Input**: A `contentEditable` div acts as a simple rich text editor.
-   **Word Limit**: The editor is capped at **10,000 words** (approximately 20 single-spaced pages) to manage performance and API costs. Text is truncated if the limit is exceeded on input or paste.
-   **Toolbar**: A basic toolbar provides text formatting for **Bold**, **Italic**, and **Underline**.
-   **Export**: The editor's content can be exported as `.md`, `.doc`, or `.pdf` files.

### 2. Content Loading

-   **Text Files**: Users can load content from local `.txt` or `.md` files. The content is placed into the editor, respecting the word limit.
-   **Audio Files**: Users can upload audio files (`.mp3`). The `handleAudioFileChange` function is triggered, which:
    -   Converts the file to a Base64 string.
    -   Calls `GeminiService.transcribeAudio` with the **`gemini-2.5-flash`** model.
    -   Appends the transcribed text to the existing content in the editor.
    -   A file size limit of 10 MB is enforced to prevent long transcription times.

### 3. AI-Powered Tools

-   **Proofread**:
    -   The "Proofread" button takes the current text from the editor and sends it to `GeminiService.proofreadText`.
    -   This service uses the **`gemini-2.5-flash`** model with a prompt engineered to correct spelling, grammar, and typos.
    -   The corrected text replaces the content in the editor.
    -   A temporary status message ("Proofreading complete!" or "Proofreading failed.") appears next to the button for user feedback.

-   **Live Conversation**:
    -   The "Start Conversation" button initiates a real-time, voice-based discussion about the content in the editor.
    -   It calls `GeminiService.connectLive`, which uses the **`gemini-2.5-flash-native-audio-preview-09-2025`** model.
    -   **Process**:
        1.  Requests microphone access from the user.
        2.  The editor's current text is passed as part of the initial `systemInstruction` to give the AI context for the conversation.
        3.  The service establishes a WebSocket connection for the Gemini Live API.
        4.  User's voice is captured, processed into PCM audio blobs, and streamed to the API.
        5.  The API streams back the AI's audio response and live transcriptions for both the user's input and the AI's output.
        6.  The `onMessageCallback` updates the UI with the transcript in real-time.
    -   The conversation transcript is displayed below the conversation button and can be downloaded as a `.txt`, `.md`, or `.doc` file.
