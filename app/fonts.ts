import localFont from "next/font/local";

export const display = localFont({ src: "./fonts/bebas-neue-latin-400-normal.woff2", variable: "--font-bebas", fallback: ["Arial Narrow", "sans-serif"], adjustFontFallback: "Arial" });
export const sans = localFont({ src: "./fonts/dm-sans-latin-wght-normal.woff2", variable: "--font-dm-sans", weight: "100 1000", fallback: ["Arial", "sans-serif"] });
export const mono = localFont({ src: "./fonts/dm-mono-latin-400-normal.woff2", variable: "--font-dm-mono", fallback: ["monospace"], preload: false });
