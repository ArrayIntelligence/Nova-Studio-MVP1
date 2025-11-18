# Theming System

**Files:**
-   `contexts/ThemeContext.tsx`
-   `components/ThemeSelector.tsx`
-   `types.ts`

## Purpose

The theming system provides a consistent and customizable visual experience across the entire application. It allows the user to switch between several pre-defined color schemes (themes) dynamically, without a page reload.

## Core Technology

-   **React Context (`ThemeContext`)**: A global context is used to provide the current theme data to all components in the component tree. This avoids "prop drilling" and makes the theme accessible wherever it's needed.
-   **Tailwind CSS**: The theming is achieved by dynamically applying Tailwind's utility classes. Each theme object contains a set of class strings that correspond to different UI elements.

## Implementation Details

### 1. Theme Definition (`types.ts` & `ThemeContext.tsx`)

-   A `Theme` interface is defined in `types.ts` to structure the theme data.
-   Each theme object includes:
    -   `name`: A user-friendly name (e.g., "Nebula", "Starlight").
    -   `key`: A unique identifier.
    -   `colors`: An object where keys represent UI elements (`bg`, `text`, `primary`, `cardBg`, etc.) and values are the corresponding Tailwind CSS class strings.
    -   `samples`: An array of hex color codes used to display a visual preview in the theme selector.
-   An array of `themes` is defined in `ThemeContext.tsx`, containing all available theme objects.

### 2. Theme Provider (`ThemeContext.tsx`)

-   `ThemeProvider` is a wrapper component that encompasses the entire application (`App.tsx`).
-   It uses `useState` to manage the currently active `theme` object. The default theme is set to "Starlight".
-   A `useEffect` hook is used to apply the main background color (`theme.colors.bg`) directly to the `<html>` element. This ensures that the background covers the entire viewport, even for pages with little content.
-   The provider passes down the current `theme` and the `setTheme` function through the context value.

### 3. Theme Selector (`ThemeSelector.tsx`)

-   This component is rendered in the main `Header`.
-   It consumes the `ThemeContext` to get the current theme and the `setTheme` function.
-   It renders a button that displays the current theme's name and color samples.
-   Clicking the button toggles a dropdown menu that lists all available themes.
-   Selecting a theme from the dropdown calls the `setTheme` function from the context, which updates the state in `ThemeProvider` and causes the entire application to re-render with the new theme's classes.

### 4. Usage in Components

Any component that needs to be styled according to the theme can consume the `ThemeContext`.

**Example:**
```jsx
import React, { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

const MyComponent: React.FC = () => {
  const context = useContext(ThemeContext);
  if (!context) return null;
  const { theme } = context;

  return (
    <div className={`p-4 rounded-lg ${theme.colors.cardBg} ${theme.colors.border} border`}>
      <h1 className={`${theme.colors.text}`}>Hello World</h1>
      <p className={`${theme.colors.mutedText}`}>This is a themed component.</p>
      <button className={`${theme.colors.primary} ${theme.colors.primaryText}`}>Click Me</button>
    </div>
  );
};
```
