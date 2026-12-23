// Theme values that are needed in JS (e.g. CodeMirror themes, inline styles).
//
// Tailwind v4 removed `tailwindcss/resolveConfig`. The values below are plain
// CSS variables defined in `app/globals.css` (the same ones the Tailwind theme
// maps to), so they are referenced directly.
const tailwind = {
    theme: {
        colors: {
            background: 'var(--background)',
            foreground: 'var(--foreground)',
            highlight: 'var(--highlight)',
            editor: {
                background: 'var(--editor-background)',
                foreground: 'var(--editor-foreground)',
                caret: 'var(--editor-caret)',
                selection: 'var(--editor-selection)',
                selectionMatch: 'var(--editor-selection-match)',
                gutterBackground: 'var(--editor-gutter-background)',
                gutterForeground: 'var(--editor-gutter-foreground)',
                gutterBorder: 'var(--editor-gutter-border)',
                gutterActiveForeground: 'var(--editor-gutter-active-foreground)',
                lineHighlight: 'var(--editor-line-highlight)',
            },
        },
        fontFamily: {
            editor: 'var(--editor-font-family)',
        },
        fontSize: {
            editor: 'var(--editor-font-size)',
        },
    },
} as const;

export default tailwind;
