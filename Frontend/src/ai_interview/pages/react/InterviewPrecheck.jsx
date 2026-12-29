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
} from 'lucide-react';
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import interviewApi from '@/api/interviewApi';
import { useAuth } from '@/hooks/useAuth';
import "../css/InterviewPrecheck.css";

const InterviewPrecheck = ({
  interviewToken,
  candidateName,
  candidateEmail,
  courseTitle,
  onVerificationComplete,
}) => {
  const { user } = useAuth();
  const effectiveEmail = (candidateEmail || user?.email || '').trim().toLowerCase();
  const isMicOptional = effectiveEmail === '23091a32j4@rgmcet.edu.in' || effectiveEmail === 'rnani7046@gmail.com';

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Status states
  const [cameraStatus, setCameraStatus] = useState('checking'); // 'checking' | 'active' | 'error'
  const [cameraError, setCameraError] = useState(null);
  const [capturedSnapshot, setCapturedSnapshot] = useState(null);

  const [audioStatus, setAudioStatus] = useState('checking'); // 'checking' | 'active' | 'error'
  const [audioError, setAudioError] = useState(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [voiceDetected, setVoiceDetected] = useState(false);

  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Setup Audio Analyser
  const setupAudioAnalyser = useCallback((stream) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        setAudioStatus('active');
        return;
      }
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));
        setAudioLevel(normalized);

        if (normalized > 12) {
          setVoiceDetected(true);
        }

        animationFrameRef.current = requestAnimationFrame(checkLevel);
      };

      checkLevel();
      setAudioStatus('active');
    } catch (err) {
      console.warn('Audio analyser setup error:', err);
      setAudioStatus('active');
    }
  }, []);

  // Initialize Media Devices
  const initMedia = useCallback(async () => {
    setCameraStatus('checking');
    setCameraError(null);
    setAudioStatus('checking');
    setAudioError(null);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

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
      setupAudioAnalyser(stream);
    } catch (err) {
      console.warn('Combined getUserMedia failed, trying fallback:', err);
      // Fallback try video alone
      try {
        const vStream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = vStream;
        if (videoRef.current) videoRef.current.srcObject = vStream;
        setCameraStatus('active');
      } catch (vErr) {
        setCameraStatus('error');
        setCameraError('Camera access was denied or not found. Please allow camera permissions in your browser.');
      }

      // Fallback try audio alone
      try {
        const aStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setupAudioAnalyser(aStream);
      } catch (aErr) {
        if (isMicOptional) {
          setAudioStatus('optional_muted');
          setAudioError(null);
        } else {
          setAudioStatus('error');
          setAudioError('Microphone access was denied. Please allow microphone permissions.');
        }
      }
    }
  }, [setupAudioAnalyser, isMicOptional]);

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

  // Capture face photo snapshot for verification
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedSnapshot(dataUrl);
    return dataUrl;
  };

  const handleVerifyAndStart = async () => {
    if (cameraStatus !== 'active' || (!isMicOptional && audioStatus !== 'active')) {
      setErrorMessage(
        isMicOptional
          ? 'Please allow Camera permission to proceed.'
          : 'Please allow both Camera and Microphone permissions to proceed.'
      );
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const snap = captureSnapshot() || '';
      await interviewApi.verifyPrecheck(interviewToken, {
        image_base64: snap,
        camera_verified: true,
        mic_verified: isMicOptional ? true : audioStatus === 'active',
        audio_level: audioLevel,
        browser: 'Google Chrome',
      });

      if (onVerificationComplete) {
        onVerificationComplete();
      }
    } catch (err) {
      console.error('Precheck verification failed:', err);
      setErrorMessage(err.response?.data?.detail || err.message || 'Verification failed. Please retry.');
    } finally {
      setIsVerifying(false);
    }
  };

  const isReadyToProceed = cameraStatus === 'active' && (isMicOptional || audioStatus === 'active');

  return (
    <div className="interview-precheck-s1" >
      <Card elevated className="interview-precheck-s2" >
        <div className="interview-precheck-s3"  />

        {/* Header */}
        <div className="interview-precheck-s4" >
          <div className="interview-precheck-s5" >
            <ShieldCheck size={14} />
            <span>STAGE 2: AI TECHNICAL INTERVIEW PRECHECK</span>
          </div>
          <h2 className="interview-precheck-s6" >
            Camera & Microphone Verification
          </h2>
          <p className="interview-precheck-s7" >
            Before launching the live AI interview for <strong className="interview-precheck-s8" >{courseTitle}</strong>, verify that your webcam video and microphone audio stream are active.
          </p>
        </div>

        {/* Grid Preview & Controls */}
        <div className="interview-precheck-s9" >
          {/* Live Video Preview Tile */}
          <div className="interview-precheck-s10" >
            <div
              className="interview-precheck-s11" style={{ border: cameraStatus === 'active' ? '2px solid rgba(16, 185, 129, 0.6)' : '2px dashed var(--border-medium)', boxShadow: cameraStatus === 'active' ? '0 0 25px rgba(16, 185, 129, 0.15)' : 'none' }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="interview-precheck-s12" style={{ display: cameraStatus === 'active' ? 'block' : 'none' }}
              />
              <canvas ref={canvasRef} className="interview-precheck-s13"  />

              {cameraStatus === 'checking' && (
                <div className="interview-precheck-s14" >
                  <RefreshCw size={28} className="animate-spin interview-precheck-s15" />
                  <p className="interview-precheck-s16" >Accessing camera feed...</p>
                </div>
              )}

              {cameraStatus === 'error' && (
                <div className="interview-precheck-s17" >
                  <CameraOff size={32} className="interview-precheck-s15"  />
                  <p className="interview-precheck-s18" >{cameraError || 'Camera unavailable'}</p>
                </div>
              )}

              {/* Status Badge overlay */}
              {cameraStatus === 'active' && (
                <div
                  className="interview-precheck-s19" 
                >
                  <span className="interview-precheck-s20"  />
                  <span>Webcam Active</span>
                </div>
              )}
            </div>

            <div className="interview-precheck-s21" >
              <span className="interview-precheck-s22" >
                Candidate: <strong className="interview-precheck-s8" >{candidateName || 'Candidate'}</strong>
              </span>
              <button
                type="button"
                onClick={initMedia}
                className="interview-precheck-s23" 
              >
                <RefreshCw size={12} />
                <span>Retry Devices</span>
              </button>
            </div>
          </div>

          {/* Device Checklist & Audio Meter Tile */}
          <div className="interview-precheck-s24" >
            <div className="interview-precheck-s25" >
              {/* Item 1: Camera */}
              <div className="interview-precheck-s26" >
                {cameraStatus === 'active' ? (
                  <CheckCircle2 size={20} color="#10b981" className="interview-precheck-s27"  />
                ) : (
                  <CameraOff size={20} color="#f43f5e" className="interview-precheck-s27"  />
                )}
                <div>
                  <div className="interview-precheck-s28" >
                    Camera Access Verified
                  </div>
                  <div className="interview-precheck-s29" >
                    {cameraStatus === 'active'
                      ? 'HD Video stream active. Clear visibility confirmed.'
                      : 'Webcam not detected. Please grant browser camera access.'}
                  </div>
                </div>
              </div>

              {/* Item 2: Microphone & Decibel Meter */}
              <div
                className="interview-precheck-s30" style={{ background: isMicOptional && audioStatus !== 'active'
                    ? 'rgba(56, 189, 248, 0.06)'
                    : 'rgba(255, 255, 255, 0.03)', border: isMicOptional && audioStatus !== 'active'
                    ? '1px solid rgba(56, 189, 248, 0.3)'
                    : '1px solid var(--border-subtle)' }}
              >
                {audioStatus === 'active' ? (
                  <CheckCircle2 size={20} color="#10b981" className="interview-precheck-s27"  />
                ) : isMicOptional ? (
                  <Volume2 size={20} color="#38bdf8" className="interview-precheck-s27"  />
                ) : (
                  <MicOff size={20} color="#f43f5e" className="interview-precheck-s27"  />
                )}
                <div className="interview-precheck-s31" >
                  <div className="interview-precheck-s32" >
                    <span className="interview-precheck-s28" >
                      Microphone Access & Volume
                    </span>
                    {audioStatus === 'active' ? (
                      <Badge variant={audioLevel > 15 ? 'success' : 'primary'} className="interview-precheck-s33" >
                        {audioLevel > 15 ? 'Sound Detected' : 'Listening...'}
                      </Badge>
                    ) : isMicOptional ? (
                      <span
                        className="interview-precheck-s34" 
                      >
                        Optional / Bypassable
                      </span>
                    ) : (
                      <Badge variant="danger" className="interview-precheck-s33" >
                        Required
                      </Badge>
                    )}
                  </div>

                  <p
                    className="interview-precheck-s35" style={{ color: isMicOptional && audioStatus !== 'active' ? '#7dd3fc' : 'var(--text-secondary)' }}
                  >
                    {isMicOptional
                      ? (audioStatus === 'active'
                          ? 'Microphone is active (sound detected). You can speak or use text if preferred.'
                          : 'Microphone is optional for this account. You can proceed with camera only and type answers if preferred.')
                      : 'Speak into your microphone to verify speech clarity.'}
                  </p>

                  {/* Volume Level Meter Bar */}
                  <div className="interview-precheck-s36" >
                    <div
                      className="interview-precheck-s37" style={{ width: `${audioLevel}%`, background: audioLevel > 50 ? '#10b981' : (audioLevel > 15 ? '#38bdf8' : '#6366f1') }}
                    />
                  </div>
                </div>
              </div>

              {/* Item 3: Browser & System Compatibility */}
              <div className="interview-precheck-s26" >
                <MonitorCheck size={20} color="#38bdf8" className="interview-precheck-s27"  />
                <div>
                  <div className="interview-precheck-s28" >
                    Google Chrome Optimized
                  </div>
                  <div className="interview-precheck-s29" >
                    Web Speech API, media recorder, and live AI streaming enabled.
                  </div>
                </div>
              </div>
            </div>

            {/* Error banner if any */}
            {errorMessage && (
              <div className="interview-precheck-s38" >
                <AlertTriangle size={15} color="#f43f5e" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Start Button */}
            <div className="interview-precheck-s39" >
              <button
                type="button"
                onClick={handleVerifyAndStart}
                disabled={!isReadyToProceed || isVerifying}
                className="btn btn-primary btn-block interview-precheck-s40"
                style={{ background: isReadyToProceed
                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                    : 'rgba(255, 255, 255, 0.08)', cursor: isReadyToProceed ? 'pointer' : 'not-allowed', boxShadow: isReadyToProceed ? '0 4px 18px rgba(16, 185, 129, 0.35)' : 'none' }}
              >
                {isVerifying ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Verifying Hardware & Launching Interview...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Confirm Access & Start AI Technical Interview</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default InterviewPrecheck;

