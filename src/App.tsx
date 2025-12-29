import { useEffect, useRef, useState } from "react";
import "./App.css";

const DG_URL =
  "wss://api.deepgram.com/v1/listen" +
  "?encoding=linear16" +
  "&sample_rate=16000" +
  "&channels=1" +
  "&punctuate=true" +
  "&interim_results=true" +
  "&model=nova-2";

export default function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);

  const [finalTranscript, setFinalTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");

  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  const spacePressed = useRef(false);
  const volumeRef = useRef(0);


  const silenceTimerRef = useRef<number | null>(null);
  const SILENCE_THRESHOLD = 0.04;
  const SILENCE_DURATION = 1200;

  const micRef = useRef<HTMLButtonElement | null>(null);

  /* ================= MIC PERMISSION ================= */
  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        streamRef.current = stream;
        setPermissionGranted(true);
      })
      .catch(() => console.error("Mic permission denied"));
  }, []);

  /* ================= START RECORDING ================= */
  const startRecording = () => {
    if (isRecording || !streamRef.current) return;

    const apiKey = import.meta.env.VITE_DEEPGRAM_API_KEY;
    if (!apiKey) {
      console.error("Missing Deepgram API key");
      return;
    }

    setFinalTranscript("");
    setInterimTranscript("");

    const socket = new WebSocket(DG_URL, ["token", apiKey]);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const alt = data.channel?.alternatives?.[0];
      const text = alt?.transcript?.trim();

      if (!text) return;

      if (data.is_final) {
        setFinalTranscript((prev) =>
          prev.length ? `${prev} ${text}` : text
        );
        setInterimTranscript("");
      } else {
        setInterimTranscript(text);
      }
    };

    const audioContext = new AudioContext({ sampleRate: 16000 });
    audioContextRef.current = audioContext;

    const source = audioContext.createMediaStreamSource(streamRef.current);
    sourceRef.current = source;

    const processor = audioContext.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;

    processor.onaudioprocess = (event) => {
      if (socket.readyState !== WebSocket.OPEN) return;

      const input = event.inputBuffer.getChannelData(0);

      /* VOICE ENERGY */
      let sum = 0;
      for (let i = 0; i < input.length; i++) {
        sum += input[i] * input[i];
      }
      const rms = Math.sqrt(sum / input.length);
      volumeRef.current = Math.min(1, rms * 4);

      document.documentElement.style.setProperty(
        "--mic-energy",
        volumeRef.current.toString()
      );

      /* AUTO STOP ON SILENCE */
      if (rms < SILENCE_THRESHOLD) {
        if (silenceTimerRef.current === null) {
          silenceTimerRef.current = window.setTimeout(() => {
            stopRecording();
          }, SILENCE_DURATION);
        }
      } else {
        if (silenceTimerRef.current !== null) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      }

      /* PCM conversion */
      const pcm16 = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }

      socket.send(pcm16.buffer);
    };

    source.connect(processor);
    processor.connect(audioContext.destination);

    setIsRecording(true);
  };

  /* ================= STOP RECORDING ================= */
  const stopRecording = () => {
    if (!isRecording) return;

    if (silenceTimerRef.current !== null) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    audioContextRef.current?.close();
    socketRef.current?.close();

    document.documentElement.style.setProperty("--mic-energy", "0");

    processorRef.current = null;
    sourceRef.current = null;
    audioContextRef.current = null;
    socketRef.current = null;

    setIsRecording(false);
  };

  /* ================= SPACE BAR ================= */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || spacePressed.current) return;
      e.preventDefault();
      spacePressed.current = true;
      startRecording();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      e.preventDefault();
      spacePressed.current = false;
      stopRecording();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [isRecording]);

  /* =================  MAGNETIC CURSOR ================= */
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!micRef.current) return;

      const rect = micRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxDistance = 120;

      if (distance < maxDistance) {
        micRef.current.style.transform = `translate(${dx * 0.02}px, ${dy * 0.02}px)`;
      } else {
        micRef.current.style.transform = "translate(0px, 0px)";
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="app">
      <div className="center-stack">
        <h1 className="title">Wispr</h1>

        <div className="transcript">
          {finalTranscript && (
            <span className="final-text">{finalTranscript}</span>
          )}

          {isRecording && interimTranscript && (
            <span className="interim-text"> {interimTranscript}</span>
          )}

          {!finalTranscript && !interimTranscript && (
            <span className="placeholder">
              Your words will appear here…
            </span>
          )}
        </div>

        <button
          ref={micRef}
          className={`mic-button ${isRecording ? "recording" : ""}`}
          disabled={!permissionGranted}
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onMouseLeave={stopRecording}
        >
          🎤
        </button>

        <p className="status">
          {isRecording ? "Listening…" : "Hold Space or Click to speak"}
        </p>
      </div>
    </div>
  );
}
