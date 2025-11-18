# Trend Module

**File:** `pages/DashboardPage.tsx` (component: `TrendModule`)
**Service:** `services/geminiService.ts` (function: `generateWithSearch`, `generateFilename`, `generateSpeech`)
**Context:** `contexts/TrendModuleContext.tsx`

## Purpose

The Trend Module is the primary entry point for research and information gathering in Nova Studio. It allows users to query the Gemini API with text and optional images, leveraging Google Search to provide up-to-date, verifiable information complete with sources.

## Core Functionality

### 1. User Input

-   **Task Selection**: A dropdown menu allows the user to select a `TrendTask` (e.g., 'Discuss current events', 'Fact-check information'). While this currently doesn't alter the prompt significantly, it's designed for future expansion to tailor prompts for specific tasks.
-   **Text Prompt**: A textarea for the user's main query.
-   **Image Upload**: An optional file input allows the user to upload an image, enabling multimodal prompts (e.g., asking "What is this landmark?" with an image).

### 2. Generation Process

-   The "Generate" button triggers the `handleGenerate` function.
-   This function calls `GeminiService.generateWithSearch`, passing the prompt and the (optional) image file.
-   **API Interaction**:
    -   The service uses the **`gemini-2.5-flash`** model.
    -   Crucially, the request is configured with `tools: [{ googleSearch: {} }]`. This instructs the model to use Google Search to ground its response, making it suitable for queries about recent events or topics requiring factual accuracy.

### 3. Result Display

-   The response from the service is stored in the UI state.
-   The main text of the response is displayed in a result card.
-   If the response includes `groundingMetadata` (citations from the search tool), these are parsed and displayed as a list of clickable source links, enhancing the credibility and usefulness of the information.

### 4. Actions on Result

After a result is generated, a set of actions becomes available:

-   **Download Options**:
    -   **Markdown, DOC, CSV**: These formats are generated on the client-side by combining the result text and a formatted list of sources.
    -   **PDF**: Generated using the `jsPDF` library on the client.
    -   **WAV**: The result text is sent to `GeminiService.generateSpeech` which uses the **`gemini-2.5-flash-preview-tts`** model to generate audio. The raw audio data is then packaged into a WAV file on the client.
    -   **MP3**: This button is currently disabled and labeled "(Coming Soon)" as the functionality was not stable.
-   **Discuss with Gemini AI**:
    -   This button navigates the user to the dedicated [Discussion Page](./Discussion_Page.md).
    -   It passes the generated text, sources, and a title via React Router's `location.state`, providing the necessary context for a focused follow-up conversation.

### 5. State Management

-   The state for the Trend Module (prompt, task, file, result, etc.) is managed by `TrendModuleContext`.
-   This allows the state to be shared, for instance, with the `DiscussionPage` if needed, and keeps the `DashboardPage` component cleaner.
-   When a result is generated, an asynchronous, "fire-and-forget" call is made to `GeminiService.generateFilename` to create a short, file-safe title for download purposes.
