import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "theme";

function getSystemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

export function useTheme() {
    const initialTheme = useMemo(() => {
        if (typeof window === "undefined") return "light";
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "light" || saved === "dark") return saved;
        return getSystemTheme();
    }, []);

    const [theme, setTheme] = useState(initialTheme);

    useEffect(() => {
        const root = document.documentElement;
        const body = document.body;
        const isDark = theme === "dark";
        root.classList.toggle("dark", isDark);
        body.classList.toggle("dark", isDark);
        root.dataset.theme = theme;
        window.localStorage.setItem(STORAGE_KEY, theme);
    }, [theme]);

    return {
        theme,
        setTheme,
        toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    };
}
