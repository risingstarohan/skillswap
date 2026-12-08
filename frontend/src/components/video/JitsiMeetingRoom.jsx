import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCheck, ExternalLink, Info, Loader2, Maximize2, Minimize2, PhoneOff, ShieldAlert, Video } from 'lucide-react';
import Avatar from '../Avatar';

const JITSI_SCRIPT_URL = 'https://meet.jit.si/external_api.js';

export default function JitsiMeetingRoom({
  session,
  joinData,
  onLeave,
  onComplete,
  isHost,
}) {
  const containerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [connected, setConnected] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Live timer
  useEffect(() => {
    let timer;
    if (connected) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [connected]);

  const formatElapsed = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Load and mount Jitsi Meet IFrame API
  useEffect(() => {
    let isCancelled = false;

    const initMeeting = () => {
      if (isCancelled || !containerRef.current || !window.JitsiMeetExternalAPI) return;

      try {
        const domain = joinData?.domain || 'meet.jit.si';
        const roomName = joinData?.roomName || `SkillSwap_${session.id}_${session.meetingRoomId || 'live'}`;

        // Dispose previous instance if any
        if (jitsiApiRef.current) {
          jitsiApiRef.current.dispose();
          jitsiApiRef.current = null;
        }

        const options = {
          roomName,
          width: '100%',
          height: '100%',
          parentNode: containerRef.current,
          userInfo: {
            displayName: joinData?.displayName || 'Student',
          },
          configOverwrite: {
            startWithAudioMuted: false,
            startWithVideoMuted: false,
            prejoinPageEnabled: false,
            disableDeepLinking: true,
            enableWelcomePage: false,
            enableClosePage: false,
            toolbarButtons: [
              'camera',
              'chat',
              'closedcaptions',
              'desktop',
              'download',
              'embedmeeting',
              'etherpad',
              'feedback',
              'filmstrip',
              'fullscreen',
              'hangup',
              'help',
              'highlight',
              'invite',
              'linktosalesforce',
              'livestreaming',
              'microphone',
              'noisesuppression',
              'participants-pane',
              'profile',
              'raisehand',
              'recording',
              'security',
              'select-background',
              'settings',
              'shareaudio',
              'sharedvideo',
              'shortcuts',
              'stats',
              'tileview',
              'toggle-camera',
              'videoquality',
              'whiteboard',
            ],
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            SHOW_BRAND_WATERMARK: false,
            BRAND_WATERMARK_LINK: '',
            DEFAULT_REMOTE_DISPLAY_NAME: session.partner?.fullName || 'Partner',
            TOOLBAR_ALWAYS_VISIBLE: true,
          },
        };

        const api = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current = api;

        api.addEventListener('videoConferenceJoined', () => {
          if (!isCancelled) {
            setConnected(true);
            setLoading(false);
          }
        });

        api.addEventListener('videoConferenceLeft', () => {
          if (!isCancelled) {
            onLeave?.();
          }
        });

        api.addEventListener('readyToClose', () => {
          if (!isCancelled) {
            onLeave?.();
          }
        });

        api.addEventListener('cameraError', (err) => {
          console.warn('Jitsi camera error:', err);
        });

        api.addEventListener('micError', (err) => {
          console.warn('Jitsi microphone error:', err);
        });

        setLoading(false);
      } catch (err) {
        console.error('Failed to initialize Jitsi meeting:', err);
        if (!isCancelled) {
          setError('Failed to initialize live video player. Please try again.');
          setLoading(false);
        }
      }
    };

    const loadScriptAndInit = () => {
      if (window.JitsiMeetExternalAPI) {
        initMeeting();
        return;
      }

      // Check if script tag already exists
      let script = document.querySelector(`script[src="${JITSI_SCRIPT_URL}"]`);
      if (!script) {
        script = document.createElement('script');
        script.src = JITSI_SCRIPT_URL;
        script.async = true;
        script.onload = () => {
          if (!isCancelled) initMeeting();
        };
        script.onerror = () => {
          if (!isCancelled) {
            setError('Could not load Jitsi Meet library from CDN. Please check your internet connection or ad-blocker.');
            setLoading(false);
          }
        };
        document.body.appendChild(script);
      } else {
        script.addEventListener('load', () => {
          if (!isCancelled) initMeeting();
        });
      }
    };

    loadScriptAndInit();

    return () => {
      isCancelled = true;
      if (jitsiApiRef.current) {
        try {
          jitsiApiRef.current.dispose();
        } catch (e) {
          console.warn('Error disposing Jitsi instance:', e);
        }
        jitsiApiRef.current = null;
      }
    };
  }, [joinData, session]);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleCompleteClick = async () => {
    if (completing) return;
    const ok = window.confirm('Are you sure you want to conclude and complete this session? This will mark it finished.');
    if (!ok) return;

    setCompleting(true);
    try {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.executeCommand('hangup');
      }
      await onComplete?.(session.id);
    } finally {
      setCompleting(false);
    }
  };

  const handleLeaveClick = () => {
    if (jitsiApiRef.current) {
      try {
        jitsiApiRef.current.executeCommand('hangup');
      } catch (e) {
        console.warn(e);
      }
    }
    onLeave?.();
  };

  const directMeetingUrl = session?.meetingLink || `https://${joinData?.domain || 'meet.jit.si'}/${joinData?.roomName}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="flex flex-col h-[calc(100vh-6rem)] min-h-[580px] bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl relative"
    >
      {/* Top Header Control Bar */}
      <div className="bg-slate-950/90 backdrop-blur-md px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-white z-20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <span className="text-xs font-semibold tracking-wider uppercase text-red-400 bg-red-500/10 px-2 py-0.5 rounded-full border border-red-500/20">
              Live Session
            </span>
          </div>

          <div className="h-4 w-px bg-slate-700 hidden sm:block" />

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold truncate text-slate-100 flex items-center gap-2">
              {session.title}
            </h2>
            <p className="text-xs text-slate-400 truncate flex items-center gap-1.5">
              <span>With {session.partner?.fullName}</span>
              {session.skillSummary && <span className="text-slate-500">• {session.skillSummary}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 ml-auto">
          {/* Live Duration */}
          <div className="px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-mono text-slate-300">
            {formatElapsed(elapsedSeconds)}
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={handleToggleFullscreen}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          {/* Leave Button */}
          <button
            onClick={handleLeaveClick}
            className="btn-outline !bg-transparent !text-slate-300 hover:!bg-slate-800 !border-slate-700 !px-3 !py-1.5 text-xs flex items-center gap-1.5"
          >
            <PhoneOff size={14} className="text-amber-400" />
            Leave Call
          </button>

          {/* Complete Session Button */}
          <button
            onClick={handleCompleteClick}
            disabled={completing}
            className="btn-primary !bg-emerald-600 hover:!bg-emerald-700 !px-3 !py-1.5 text-xs flex items-center gap-1.5 font-medium shadow-sm"
          >
            <CheckCheck size={14} />
            {completing ? 'Completing...' : 'Finish Session'}
          </button>
        </div>
      </div>

      {/* Main Video Viewport */}
      <div className="relative flex-1 w-full h-full bg-slate-900 flex items-center justify-center overflow-hidden">
        {/* Loading Spinner */}
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90 text-slate-300 gap-3">
            <Loader2 className="animate-spin text-brand" size={36} />
            <p className="text-sm font-medium">Connecting to secure Jitsi video room...</p>
            <p className="text-xs text-slate-400">Preparing microphone, camera, and student controls.</p>
          </div>
        )}

        {/* Error Fallback */}
        {error && (
          <div className="p-6 max-w-md text-center bg-slate-800/90 rounded-2xl border border-red-500/30 text-white z-10 space-y-3">
            <ShieldAlert size={40} className="text-red-400 mx-auto" />
            <h3 className="font-semibold text-base">Video Room Notice</h3>
            <p className="text-xs text-slate-300">{error}</p>
            <div className="pt-2 flex flex-col gap-2">
              <a
                href={directMeetingUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary !py-2 text-xs flex items-center justify-center gap-1.5"
              >
                <ExternalLink size={14} />
                Open Meeting in New Tab
              </a>
              <button
                onClick={handleLeaveClick}
                className="btn-outline !text-slate-300 !border-slate-600 !py-1.5 text-xs"
              >
                Return to Sessions
              </button>
            </div>
          </div>
        )}

        {/* Dedicated Jitsi API container */}
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {/* Bottom Privacy & Hosting Indicator */}
      <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Info size={12} className="text-indigo-400 shrink-0" />
          <span>
            Powered by official <strong>Jitsi Meet</strong>. Direct peer-to-peer / WebRTC live video & screen sharing.
          </span>
        </div>
        <div className="text-slate-500 text-[10px]">
          Room: <span className="font-mono text-slate-400">{joinData?.roomName || 'SkillSwap'}</span>
        </div>
      </div>
    </motion.div>
  );
}
