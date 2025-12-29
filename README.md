# 🎙️ Wispr — Real-Time Voice-to-Text Desktop App

Wispr is a minimal, distraction-free desktop voice-to-text application built with React, TypeScript, Vite, and Tauri, powered by Deepgram’s real-time speech recognition.

It enables users to press and speak — and instantly see accurate transcriptions appear on screen, with smooth UI feedback and intelligent auto-stop on silence.
## ✨ Key Features
* Real-time speech-to-text using Deepgram WebSocket streaming
* Hold Space to record (push-to-talk experience)
* Click-and-hold mic support
* Live voice energy detection (mic glow reacts to speech)
* Automatic stop on silence
* Interim + final transcripts
* Minimal, elegant UI focused on writing flow
* Cross-platform desktop app via Tauri

## 🧠 Why Wispr?
Most voice-to-text tools are bloated, distracting, or browser-only.
Wispr is designed to be:
* Fast
* Local-first
* Keyboard-driven
* Visually calm

It’s ideal for:
* Writers
* Developers
* Students
* Quick note-taking
* Hands-free dictation

## 🛠️ Tech Stack
* Frontend: React + TypeScript + Vite
* Desktop: Tauri
* Speech Recognition: Deepgram Streaming API
* Audio Processing: Web Audio API
* Styling: Custom CSS (no UI libraries)

## 🎮 How It Works
* Grant microphone permission
* Hold Space or click the mic
* Speak naturally
* Text appears in real time
* Stop speaking → auto-stop on silence

## 🖼️ UI Highlights
* Subtle animated gradients
* Mic glow responds to voice energy
* Clear separation between interim and final text
* Centered, distraction-free layout

## 🚀 Running Locally
``` bash
npm install
npx tauri dev
```

## 📦 Build Desktop App
``` bash
npx tauri build
```

## 📌 Future Improvements
* Transcript export (TXT / DOCX)
* Multiple language support
* Whisper-like punctuation tuning
* Settings panel
* Offline transcription fallback

## 👤 Author
Dhruv Bansal

## ⭐ If you like this project
Give it a ⭐ on GitHub — it really helps!
