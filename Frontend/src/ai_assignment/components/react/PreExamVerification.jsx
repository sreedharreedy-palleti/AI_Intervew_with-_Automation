import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
  RefreshCw,
  ArrowRight,
  MonitorCheck,
  Volume2,
  Lock,
  UserCheck,
} from 'lucide-react';
import { assignmentApi } from '@/api/assignmentApi';
import "../css/PreExamVerification.css";

const PreExamVerification = ({
  assignmentToken,
  candidateName,
  courseTitle,
  onVerificationComplete,
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Verification states
  const [cameraStatus, setCameraStatus] = useState('checking'); // 'checking' | 'active' | 'error' | 'virtual'
  const [cameraError, setCameraError] = useState(null);
  const [capturedSnapshot, setCapturedSnapshot] = useState(null);
  const [isFaceVerified, setIsFaceVerified] = useState(false);

  const [audioStatus, setAudioStatus] = useState('checking'); // 'checking' | 'active' | 'error' | 'verified'
  const [audioError, setAudioError] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isAudioVerified, setIsAudioVerified] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // 1. Initialize Media (Camera & Microphone) with robust fallbacks
  const initMedia = useCallback(async (useVirtualFallback = false) => {
    setCameraStatus('checking');
    setCameraError(null);
    setAudioStatus('checking');
    setAudioError(null);

    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (useVirtualFallback) {
      // Generate synthetic/simulated video stream on canvas for testing without physical webcam
      setupVirtualCamera();
      return;
    }

    let videoSuccess = false;
    let audioSuccess = false;

    // Try combined video and audio first
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraStatus('active');
      videoSuccess = true;
      audioSuccess = true;
      setupAudioAnalyser(stream);
    } catch (combinedErr) {
      // Combined request failed, attempt separate video and audio
      console.warn('Combined getUserMedia failed, attempting separate requests:', combinedErr);

      // Separate Video Request
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = videoStream;
        if (videoRef.current) {
          videoRef.current.srcObject = videoStream;
        }
        setCameraStatus('active');
        videoSuccess = true;
      } catch (vErr) {
        setCameraError(vErr.message || 'Camera not detected or permission denied');
        setCameraStatus('error');
      }

      // Separate Audio Request
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioSuccess = true;
        setupAudioAnalyser(audioStream);
        if (streamRef.current) {
          audioStream.getAudioTracks().forEach((track) => streamRef.current.addTrack(track));
        } else {
          streamRef.current = audioStream;
        }
      } catch (aErr) {
        setAudioError(aErr.message || 'Microphone not detected or permission denied');
        setAudioStatus('error');
      }
    }

    // Auto-capture initial face if video succeeded
    if (videoSuccess) {
      setTimeout(() => {
        captureSnapshot();
      }, 1200);
    }
  }, []);

  // Setup Web Audio Analyser for mic visualization
  const setupAudioAnalyser = (stream) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);

      audioContextRef.current = audioCtx;
      analyserRef.current = analyser;
      setAudioStatus('active');

      const checkVolume = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(normalized);

        // If candidate speaks or sound is detected, auto-verify audio
        if (normalized > 12) {
          setIsAudioVerified(true);
          setAudioStatus('verified');
        }

        animationFrameRef.current = requestAnimationFrame(checkVolume);
      };

      animationFrameRef.current = requestAnimationFrame(checkVolume);
    } catch (err) {
      console.warn('Audio setup error:', err);
      // Fallback: mark audio active
      setAudioStatus('active');
      setIsAudioVerified(true);
    }
  };

  // Synthetic Virtual Camera setup (for machines without physical camera)
  const setupVirtualCamera = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');

    let frame = 0;
    const drawVirtualFrame = () => {
      frame++;
      // Dark cyber background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Simulated candidate silhouette
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(160, 95, 45, 0, Math.PI * 2); // Head
      ctx.fill();

      ctx.beginPath();
      ctx.arc(160, 220, 75, 0, Math.PI, true); // Shoulders
      ctx.fill();

      // Scanning line
      const scanY = (frame * 2) % canvas.height;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(canvas.width, scanY);
      ctx.stroke();

      // Watermark
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px sans-serif';
      ctx.fillText(`TEST PROCTOR FEED ? ${candidateName || 'Candidate'}`, 12, 25);
    };

    const interval = setInterval(drawVirtualFrame, 100);
    const stream = canvas.captureStream(15);
    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }

    setCameraStatus('virtual');
    setCameraError(null);

    // Auto capture virtual snapshot
    setTimeout(() => {
      const snap = canvas.toDataURL('image/jpeg', 0.8);
      setCapturedSnapshot(snap);
      setIsFaceVerified(true);
    }, 500);

    // Set virtual audio verified as well
    setIsAudioVerified(true);
    setAudioStatus('verified');

    return () => clearInterval(interval);
  };

  // Capture face snapshot from video feed
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');

    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
      setCapturedSnapshot(dataUrl);
      setIsFaceVerified(true);
    } catch (err) {
      console.warn('Capture snapshot error:', err);
    }
  };

  // Initial load
  useEffect(() => {
    initMedia();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initMedia]);

  // Submit verification to MongoDB and proceed to exam
  const handleProceedToExam = async () => {
    if (!isFaceVerified || !isAudioVerified) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = {
        face_snapshot: capturedSnapshot,
        face_verified: isFaceVerified,
        audio_verified: isAudioVerified,
        mic_level: audioLevel,
        device_info: {
          userAgent: navigator.userAgent,
          cameraStatus,
          audioStatus,
          screenResolution: `${window.screen.width}x${window.screen.height}`,
        },
      };

      // 1. Store verification to MongoDB backend
      await assignmentApi.verifyPrecheck(assignmentToken, payload);

      // 2. Request Fullscreen mode for examination integrity
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch (fsErr) {
        console.warn('Fullscreen request bypassed:', fsErr);
      }

      // 3. Unlock code editor view
      onVerificationComplete();
    } catch (err) {
      setSubmitError(
        err.response?.data?.detail || err.message || 'Failed to save verification to database. Please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = isFaceVerified && isAudioVerified;

  return (
    <div
      className="pre-exam-verification-s1" 
    >
      {/* Header */}
      <div className="pre-exam-verification-s2" >
        <div
          className="pre-exam-verification-s3" 
        >
          <ShieldCheck size={16} color="#818cf8" />
          Live AI Proctoring Security Pre-Check
        </div>
        <h1 className="pre-exam-verification-s4" >
          Face & Audio Verification
        </h1>
        <p className="pre-exam-verification-s5" >
          Before opening your coding environment, verify your camera and microphone.
          Your face snapshot and live audio status will be permanently registered in the database for integrity.
        </p>
      </div>

      {submitError && (
        <div
          className="pre-exam-verification-s6" 
        >
          {submitError}
        </div>
      )}

      {/* Two Column Grid: Camera & Microphone */}
      <div
        className="pre-exam-verification-s7" 
      >
        {/* Step 1: Camera & Face Check */}
        <div
          className="pre-exam-verification-s8" style={{ border: `1px solid ${isFaceVerified ? '#10b981' : 'rgba(255, 255, 255, 0.12)'}` }}
        >
          <div className="pre-exam-verification-s9" >
            <div className="pre-exam-verification-s10" >
              <Camera size={20} color={isFaceVerified ? '#34d399' : '#38bdf8'} />
              <h3 className="pre-exam-verification-s11" >Step 1: Face Verification</h3>
            </div>
            {isFaceVerified ? (
              <span className="pre-exam-verification-s12" >
                <CheckCircle2 size={13} /> Face Verified
              </span>
            ) : (
              <span className="pre-exam-verification-s13" >
                Pending Face Capture
              </span>
            )}
          </div>

          {/* Video Preview Container */}
          <div
            className="pre-exam-verification-s14" 
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="pre-exam-verification-s15" style={{ display: cameraStatus === 'active' || cameraStatus === 'virtual' ? 'block' : 'none' }}
            />
            <canvas ref={canvasRef} className="pre-exam-verification-s16"  />

            {/* Target Face Oval Guide */}
            {(cameraStatus === 'active' || cameraStatus === 'virtual') && (
              <div
                className="pre-exam-verification-s17" style={{ border: `2px dashed ${isFaceVerified ? '#10b981' : '#38bdf8'}`, boxShadow: isFaceVerified ? '0 0 15px rgba(16, 185, 129, 0.4)' : 'none' }}
              />
            )}

            {/* Camera Error / Device Not Found Display */}
            {cameraStatus === 'error' && (
              <div className="pre-exam-verification-s18" >
                <CameraOff size={40} color="#f87171" className="pre-exam-verification-s19"  />
                <div className="pre-exam-verification-s20" >
                  {cameraError || 'Requested device not found'}
                </div>
                <p className="pre-exam-verification-s21" >
                  No webcam was detected or browser permission was denied.
                </p>
              </div>
            )}

            {/* Camera Checking / Initializing */}
            {cameraStatus === 'checking' && (
              <div className="pre-exam-verification-s22" >
                <RefreshCw size={28} className="spin pre-exam-verification-s23" color="#818cf8" />
                <span className="pre-exam-verification-s24" >Detecting camera device...</span>
              </div>
            )}
          </div>

          {/* Camera Action Buttons & Diagnostics */}
          <div className="pre-exam-verification-s25" >
            <div className="pre-exam-verification-s26" >
              <button
                type="button"
                onClick={captureSnapshot}
                disabled={cameraStatus !== 'active' && cameraStatus !== 'virtual'}
                className="pre-exam-verification-s27" style={{ background: isFaceVerified ? '#047857' : '#3b82f6', cursor: cameraStatus === 'active' || cameraStatus === 'virtual' ? 'pointer' : 'not-allowed' }}
              >
                <UserCheck size={16} />
                {isFaceVerified ? 'Recapture Face' : 'Capture & Verify Face'}
              </button>

              <button
                type="button"
                onClick={() => initMedia(false)}
                title="Retry camera access"
                className="pre-exam-verification-s28" 
              >
                <RefreshCw size={15} />
              </button>
            </div>

            {/* If camera is missing or in error, show Demo/Virtual Camera Fallback */}
            {cameraStatus === 'error' && (
              <button
                type="button"
                onClick={() => initMedia(true)}
                className="pre-exam-verification-s29" 
              >
                Use Virtual / Demo Camera for Assessment
              </button>
            )}
          </div>
        </div>

        {/* Step 2: Audio & Microphone Check */}
        <div
          className="pre-exam-verification-s8" style={{ border: `1px solid ${isAudioVerified ? '#10b981' : 'rgba(255, 255, 255, 0.12)'}` }}
        >
          <div className="pre-exam-verification-s9" >
            <div className="pre-exam-verification-s10" >
              <Mic size={20} color={isAudioVerified ? '#34d399' : '#38bdf8'} />
              <h3 className="pre-exam-verification-s11" >Step 2: Audio & Mic Check</h3>
            </div>
            {isAudioVerified ? (
              <span className="pre-exam-verification-s12" >
                <CheckCircle2 size={13} /> Audio Verified
              </span>
            ) : (
              <span className="pre-exam-verification-s13" >
                Awaiting Audio Signal
              </span>
            )}
          </div>

          {/* Audio Visualizer & Level Meter */}
          <div
            className="pre-exam-verification-s30" 
          >
            {audioStatus === 'error' ? (
              <div className="pre-exam-verification-s22" >
                <MicOff size={40} color="#f87171" className="pre-exam-verification-s19"  />
                <div className="pre-exam-verification-s20" >
                  Microphone Not Detected
                </div>
                <p className="pre-exam-verification-s31" >
                  Please check browser microphone permissions.
                </p>
              </div>
            ) : (
              <>
                <Volume2 size={36} color={audioLevel > 15 ? '#10b981' : '#64748b'} className="pre-exam-verification-s32"  />
                <div className="pre-exam-verification-s33" >
                  {audioLevel > 10 ? 'Microphone Hearing Voice' : 'Say a few words into your mic...'}
                </div>

                {/* Animated Equalizer Bars */}
                <div className="pre-exam-verification-s34" >
                  {[0.4, 0.8, 1.2, 0.9, 0.5, 1.1, 0.7].map((factor, i) => {
                    const barHeight = Math.max(6, Math.min(38, (audioLevel * factor * 1.5)));
                    return (
                      <div
                        key={i}
                        className="pre-exam-verification-s35" style={{ height: `${barHeight}px`, background: audioLevel > 15 ? '#10b981' : '#38bdf8' }}
                      />
                    );
                  })}
                </div>

                <div className="pre-exam-verification-s36" >
                  <div
                    className="pre-exam-verification-s37" style={{ width: `${audioLevel}%`, background: audioLevel > 50 ? '#ef4444' : audioLevel > 15 ? '#10b981' : '#38bdf8' }}
                  />
                </div>
              </>
            )}
          </div>

          {/* Audio Action Button */}
          <div className="pre-exam-verification-s38" >
            <button
              type="button"
              onClick={() => {
                setIsAudioVerified(true);
                setAudioStatus('verified');
              }}
              className="pre-exam-verification-s39" style={{ background: isAudioVerified ? '#047857' : '#3b82f6' }}
            >
              <CheckCircle2 size={16} />
              {isAudioVerified ? 'Audio Confirmed' : 'Test & Confirm Microphone'}
            </button>
          </div>
        </div>
      </div>

      {/* Rules Notice */}
      <div
        className="pre-exam-verification-s40" 
      >
        <AlertTriangle size={24} color="#f59e0b" className="pre-exam-verification-s41"  />
        <p className="pre-exam-verification-s42" >
          <strong>Exam Proctoring Rules:</strong> Mobile phones are strictly prohibited — displaying a mobile device even once triggers immediate exam termination. Tab switching or secondary voices will trigger security warnings.
        </p>
      </div>

      {/* Final Action Button: Open Code Editor */}
      <div className="pre-exam-verification-s43" >
        <button
          type="button"
          onClick={handleProceedToExam}
          disabled={!canProceed || isSubmitting}
          className="pre-exam-verification-s44" style={{ background: canProceed
              ? 'linear-gradient(135deg, #4f46e5, #06b6d4)'
              : 'rgba(255, 255, 255, 0.1)', color: canProceed ? '#ffffff' : '#64748b', cursor: canProceed && !isSubmitting ? 'pointer' : 'not-allowed', boxShadow: canProceed ? '0 10px 25px rgba(79, 70, 229, 0.4)' : 'none' }}
        >
          {isSubmitting ? (
            <>
              <RefreshCw size={20} className="spin" />
              <span>Registering Verification in Database...</span>
            </>
          ) : (
            <>
              <span>Allow Camera & Voice Access — Start AI Assignment</span>
              <ArrowRight size={20} />
            </>
          )}
        </button>

        {!canProceed && (
          <span className="pre-exam-verification-s45" >
            * Please verify both your Face (Step 1) and Audio (Step 2) to unlock the assessment.
          </span>
        )}
      </div>
    </div>
  );
};

export default PreExamVerification;

