import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Mic,
  MicOff,
  Smartphone,
  Eye,
  Volume2,
  RefreshCw,
} from 'lucide-react';
import { assignmentApi } from '@/api/assignmentApi';
import "../css/LiveProctoringFeed.css";

const LiveProctoringFeed = ({
  assignmentToken,
  onTerminate,
  onWarning,
  isActive = true,
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const virtualIntervalRef = useRef(null);

  const [hasCamera, setHasCamera] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [isVirtualMode, setIsVirtualMode] = useState(false);
  const [proctorStatus, setProctorStatus] = useState('initializing'); // 'initializing' | 'active' | 'warning' | 'violation'
  const [activeMessage, setActiveMessage] = useState('Initializing AI Proctoring...');
  const [strikes, setStrikes] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isVoiceDetected, setIsVoiceDetected] = useState(false);
  const [pipPos, setPipPos] = useState(null);
  const pipRef = useRef(null);
  const dragStateRef = useRef({ dragging: false, offsetX: 0, offsetY: 0 });

  // Store recent violation history
  const violationsRef = useRef([]);
  const strikesRef = useRef(0);
  strikesRef.current = strikes;

  // Record a violation and terminate immediately if critical/mobile/multiple persons (NO strikes, NO warning)
  const triggerViolation = useCallback(
    async (type, message, isCritical = false) => {
      const isMobile = type === 'mobile_phone';
      const isMultiplePersons = type === 'multiple_persons' || type === 'multiple_persons_warning';
      const mustTerminate = isCritical || isMobile || isMultiplePersons;

      const record = {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        isoTime: new Date().toISOString(),
        type,
        message,
        isCritical: mustTerminate,
        strike: mustTerminate ? 'CRITICAL EXIT' : (strikesRef.current + 1),
      };
      violationsRef.current.push(record);

      if (!mustTerminate) {
        const newCount = strikesRef.current + 1;
        setStrikes(newCount);
      }

      setProctorStatus('violation');
      setActiveMessage(message);

      if (onWarning) {
        onWarning(record);
      }

      // Single sighting of a mobile device or another person ends the exam at once (NO strikes, NO warnings)!
      if (mustTerminate || strikesRef.current + 1 >= 3) {
        const reason = isMobile
          ? (message || 'CRITICAL VIOLATION: Mobile phone detected by YOLO Deep Learning! Immediate exam exit triggered.')
          : isMultiplePersons
          ? (message || 'CRITICAL VIOLATION: Multiple persons detected in camera view! Immediate exam exit triggered.')
          : isCritical
          ? message
          : `Exceeded security violation limit (3/3 strikes). Recent violation: ${message}`;

        // 1. Immediately terminate UI in frontend state with zero delay
        if (onTerminate) {
          onTerminate(reason, violationsRef.current);
        }

        // 2. Concurrently record termination in MongoDB backend
        assignmentApi
          .terminateExam(assignmentToken, {
            reason,
            violation_history: violationsRef.current,
          })
          .catch((e) => console.error('Failed to log termination:', e));
      }
    },
    [assignmentToken, onTerminate, onWarning]
  );

  // Fallback virtual camera for environments without hardware webcam
  const startVirtualFeed = useCallback(() => {
    if (virtualIntervalRef.current) clearInterval(virtualIntervalRef.current);

    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');

    let frame = 0;
    virtualIntervalRef.current = setInterval(() => {
      frame++;
      ctx.fillStyle = '#0b1329';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Silhouette
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(160, 95, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(160, 220, 75, 0, Math.PI, true);
      ctx.fill();

      // Scanning line
      const scanY = (frame * 3) % canvas.height;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(canvas.width, scanY);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px monospace';
      ctx.fillText('LIVE AI PROCTOR STREAM ? SECURE', 10, 20);
    }, 100);

    const stream = canvas.captureStream(15);
    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }

    setHasCamera(true);
    setIsVirtualMode(true);
    setCameraError(null);
    setProctorStatus('active');
    setActiveMessage('AI Proctoring Active ? Simulated Stream');
  }, []);

  // 1. Initialize Webcam & Microphone with adaptive fallback
  const startMedia = useCallback(async () => {
    setCameraError(null);

    // Try combined video and audio
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCamera(true);
      setIsVirtualMode(false);
      setProctorStatus('active');
      setActiveMessage('AI Proctoring Active ? Secure Environment');

      // Setup Web Audio Analyser
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;
      } catch (audioErr) {
        console.warn('Audio analyser setup notice:', audioErr);
      }
      return;
    } catch (combinedErr) {
      console.warn('Combined stream failed, trying separate video/audio:', combinedErr);
    }

    // Attempt video only
    let videoGot = false;
    try {
      const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = videoStream;
      if (videoRef.current) {
        videoRef.current.srcObject = videoStream;
      }
      setHasCamera(true);
      setIsVirtualMode(false);
      videoGot = true;
    } catch (vErr) {
      console.warn('Video stream failed:', vErr);
    }

    // Attempt audio only
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(audioStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
      if (streamRef.current) {
        audioStream.getAudioTracks().forEach((t) => streamRef.current.addTrack(t));
      }
    } catch (aErr) {
      console.warn('Audio stream failed:', aErr);
    }

    if (videoGot) {
      setProctorStatus('active');
      setActiveMessage('AI Proctoring Active ? Camera Connected');
    } else {
      setCameraError('Requested device not found');
      setProctorStatus('warning');
      setActiveMessage('Camera / Mic required for examination integrity.');
    }
  }, []);

  useEffect(() => {
    if (!isActive) return;

    startMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
      if (virtualIntervalRef.current) {
        clearInterval(virtualIntervalRef.current);
      }
    };
  }, [isActive, startMedia]);

  // 2. Real-time Screen Shift & Focus Detection (Debounced to prevent false positives)
  useEffect(() => {
    if (!isActive) return;

    let shiftTimeout = null;
    let blurTimeout = null;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        shiftTimeout = setTimeout(() => {
          triggerViolation(
            'screen_shift',
            'Screen shift: Navigated away from active exam tab to another window or tab.',
            false
          );
        }, 2000);
      } else {
        if (shiftTimeout) clearTimeout(shiftTimeout);
      }
    };

    const handleWindowBlur = () => {
      if (blurTimeout) clearTimeout(blurTimeout);
      blurTimeout = setTimeout(() => {
        if (!document.hasFocus() && document.hidden) {
          triggerViolation(
            'screen_shift',
            'Window focus lost: Examination window lost focus or secondary monitor accessed.',
            false
          );
        }
      }, 2500);
    };

    const handleWindowFocus = () => {
      if (blurTimeout) clearTimeout(blurTimeout);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      if (shiftTimeout) clearTimeout(shiftTimeout);
      if (blurTimeout) clearTimeout(blurTimeout);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isActive, triggerViolation]);

  // 3. Audio Stream Monitoring (Decibel Limits: Sound Alert vs Human Voice Exit)
  useEffect(() => {
    if (!isActive) return;

    let animationId;
    let humanVoiceFrames = 0;
    let soundAlertCooldown = 0;
    const HUMAN_VOICE_DB_LIMIT = 45;
    const SOUND_ALERT_DB_LIMIT = 55;

    const checkAudio = () => {
      if (analyserRef.current) {
        const analyser = analyserRef.current;
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const timeArray = new Uint8Array(analyser.fftSize);
        analyser.getByteFrequencyData(dataArray);
        analyser.getByteTimeDomainData(timeArray);

        // Compute RMS -> decibels (0-100 dB scale)
        let sqSum = 0;
        for (let i = 0; i < timeArray.length; i++) {
          const v = (timeArray[i] - 128) / 128;
          sqSum += v * v;
        }
        const rms = Math.sqrt(sqSum / timeArray.length);
        const dbLevel = Math.max(0, Math.min(100, Math.round(20 * Math.log10(rms + 1e-6) + 95)));
        setAudioLevel(dbLevel);

        // Speech-band frequency energy (~300Hz-3400Hz -> bins 2..18)
        let totalFreq = 0;
        for (let i = 0; i < dataArray.length; i++) totalFreq += dataArray[i];
        const avgFreq = totalFreq / dataArray.length;
        let speechSum = 0;
        const sStart = 2;
        const sEnd = Math.min(18, dataArray.length - 1);
        for (let i = sStart; i <= sEnd; i++) speechSum += dataArray[i];
        const speechAvg = speechSum / Math.max(1, sEnd - sStart + 1);
        const isHumanVoice = speechAvg >= 20 && speechAvg >= avgFreq * 1.1 && dbLevel >= HUMAN_VOICE_DB_LIMIT;

        if (isHumanVoice) {
          humanVoiceFrames++;
          setIsVoiceDetected(true);
          if (humanVoiceFrames >= 12) {
            triggerViolation(
              'human_voice',
              `CRITICAL VIOLATION: Human voice detected (${dbLevel} dB)! Exam exited.`,
              true
            );
            humanVoiceFrames = 0;
          }
        } else if (dbLevel >= SOUND_ALERT_DB_LIMIT) {
          humanVoiceFrames = Math.max(0, humanVoiceFrames - 1);
          setIsVoiceDetected(false);
          if (soundAlertCooldown <= 0) {
            triggerViolation(
              'sound_alert',
              `SOUND ALERT: Background sound detected (${dbLevel} dB). Please maintain silence.`,
              false
            );
            soundAlertCooldown = 180;
          }
        } else {
          setIsVoiceDetected(false);
          humanVoiceFrames = Math.max(0, humanVoiceFrames - 1);
        }
        if (soundAlertCooldown > 0) soundAlertCooldown--;
      }

      animationId = requestAnimationFrame(checkAudio);
    };

    animationId = requestAnimationFrame(checkAudio);
    return () => cancelAnimationFrame(animationId);
  }, [isActive, triggerViolation]);

  // 4. Ultra-Fast Live Snapshot Analysis (1.0s interval + 640x480 resolution for instant mobile detection)
  useEffect(() => {
    if (!isActive) return;

    let isAnalyzing = false;

    const interval = setInterval(async () => {
      // Prevent overlapping concurrent requests if one is still in-flight
      if (isAnalyzing) return;

      let base64Data = null;

      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.videoWidth > 0 && video.videoHeight > 0) {
          // Use 640x480 high-def frame so YOLO easily catches phones in hands
          const targetWidth = Math.min(640, video.videoWidth || 640);
          const targetHeight = Math.min(480, video.videoHeight || 480);
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          base64Data = canvas.toDataURL('image/jpeg', 0.70);
        }
      }

      isAnalyzing = true;
      try {
        // Send snapshot and audio metrics to backend (analyzed with YOLO11n)
        const analysis = await assignmentApi.analyzeProctorFrame(assignmentToken, {
          image_base64: base64Data,
          screen_visible: !document.hidden,
          fullscreen_active: !!document.fullscreenElement,
          audio_noise_level: audioLevel,
          voice_detected: isVoiceDetected,
          warning_count: strikesRef.current,
        });

        if (analysis?.violation_detected) {
          const isCriticalExit =
            analysis.should_terminate ||
            analysis.violation_type === 'mobile_phone' ||
            analysis.violation_type === 'multiple_persons' ||
            analysis.violation_type === 'multiple_persons_warning';

          if (isCriticalExit) {
            triggerViolation(
              analysis.violation_type || 'critical_violation',
              analysis.message || 'CRITICAL VIOLATION: Immediate exam exit triggered.',
              true
            );
          } else {
            triggerViolation(
              analysis.violation_type,
              analysis.message || 'Proctoring violation flagged.',
              false
            );
          }
        } else {
          if (strikesRef.current === 0) {
            setProctorStatus('active');
            setActiveMessage(
              isVirtualMode
                ? 'AI Proctoring Active ? Simulated Feed'
                : 'AI Proctoring Active ? Candidate Verified'
            );
          }
        }
      } catch (err) {
        console.warn('Proctor frame poll warning:', err);
      } finally {
        isAnalyzing = false;
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isActive, assignmentToken, audioLevel, isVoiceDetected, isVirtualMode, triggerViolation]);

  const startPipDrag = useCallback((clientX, clientY) => {
    const el = pipRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      dragging: true,
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top,
    };
  }, []);

  useEffect(() => {
    const moveTo = (clientX, clientY) => {
      if (!dragStateRef.current.dragging || !pipRef.current) return;
      const rect = pipRef.current.getBoundingClientRect();
      const maxX = Math.max(8, window.innerWidth - rect.width - 8);
      const maxY = Math.max(8, window.innerHeight - rect.height - 8);
      const x = Math.min(maxX, Math.max(8, clientX - dragStateRef.current.offsetX));
      const y = Math.min(maxY, Math.max(8, clientY - dragStateRef.current.offsetY));
      setPipPos({ left: x, top: y });
    };
    const onMouseMove = (e) => moveTo(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches && e.touches[0]) moveTo(e.touches[0].clientX, e.touches[0].clientY);
    };
    const stopDrag = () => {
      dragStateRef.current.dragging = false;
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', stopDrag);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', stopDrag);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', stopDrag);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', stopDrag);
    };
  }, []);

  return (
    <div
      ref={pipRef}
      title="Drag to move camera anywhere on screen"
      onMouseDown={(e) => {
        if (e.target.closest('button')) return;
        startPipDrag(e.clientX, e.clientY);
      }}
      onTouchStart={(e) => {
        if (e.target.closest('button') || !e.touches[0]) return;
        startPipDrag(e.touches[0].clientX, e.touches[0].clientY);
      }}
      className="live-proctoring-feed-s1" style={{ ...(pipPos ? { left: `${pipPos.left}px`, top: `${pipPos.top}px`, right: 'auto', bottom: 'auto' } : {}), border: `2px solid ${
          proctorStatus === 'violation'
            ? '#ef4444'
            : proctorStatus === 'warning'
            ? '#f59e0b'
            : '#10b981'
        }` }}
    >
      {/* Video Container */}
      <div className="live-proctoring-feed-s2" >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="live-proctoring-feed-s3" style={{ opacity: hasCamera ? 1 : 0.2 }}
        />
        <canvas ref={canvasRef} className="live-proctoring-feed-s4"  />

        {/* Live scanning overlay grid */}
        <div
          className="live-proctoring-feed-s5" 
        >
          <div className="live-proctoring-feed-s6" >
            <span
              className="live-proctoring-feed-s7" style={{ color: proctorStatus === 'violation' ? '#ef4444' : '#10b981' }}
            >
              <span
                className="live-proctoring-feed-s8" style={{ background: proctorStatus === 'violation' ? '#ef4444' : '#10b981' }}
              />
              LIVE AI PROCTOR
            </span>

            {/* Strikes Counter */}
            <span
              className="live-proctoring-feed-s9" style={{ color: strikes >= 2 ? '#ef4444' : strikes > 0 ? '#f59e0b' : '#94a3b8' }}
            >
              Strikes: {strikes}/3
            </span>
          </div>

          {/* Audio Visualizer Level */}
          <div
            className="live-proctoring-feed-s10" 
          >
            <Mic size={12} color={audioLevel > 50 ? '#f59e0b' : '#38bdf8'} />
            <div className="live-proctoring-feed-s11" >
              <div
                className="live-proctoring-feed-s12" style={{ width: `${Math.min(100, (audioLevel / 80) * 100)}%`, background: audioLevel > 55 ? '#ef4444' : '#38bdf8' }}
              />
            </div>
          </div>
        </div>

        {/* When Camera device is not found or error */}
        {!hasCamera && (
          <div
            className="live-proctoring-feed-s13" 
          >
            <CameraOff size={24} className="live-proctoring-feed-s14"  />
            <span className="live-proctoring-feed-s15" >
              {cameraError || 'Requested device not found'}
            </span>
            <div className="live-proctoring-feed-s16" >
              <button
                type="button"
                onClick={startMedia}
                className="live-proctoring-feed-s17" 
              >
                Retry
              </button>
              <button
                type="button"
                onClick={startVirtualFeed}
                className="live-proctoring-feed-s18" 
              >
                Use Virtual
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="live-proctoring-feed-s19" >
        <p
          className="live-proctoring-feed-s20" style={{ color:
              proctorStatus === 'violation'
                ? '#f87171'
                : proctorStatus === 'warning'
                ? '#fbbf24'
                : '#94a3b8', fontWeight: proctorStatus === 'active' ? 500 : 700 }}
        >
          {activeMessage}
        </p>
      </div>
    </div>
  );
};

export default LiveProctoringFeed;
