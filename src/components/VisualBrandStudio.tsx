import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  Download,
  History,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { api, imageSrcToBase64 } from '../lib/api';

const PRESET_PICTURES = [
  {
    id: 'headshot',
    label: 'LinkedIn Portrait',
    src: '/src/assets/images/studio_headshot_sample_1796277290729.jpg',
    suggestedPrompt: 'Change this jacket to a tailored deep navy blazer',
    defaultPoint: { x: 48, y: 66 },
  },
  {
    id: 'desk',
    label: 'Portfolio Desk',
    src: '/src/assets/images/studio_portfolio_desk_1796277290533.jpg',
    suggestedPrompt: 'Replace the ceramic coffee mug here with a matte black espresso cup',
    defaultPoint: { x: 60, y: 36 },
  },
  {
    id: 'workspace',
    label: 'Creative Studio',
    src: '/src/assets/images/hero_career_workspace_1796277289540.jpg',
    suggestedPrompt: 'Add a warm framed architectural print on this stone wall',
    defaultPoint: { x: 84, y: 32 },
  },
];

interface HistoryItem {
  id: string;
  imageUrl: string;
  instruction: string;
  x: number;
  y: number;
  timestamp: string;
}

interface VisualBrandStudioProps {
  compact?: boolean;
  canSaveToProfile?: boolean;
  onSaveToProfile?: (payload: {
    imageUrl: string;
    instruction: string;
    pointX: number;
    pointY: number;
    setAsAvatar: boolean;
  }) => Promise<void>;
}

function float32ToPcmBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function pcmBase64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 0x8000;
  }
  return float32;
}

export const VisualBrandStudio: React.FC<VisualBrandStudioProps> = ({
  compact = false,
  canSaveToProfile = false,
  onSaveToProfile,
}) => {
  const [activePresetId, setActivePresetId] = useState(PRESET_PICTURES[0].id);
  const [originalImage, setOriginalImage] = useState(PRESET_PICTURES[0].src);
  const [currentImage, setCurrentImage] = useState(PRESET_PICTURES[0].src);
  const [showOriginal, setShowOriginal] = useState(false);

  const [pointer, setPointer] = useState<{ x: number; y: number }>(
    PRESET_PICTURES[0].defaultPoint
  );
  const [instruction, setInstruction] = useState(PRESET_PICTURES[0].suggestedPrompt);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isConnectingLive, setIsConnectingLive] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [modelTranscript, setModelTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Refs for Live API WebSocket & Web Audio playback (prevent stale closures)
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const currentImageRef = useRef<string>(currentImage);
  const pointerRef = useRef(pointer);

  useEffect(() => {
    currentImageRef.current = currentImage;
  }, [currentImage]);

  useEffect(() => {
    pointerRef.current = pointer;
  }, [pointer]);

  const stopAllOutputAudio = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
  }, []);

  const schedulePcmChunk = useCallback((base64Audio: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    const samples = pcmBase64ToFloat32(base64Audio);
    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const startTime = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    source.onended = () => {
      activeSourcesRef.current.delete(source);
    };
  }, []);

  const disconnectLive = useCallback(() => {
    setIsLiveConnected(false);
    setIsConnectingLive(false);
    stopAllOutputAudio();

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      if (
        wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING
      ) {
        wsRef.current.close();
      }
      wsRef.current = null;
    }
  }, [stopAllOutputAudio]);

  useEffect(() => {
    return () => {
      disconnectLive();
    };
  }, [disconnectLive]);

  const sendCurrentImageToLive = useCallback(async (src: string) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    try {
      const { base64, mimeType } = await imageSrcToBase64(src);
      ws.send(
        JSON.stringify({
          type: 'image',
          imageBase64: base64,
          mimeType,
        })
      );
    } catch {
      // ignore encoding failure
    }
  }, []);

  const startLiveSession = async () => {
    if (isLiveConnected || isConnectingLive) {
      disconnectLive();
      return;
    }
    setErrorMsg(null);
    setIsConnectingLive(true);
    setUserTranscript('');
    setModelTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live-studio`);
      wsRef.current = ws;

      ws.onopen = async () => {
        await sendCurrentImageToLive(currentImageRef.current);
        ws.send(
          JSON.stringify({
            type: 'pointer',
            x: pointerRef.current.x,
            y: pointerRef.current.y,
          })
        );

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        source.connect(processor);
        processor.connect(inputCtx.destination);

        processor.onaudioprocess = (event) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          const pcmBase64 = float32ToPcmBase64(event.inputBuffer.getChannelData(0));
          ws.send(JSON.stringify({ type: 'audio', audio: pcmBase64 }));
        };

        setIsConnectingLive(false);
        setIsLiveConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            type?: string;
            data?: string;
            text?: string;
            imageUrl?: string;
            instruction?: string;
            x?: number;
            y?: number;
            message?: string;
          };

          if (msg.type === 'audio' && msg.data) {
            schedulePcmChunk(msg.data);
          } else if (msg.type === 'interrupted') {
            stopAllOutputAudio();
          } else if (msg.type === 'input_transcript' && msg.text) {
            setUserTranscript((prev) => `${prev} ${msg.text}`.trim());
          } else if (msg.type === 'output_transcript' && msg.text) {
            setModelTranscript((prev) => `${prev} ${msg.text}`.trim());
          } else if (msg.type === 'edit_started') {
            setIsEditing(true);
            setErrorMsg(null);
            if (msg.instruction) setInstruction(msg.instruction);
          } else if (msg.type === 'studio_edit_result' && msg.imageUrl) {
            setIsEditing(false);
            setShowOriginal(false);
            setCurrentImage(msg.imageUrl);
            setHistory((prev) => [
              {
                id: `edit-${Date.now()}`,
                imageUrl: msg.imageUrl!,
                instruction: msg.instruction || 'Voice edit',
                x: msg.x ?? pointerRef.current.x,
                y: msg.y ?? pointerRef.current.y,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
              ...prev,
            ]);
          } else if (msg.type === 'studio_error' && msg.message) {
            setIsEditing(false);
            setErrorMsg(msg.message);
          }
        } catch {
          // ignore malformed event
        }
      };

      ws.onerror = () => {
        setErrorMsg('Live voice connection interrupted. Please retry.');
        disconnectLive();
      };

      ws.onclose = () => {
        disconnectLive();
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Microphone access is required for Live Voice mode.';
      setErrorMsg(msg);
      disconnectLive();
    }
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = imageContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPointer({ x, y });

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'pointer', x, y }));
    }
  };

  const handleSelectPreset = async (preset: (typeof PRESET_PICTURES)[number]) => {
    setActivePresetId(preset.id);
    setOriginalImage(preset.src);
    setCurrentImage(preset.src);
    setPointer(preset.defaultPoint);
    setInstruction(preset.suggestedPrompt);
    setShowOriginal(false);
    setHistory([]);
    setErrorMsg(null);
    await sendCurrentImageToLive(preset.src);
  };

  const handleUploadPicture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      setActivePresetId('custom');
      setOriginalImage(dataUrl);
      setCurrentImage(dataUrl);
      setPointer({ x: 50, y: 50 });
      setShowOriginal(false);
      setHistory([]);
      setErrorMsg(null);
      await sendCurrentImageToLive(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleApplyDirectEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!instruction.trim() || isEditing) return;

    setIsEditing(true);
    setErrorMsg(null);

    try {
      const { base64, mimeType } = await imageSrcToBase64(currentImage);
      const res = await api.editPointedImage({
        imageBase64: base64,
        mimeType,
        instruction: instruction.trim(),
        pointX: pointer.x,
        pointY: pointer.y,
      });
      setShowOriginal(false);
      setCurrentImage(res.imageUrl);
      setHistory((prev) => [
        {
          id: `edit-${Date.now()}`,
          imageUrl: res.imageUrl,
          instruction: instruction.trim(),
          x: pointer.x,
          y: pointer.y,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev,
      ]);
      await sendCurrentImageToLive(res.imageUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to apply Nano Banana edit.'
      );
    } finally {
      setIsEditing(false);
    }
  };

  const handleSaveProfileAvatar = async () => {
    if (!onSaveToProfile) return;
    try {
      await onSaveToProfile({
        imageUrl: currentImage,
        instruction,
        pointX: pointer.x,
        pointY: pointer.y,
        setAsAvatar: true,
      });
      setSavedNotice('Saved as your Career Profile portrait.');
      setTimeout(() => setSavedNotice(null), 3500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save image.');
    }
  };

  const displayedSrc = showOriginal ? originalImage : currentImage;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Visual Brand Studio · Point &amp; Speak Editor
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Click anywhere on the picture to place the pointer, then speak via Live API or type an edit for Nano Banana.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {PRESET_PICTURES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activePresetId === preset.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUploadPicture}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            Upload Photo
          </button>

          <button
            type="button"
            onClick={startLiveSession}
            disabled={isConnectingLive}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              isLiveConnected
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isConnectingLive ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isLiveConnected ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
            {isConnectingLive
              ? 'Connecting Live...'
              : isLiveConnected
              ? 'Stop Live Voice'
              : 'Start Live Voice'}
          </button>
        </div>
      </div>

      {/* Main Split Canvas + Controls */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'xl:grid-cols-12'} divide-y xl:divide-y-0 xl:divide-x divide-slate-200`}>
        {/* Interactive Pointing Canvas */}
        <div className="lg:col-span-7 xl:col-span-8 p-5 bg-slate-50/40 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <Crosshair className="w-3.5 h-3.5 text-indigo-600" />
              <span>
                Pointer: X {Math.round(pointer.x)}% · Y {Math.round(pointer.y)}%
              </span>
            </div>

            <div className="flex items-center gap-2">
              {currentImage !== originalImage && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowOriginal((v) => !v)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap"
                  >
                    {showOriginal ? 'Show Edited' : 'Compare Original'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentImage(originalImage);
                      setShowOriginal(false);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>

          <div
            ref={imageContainerRef}
            onClick={handleImageClick}
            role="button"
            tabIndex={0}
            aria-label="Click anywhere on the image to point at a region to edit"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                setPointer({ x: 50, y: 50 });
              }
            }}
            className="relative w-full aspect-[16/10] bg-slate-900 rounded-lg overflow-hidden cursor-crosshair select-none border border-slate-200"
          >
            <img
              src={displayedSrc}
              alt="Interactive Visual Studio canvas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-slate-950"
            />

            {/* Precision Spatial Pointer Marker */}
            <div
              style={{
                left: `${pointer.x}%`,
                top: `${pointer.y}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            >
              <div className="w-9 h-9 rounded-full border-2 border-white shadow-lg bg-indigo-600/25 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 ring-2 ring-white" />
              </div>
              <div className="mt-1 px-2 py-0.5 rounded bg-slate-900/90 text-white text-[11px] font-mono tabular-nums whitespace-nowrap text-center">
                {Math.round(pointer.x)}%, {Math.round(pointer.y)}%
              </div>
            </div>

            {isEditing && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white">
                <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
                <p className="text-sm font-medium">
                  Editing pointed region with Nano Banana...
                </p>
              </div>
            )}
          </div>

          {/* Prompt Bar */}
          <form onSubmit={handleApplyDirectEdit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Point at the image and describe what to change..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={isEditing || !instruction.trim()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {isEditing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Apply Edit
            </button>
          </form>

          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {errorMsg}
            </div>
          )}

          {savedNotice && (
            <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <Check className="w-4 h-4" />
              {savedNotice}
            </div>
          )}
        </div>

        {/* Live Voice Transcript & Edit History Panel */}
        <div className="lg:col-span-5 xl:col-span-4 p-5 flex flex-col justify-between gap-4 bg-white">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-600" />
                Live Voice Session
              </h4>
              <span className="text-xs text-slate-500">
                {isLiveConnected ? 'Mic streaming (16kHz)' : 'Ready'}
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5 min-h-[132px]">
              {!isLiveConnected && !userTranscript && !modelTranscript ? (
                <p className="text-xs text-slate-500 leading-relaxed">
                  Click <strong>Start Live Voice</strong>, point at any spot on the picture, and say:
                  <br />
                  <span className="text-slate-700 italic mt-1 inline-block">
                    &ldquo;Change this jacket to a tailored charcoal blazer&rdquo;
                  </span>
                </p>
              ) : (
                <>
                  {userTranscript && (
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">You said</p>
                      <p className="text-xs text-slate-900 mt-0.5">{userTranscript}</p>
                    </div>
                  )}
                  {modelTranscript && (
                    <div>
                      <p className="text-[11px] font-medium text-indigo-600">
                        Studio Director
                      </p>
                      <p className="text-xs text-slate-700 mt-0.5">{modelTranscript}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-500" />
                  Edit Versions
                </h4>
                <span className="text-xs text-slate-500 tabular-nums">
                  {history.length} {history.length === 1 ? 'edit' : 'edits'}
                </span>
              </div>

              {history.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 border-t border-slate-100">
                  Edited snapshots will appear here so you can compare or revert anytime.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCurrentImage(item.imageUrl);
                        setShowOriginal(false);
                        setPointer({ x: item.x, y: item.y });
                      }}
                      className="w-full flex items-center gap-3 p-2 rounded-lg border border-slate-200 hover:border-indigo-300 text-left transition-colors"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.instruction}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded object-cover shrink-0 bg-slate-100"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-900 truncate">
                          {item.instruction}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                          {Math.round(item.x)}%, {Math.round(item.y)}% · {item.timestamp}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center gap-2">
            {canSaveToProfile && onSaveToProfile && (
              <button
                type="button"
                onClick={handleSaveProfileAvatar}
                disabled={currentImage === originalImage}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-40 transition-colors whitespace-nowrap"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Set as Profile Photo
              </button>
            )}
            <a
              href={currentImage}
              download="careers-studio-edit.png"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
