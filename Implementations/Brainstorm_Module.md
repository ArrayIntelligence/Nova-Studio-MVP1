# Brainstorm (Workflow) Module

**File:** `pages/DashboardPage.tsx` (component: `BrainstormModule`)
**Service:** `services/geminiService.ts` (function: `runBrainstormWorkflow`, `translateText`, etc.)

## Purpose

The Brainstorm Module provides a structured, multi-step workflow to help users develop ideas. It takes a single topic from the user and simulates a process of analysis, research, and synthesis to generate a comprehensive brainstormed document. It then provides a suite of tools to refine and repurpose the generated content.

## Core Functionality & Workflow

1.  **User Input**: The user provides a topic in a textarea (e.g., "A marketing campaign for a new sustainable coffee brand").

2.  **Initiate Brainstorm**: Clicking "Start Brainstorming" triggers the `handleStartBrainstorm` function.

3.  **Simulated Workflow**: The UI displays a visual stepper to show the user the AI's progress through a simulated workflow:
    *   **Step 1: Analyzing Idea**: A brief delay to simulate initial analysis.
    *   **Step 2: Searching for Information**: The application calls `GeminiService.runBrainstormWorkflow`.
    *   **Step 3: Synthesizing Results**: Another delay simulates the combination of information.
    *   **Step 4: Brainstorm Complete**: The final result is displayed.

4.  **API Interaction**:
    *   The `runBrainstormWorkflow` service function uses the **`gemini-2.5-pro`** model.
    *   It's configured with the `googleSearch` tool, allowing the model to pull in real-time information to generate a current and well-informed response.

## Result Display & Actions

Once the brainstorm is complete, the generated text is displayed. A key feature of this module is the ability to track and manipulate the text. The state holds both the `originalResult` and the `displayResult`, allowing users to revert changes.

An "Actions" panel provides the following functionalities:

-   **Reset**: Reverts the `displayResult` to the `originalResult`. This button is disabled if no modifications have been made. It includes a tooltip explaining its function.
-   **Download**: Users can download the current `displayResult` as a `.txt`, `.md`, `.doc`, or `.pdf` file. PDF generation is handled by `jsPDF`.
-   **Translate**: A dropdown menu allows the user to translate the text into various languages. This calls the `GeminiService.translateText` function.
-   **Summarize**: Provides options to reduce the text length by 25%, 50%, or 75%. This calls the `GeminiService.summarizeText` function.
-   **Transform**: Allows the user to repurpose the content into different formats like "A Meeting agenda" or "A Blog Article". It also includes a "Custom" option where the user can provide a specific transformation instruction. This functionality is powered by `GeminiService.transformText`.

All text manipulation actions (Translate, Summarize, Transform) use the **`gemini-2.5-flash`** model for fast and efficient results. Each action updates the `displayResult` state, leaving the `originalResult` intact for resetting.
