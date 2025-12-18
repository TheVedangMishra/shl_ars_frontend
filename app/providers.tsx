"use client";

import React, { useEffect, useState } from "react";
import {
  ClerkProvider,
  SignedIn,
  SignedOut,
  SignIn,
  UserButton,
} from "@clerk/nextjs";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("theme");
    let initial = "light";

    if (stored === "light" || stored === "dark") {
      initial = stored;
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      initial = "dark";
    }

    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
  }

  return (
    <ClerkProvider>
      <header className="fixed top-0 left-0 right-0 flex items-center justify-between p-4 h-16 z-40 bg-transparent">
        <div className="flex items-center gap-3">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
            <rect width="24" height="24" rx="6" fill="#6c47ff" />
            <text x="12" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="white">SHL</text>
          </svg>
          <span className="font-bold text-lg">SHL</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="p-2 rounded-md bg-gray-100 dark:bg-gray-800"
          >
            {theme === "dark" ? "🌙" : "☀️"}
          </button>

          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </header>

      <main>
        <SignedOut>
          <>
            <video
              src="/video.tech.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="fixed inset-0 w-full h-full object-cover z-0"
            />
            <div className="fixed inset-0 bg-black/50 z-10" />

            <div className="relative z-20 min-h-screen flex items-center justify-center p-6">
              <div className="max-w-md mx-auto w-full">
                <h2 className="text-3xl font-bold text-white mb-2 text-center drop-shadow">Welcome to SHL</h2>
                <p className="text-center text-white/85 mb-6">Sign in to continue to your dashboard</p>

                <div className="mx-4 sm:mx-0 bg-white/80 dark:bg-gray-900/70 backdrop-blur-md border border-white/20 dark:border-black/20 rounded-2xl p-6 shadow-2xl">
                  <div className="max-w-sm mx-auto">
                    <SignIn routing="hash" />
                  </div>
                </div>
              </div>
            </div>
          </>
        </SignedOut>

        <SignedIn>{children}</SignedIn>
      </main>
    </ClerkProvider>
  );
}
