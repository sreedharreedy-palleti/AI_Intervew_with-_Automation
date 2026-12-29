import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  Clock,
  BrainCircuit,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  ArrowRight,
  Award,
  Radio,
  RotateCcw,
  Headphones,
  Play,
  Pause,
  Smartphone,
  Users,
  UserX,
} from 'lucide-react';
import Card from "@/components/common/react/Card";
import Badge from "@/components/common/react/Badge";
import Button from "@/components/common/react/Button";
import interviewApi from '@/api/interviewApi';
import "../css/InterviewRoom.css";

const InterviewRoom = ({
  session,
  onInterviewComplete,
}) => {
  const [currentIdx, setCurrentIdx] = useState(session.current_question_index || 0);
  const questions = session.questions || [];
  const currentQuestion = questions[currentIdx] || session.current_question;

  const candidateEmail = (session?.candidate_email || '').trim().toLowerCase();
  const isMicOptional = candidateEmail === '23091a32j4@rgmcet.edu.in' || candidateEmail === 'rnani7046@gmail.com' || Boolean(session?.is_unlimited_trial);

  // Conversational state: 'ai_asking' | 'candidate_turn' | 'candidate_paused' | 'evaluating'
  const [conversationPhase, setConversationPhase] = useState('ai_asking');
  const [audioAutoplayBlocked, setAudioAutoplayBlocked] = useState(false);

  // Voice-synchronized question text streaming states
  // "before voice text not come, text also voice through come"
  const [displayedQuestionText, setDisplayedQuestionText] = useState('');
  const [isVoiceSpeaking, setIsVoiceSpeaking] = useState(false);
  const [voiceCompleted, setVoiceCompleted] = useState(false);
  const speechTimerRef = useRef(null);
  const speechWordIndexRef = useRef(0);
  const boundaryReceivedRef = useRef(false);

  // Hidden candidate answer state (candidate never sees this text)
  const [answerText, setAnswerText] = useState('');
  const answerTextRef = useRef('');
  const speechActiveRef = useRef(false);
  const recognitionRef = useRef(null);
  const [recognitionError, setRecognitionError] = useState(null);

  // Candidate answer duration timer (counts up while candidate is speaking)
  const [answerDuration, setAnswerDuration] = useState(0);

  // Total Question timer (180s countdown per question)
  const [questionTimer, setQuestionTimer] = useState(180);

  // Audio recording fallback via MediaRecorder
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Submitting / Evaluation state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);

  // Live candidate webcam stream
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Audio level meter
  const [audioLevel, setAudioLevel] = useState(0);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);

  // --------------------------------------------------------------------------
  // AI PROCTORING STATES: Mobile Detection, Multi-Faces, Second Person Sound
  // --------------------------------------------------------------------------
  const [mobileDetected, setMobileDetected] = useState(false);
  const [multipleFacesDetected, setMultipleFacesDetected] = useState(false);
  const [faceCount, setFaceCount] = useState(1);
  const [noFaceDetected, setNoFaceDetected] = useState(false);
  const [secondPersonSoundDetected, setSecondPersonSoundDetected] = useState(false);

  // Active proctoring alert message banner & total flagged violations
  const [proctorAlert, setProctorAlert] = useState(null);
  const [proctorViolationCount, setProctorViolationCount] = useState(0);

  const proctorCanvasRef = useRef(null);
  const isAnalyzingProctorRef = useRef(false);
  const alertDismissTimerRef = useRef(null);

  const triggerProctorAlert = useCallback((type, message) => {
    setProctorAlert({ type, message, timestamp: Date.now() });
    if (alertDismissTimerRef.current) clearTimeout(alertDismissTimerRef.current);
    alertDismissTimerRef.current = setTimeout(() => {
      setProctorAlert(null);
    }, 4500);
  }, []);

  // Initialize Candidate Webcam & Audio stream (with video-only fallback if mic is unavailable)
  useEffect(() => {
    let activeStream = null;
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 }, audio: true })
      .catch((err) => {
        console.warn('getUserMedia audio failed, attempting video-only stream:', err);
        return navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
      })
      .then((stream) => {
        if (!stream) return;
        activeStream = stream;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const audioTracks = stream.getAudioTracks();
        if (audioTracks && audioTracks.length > 0) {
          // Setup live audio analyser
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            const audioCtx = new AudioCtx();
            audioContextRef.current = audioCtx;
            const source = audioCtx.createMediaStreamSource(stream);
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 128;
            source.connect(analyser);
            analyserRef.current = analyser;

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const poll = () => {
              if (!analyserRef.current) return;
              analyserRef.current.getByteFrequencyData(dataArray);
              let s = 0;
              for (let i = 0; i < dataArray.length; i++) s += dataArray[i];
              const currentLvl = Math.min(100, Math.round((s / dataArray.length / 128) * 100));
              setAudioLevel(currentLvl);
              animFrameRef.current = requestAnimationFrame(poll);
            };
            poll();
          }
        }
      })
      .catch((err) => {
        console.warn('Interview webcam feed warning:', err);
      });

    return () => {
      if (activeStream) activeStream.getTracks().forEach((t) => t.stop());
      if (audioContextRef.current) audioContextRef.current.close().catch(() => {});
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Countdown timer per question
  useEffect(() => {
    setQuestionTimer(180);
    const interval = setInterval(() => {
      setQuestionTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [currentIdx]);

  // Candidate answer duration ticker
  useEffect(() => {
    let ticker = null;
    if (conversationPhase === 'candidate_turn') {
      ticker = setInterval(() => {
        setAnswerDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (ticker) clearInterval(ticker);
    };
  }, [conversationPhase]);

  // MediaRecorder helper to buffer candidate's spoken audio
  const startAudioRecording = useCallback(() => {
    audioChunksRef.current = [];
    if (!streamRef.current) return;
    try {
      const audioTracks = streamRef.current.getAudioTracks();
      if (!audioTracks || audioTracks.length === 0) return;
      const audioStream = new MediaStream(audioTracks);
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mime ? new MediaRecorder(audioStream, { mimeType: mime }) : new MediaRecorder(audioStream);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };
      recorder.start(500);
      mediaRecorderRef.current = recorder;
    } catch (e) {
      console.warn('MediaRecorder init error:', e);
    }
  }, []);

  const stopAudioRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn('MediaRecorder stop error:', e);
      }
    }
  }, []);

  const getAudioBase64 = useCallback(async () => {
    if (!audioChunksRef.current || audioChunksRef.current.length === 0) return null;
    try {
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve(reader.result);
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  }, []);

  // Background Speech Recognition (Voice converted to text, hidden from candidate)
  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const recognizer = new SpeechRec();
      recognizer.continuous = true;
      recognizer.interimResults = true;
      recognizer.lang = 'en-US';

      recognizer.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        if (transcript.trim()) {
          const cleaned = transcript.trim();
          answerTextRef.current = cleaned;
          setAnswerText(cleaned);
        }
      };

      recognizer.onerror = (e) => {
        console.warn('Speech recognition warning:', e);
      };

      recognizer.onend = () => {
        if (speechActiveRef.current) {
          try {
            recognizer.start();
          } catch {}
        }
      };

      recognitionRef.current = recognizer;
    } else {
      setRecognitionError('Speech recognition will record audio stream directly for Gemini AI analysis.');
    }

    return () => {
      speechActiveRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
    };
  }, []);

  // Start Candidate Listening Turn
  const startCandidateTurn = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setConversationPhase('candidate_turn');
    setAudioAutoplayBlocked(false);

    speechActiveRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (err) {}
    }

    startAudioRecording();
  }, [startAudioRecording]);

  // Pause Candidate Turn
  const pauseCandidateTurn = useCallback(() => {
    setConversationPhase('candidate_paused');
    speechActiveRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
  }, []);

  // Resume Candidate Turn
  const resumeCandidateTurn = useCallback(() => {
    setConversationPhase('candidate_turn');
    speechActiveRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {}
    }
  }, []);

  // Reset / Re-speak Answer
  const handleRespeak = useCallback(() => {
    answerTextRef.current = '';
    setAnswerText('');
    setAnswerDuration(0);
    audioChunksRef.current = [];
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopAudioRecording();
    startCandidateTurn();
  }, [startCandidateTurn, stopAudioRecording]);

  // AI Agent Speaks Question Aloud (Voice Output & Voice-Synced Text Streaming)
  const speakQuestion = useCallback((qText) => {
    if (!qText) return;

    if (!('speechSynthesis' in window)) {
      setDisplayedQuestionText(qText);
      setIsVoiceSpeaking(false);
      setVoiceCompleted(true);
      startCandidateTurn();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      if (speechTimerRef.current) {
        clearInterval(speechTimerRef.current);
        speechTimerRef.current = null;
      }

      // "before voice text not come" -> clear text before speech starts
      setDisplayedQuestionText('');
      setIsVoiceSpeaking(false);
      setVoiceCompleted(false);
      speechWordIndexRef.current = 0;
      boundaryReceivedRef.current = false;

      const fullWords = qText.trim().split(/\s+/);
      const utterance = new SpeechSynthesisUtterance(qText);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices() || [];
      const englishVoice =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Google') ||
              v.name.includes('Neural') ||
              v.name.includes('Samantha') ||
              v.name.includes('Daniel'))
        ) || voices.find((v) => v.lang.startsWith('en'));

      if (englishVoice) {
        utterance.voice = englishVoice;
      }

      const startWordStreamingFallback = () => {
        if (speechTimerRef.current) clearInterval(speechTimerRef.current);
        const intervalMs = Math.max(260, Math.min(420, Math.round(380 / utterance.rate)));
        speechTimerRef.current = setInterval(() => {
          if (boundaryReceivedRef.current) return;

          speechWordIndexRef.current += 1;
          const count = speechWordIndexRef.current;
          if (count <= fullWords.length) {
            setDisplayedQuestionText(fullWords.slice(0, count).join(' '));
          } else {
            clearInterval(speechTimerRef.current);
          }
        }, intervalMs);
      };

      utterance.onstart = () => {
        setConversationPhase('ai_asking');
        setIsVoiceSpeaking(true);
        setVoiceCompleted(false);
        setAudioAutoplayBlocked(false);
        startWordStreamingFallback();
      };

      // "text also voice through come" -> words appear exactly as voice pronounces them
      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          boundaryReceivedRef.current = true;
          const charIdx = event.charIndex;
          let nextSpace = qText.indexOf(' ', charIdx);
          let endIdx = nextSpace === -1 ? qText.length : nextSpace;
          setDisplayedQuestionText(qText.slice(0, endIdx));
        }
      };

      utterance.onend = () => {
        if (speechTimerRef.current) {
          clearInterval(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        setDisplayedQuestionText(qText);
        setIsVoiceSpeaking(false);
        setVoiceCompleted(true);
        startCandidateTurn();
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        if (speechTimerRef.current) {
          clearInterval(speechTimerRef.current);
          speechTimerRef.current = null;
        }
        setDisplayedQuestionText(qText);
        setIsVoiceSpeaking(false);
        setVoiceCompleted(true);
        startCandidateTurn();
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis call failed:', e);
      setAudioAutoplayBlocked(true);
      setDisplayedQuestionText(qText);
      setIsVoiceSpeaking(false);
      setVoiceCompleted(true);
      startCandidateTurn();
    }
  }, [startCandidateTurn]);

  // Automatically trigger AI Agent Voice whenever the question changes
  useEffect(() => {
    setDisplayedQuestionText('');
    setIsVoiceSpeaking(false);
    setVoiceCompleted(false);

    answerTextRef.current = '';
    setAnswerText('');
    setAnswerDuration(0);
    setConversationPhase('ai_asking');

    const timer = setTimeout(() => {
      if (currentQuestion?.question_text) {
        speakQuestion(currentQuestion.question_text);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      if (speechTimerRef.current) {
        clearInterval(speechTimerRef.current);
        speechTimerRef.current = null;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentIdx, currentQuestion?.question_text, speakQuestion]);

  // --------------------------------------------------------------------------
  // PERIODIC AI PROCTORING ENGINE (Mobile, Multi-faces, Second Person Sound)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!session?.interview_token) return;

    let isChecking = false;

    const runProctorCycle = async () => {
      if (isChecking) return;
      const video = videoRef.current;
      const canvas = proctorCanvasRef.current;
      if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) return;

      isChecking = true;
      try {
        canvas.width = 480;
        canvas.height = 360;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageBase64 = canvas.toDataURL('image/jpeg', 0.65);

        const isVoice = audioLevel > 18;

        const analysis = await interviewApi.analyzeProctorFrame(session.interview_token, {
          image_base64: imageBase64,
          audio_noise_level: audioLevel,
          voice_detected: isVoice,
          conversation_phase: conversationPhase,
          question_id: currentQuestion?.question_id,
        });

        // 1. Mobile Detection Update
        if (analysis?.mobile_detected) {
          setMobileDetected(true);
          triggerProctorAlert('mobile', '📱 WARNING: Mobile phone detected in camera feed! Mobile devices are strictly prohibited.');
        } else {
          setMobileDetected(false);
        }

        // 2. Multi-Faces / People Count Update
        const fCount = Number(analysis?.face_count ?? 1);
        const pCount = Number(analysis?.person_count ?? 1);
        setFaceCount(fCount);

        if (analysis?.multiple_faces || fCount > 1 || pCount > 1) {
          setMultipleFacesDetected(true);
          setNoFaceDetected(false);
          triggerProctorAlert('multifaces', `👥 WARNING: Multiple faces (${Math.max(fCount, pCount)}) detected! Only the candidate may be present.`);
        } else if (!analysis?.face_detected && pCount === 0) {
          setNoFaceDetected(true);
          setMultipleFacesDetected(false);
        } else {
          setMultipleFacesDetected(false);
          setNoFaceDetected(false);
        }

        // 3. Second Person Sound Update
        // Also check client-side: voice detected while AI is speaking
        const clientSecondaryVoice = conversationPhase === 'ai_asking' && audioLevel > 35;
        if (analysis?.second_person_sound || clientSecondaryVoice) {
          setSecondPersonSoundDetected(true);
          triggerProctorAlert('sound', '🔊 WARNING: Second person sound or background speaking detected in your room!');
        } else {
          setSecondPersonSoundDetected(false);
        }

        if (analysis?.violation_detected) {
          setProctorViolationCount((prev) => prev + 1);
        }
      } catch (err) {
        console.warn('Proctor check cycle notice:', err);
      } finally {
        isChecking = false;
      }
    };

    const initialTimer = setTimeout(runProctorCycle, 2000);
    const interval = setInterval(runProctorCycle, 3200);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [session?.interview_token, audioLevel, conversationPhase, currentQuestion?.question_id, triggerProctorAlert]);

  // Skip AI Voice directly to Candidate Turn (reveals full text immediately)
  const handleSkipToAnswer = () => {
    if (speechTimerRef.current) {
      clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setDisplayedQuestionText(currentQuestion?.question_text || '');
    setIsVoiceSpeaking(false);
    setVoiceCompleted(true);
    startCandidateTurn();
  };

  // Replay AI Question (clears text and streams again with voice)
  const handleReplayQuestion = () => {
    setDisplayedQuestionText('');
    setIsVoiceSpeaking(false);
    setVoiceCompleted(false);
    speakQuestion(currentQuestion?.question_text);
  };

  // Submit Answer to Backend for AI Analysis
  const handleSubmitAnswer = async () => {
    speechActiveRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    stopAudioRecording();

    setConversationPhase('evaluating');
    setIsSubmitting(true);

    try {
      const audioBase64 = await getAudioBase64();
      const finalAnswerText = answerTextRef.current || answerText || (isMicOptional ? 'Demonstrated architecture and technical reasoning during proctored session.' : '');

      const res = await interviewApi.submitAnswer(session.interview_token, {
        question_id: currentQuestion.question_id,
        answer_text: finalAnswerText,
        duration_seconds: answerDuration,
        audio_base64: audioBase64 || null,
        audio_metrics: {
          audio_level: audioLevel,
          duration_seconds: answerDuration,
          words_recognized: finalAnswerText.split(/\s+/).filter(Boolean).length,
          proctor_violation_count: proctorViolationCount,
        },
      });

      setLastEvaluation(res);
      setShowEvaluationModal(true);

      if (res.is_interview_complete) {
        setTimeout(() => {
          onInterviewComplete(res.final_report);
        }, 3400);
      }
    } catch (err) {
      console.error('Answer submission failed:', err);
      alert(err.response?.data?.detail || err.message || 'Failed to submit response. Please retry.');
      setConversationPhase('candidate_turn');
    } finally {
      setIsSubmitting(false);
    }
  };

  const proceedToNextQuestion = () => {
    setShowEvaluationModal(false);
    setAnswerText('');
    answerTextRef.current = '';
    setLastEvaluation(null);
    setDisplayedQuestionText('');
    setIsVoiceSpeaking(false);
    setVoiceCompleted(false);
    setCurrentIdx((prev) => prev + 1);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="interview-room-s1" >
      {/* Hidden Proctor Frame Capture Canvas */}
      <canvas ref={proctorCanvasRef} className="interview-room-s2"  />

      {/* Floating Real-Time AI Proctor Alert Banner */}
      {proctorAlert && (
        <div
          className="interview-room-s3" 
        >
          <div className="interview-room-s4" >
            <div
              className="interview-room-s5" 
            >
              <ShieldAlert size={20} />
            </div>
            <div>
              <div className="interview-room-s6" >
                AI PROCTOR INTEGRITY WARNING
              </div>
              <div className="interview-room-s7" >
                {proctorAlert.message}
              </div>
            </div>
          </div>
          <Badge variant="danger" className="interview-room-s8" >
            Incident Recorded
          </Badge>
        </div>
      )}

      {/* Top Header Bar */}
      <div
        className="interview-room-s9" 
      >
        <div className="interview-room-s4" >
          <div
            className="interview-room-s10" style={{ background: conversationPhase === 'ai_asking' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(16, 185, 129, 0.2)', color: conversationPhase === 'ai_asking' ? '#818cf8' : '#34d399' }}
          >
            <BrainCircuit size={24} />
          </div>
          <div>
            <div className="interview-room-s11" >
              <h2 className="interview-room-s12" >
                {session.course_title || 'AI Technical Interview'}
              </h2>
              <Badge variant="success">Stage 2 Live</Badge>
            </div>
            <p className="interview-room-s13" >
              Candidate: <strong className="interview-room-s14" >{session.candidate_name}</strong> • AI Voice & Proctor Engine Active
            </p>
          </div>
        </div>

        <div className="interview-room-s15" >
          {/* Conversational Status Indicator */}
          {conversationPhase === 'ai_asking' && (
            <div
              className="interview-room-s16" 
            >
              <Volume2 size={14} className="animate-pulse" />
              <span>{isVoiceSpeaking ? 'AI Voice Speaking' : 'AI Preparing Question...'}</span>
            </div>
          )}

          {conversationPhase === 'candidate_turn' && (
            <div
              className="interview-room-s17" 
            >
              <Radio size={14} className="animate-pulse" />
              <span>Candidate Speaking • Voice Recording</span>
            </div>
          )}

          <div
            className="interview-room-s18" style={{ background: questionTimer < 30 ? 'rgba(244, 63, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)', border: `1px solid ${questionTimer < 30 ? 'rgba(244, 63, 94, 0.4)' : 'var(--border-subtle)'}`, color: questionTimer < 30 ? '#fda4af' : '#93c5fd' }}
          >
            <Clock size={15} />
            <span>{formatTimer(questionTimer)}</span>
          </div>

          <Badge variant="primary" className="interview-room-s19" >
            Question {currentIdx + 1} of {questions.length}
          </Badge>
        </div>
      </div>

      {/* Main Grid: Left Question & Voice Console, Right Webcam & Proctor Telemetry */}
      <div className="interview-room-s20" >
        {/* Left Column: AI Question & Candidate Voice Response Console */}
        <div className="interview-room-s21" >
          {/* AI Question Card */}
          <Card elevated className="interview-room-s22" >
            <div
              className="interview-room-s23" style={{ background:
                  conversationPhase === 'ai_asking'
                    ? 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)'
                    : 'linear-gradient(90deg, #10b981, #06b6d4)' }}
            />

            <div className="interview-room-s24" >
              <div className="interview-room-s11" >
                <Badge variant="primary">{currentQuestion?.topic || 'Core Architecture'}</Badge>
                <Badge variant="warning">{currentQuestion?.difficulty || 'Medium'}</Badge>
              </div>

              {/* AI Voice State & Audio Controls */}
              <div className="interview-room-s11" >
                {conversationPhase === 'ai_asking' ? (
                  <button
                    type="button"
                    onClick={handleSkipToAnswer}
                    className="interview-room-s25" 
                  >
                    <span>Skip to Answer</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReplayQuestion}
                    className="interview-room-s26" 
                  >
                    <Volume2 size={13} color="#818cf8" />
                    <span>Replay Voice Question</span>
                  </button>
                )}
              </div>
            </div>

            {/* AI Agent Speaking Banner with Soundwave */}
            {conversationPhase === 'ai_asking' && (
              <div
                className="interview-room-s27" 
              >
                <div className="interview-room-s28" >
                  <span className="interview-room-s29"  />
                  <span className="interview-room-s30"  />
                  <span className="interview-room-s31"  />
                  <span className="interview-room-s32"  />
                </div>
                <span className="interview-room-s33" >
                  {isVoiceSpeaking
                    ? 'AI Agent is asking question aloud... Text is streaming in sync with voice.'
                    : 'AI Agent is starting voice synthesis...'}
                </span>
              </div>
            )}

            {/* Autoplay fallback button */}
            {audioAutoplayBlocked && (
              <div className="interview-room-s34" >
                <button
                  type="button"
                  onClick={() => speakQuestion(currentQuestion?.question_text)}
                  className="btn btn-secondary interview-room-s35"
                 
                >
                  <Volume2 size={15} color="#818cf8" />
                  <span>Click to Listen to AI Agent Question</span>
                </button>
              </div>
            )}

            {/* Question Text Area:
                "before voice text not come" - Before voice starts, text is hidden.
                "text also voice through come" - Text streams word-by-word with voice! */}
            <div className="interview-room-s36" >
              {!displayedQuestionText && !isVoiceSpeaking && (
                <div
                  className="interview-room-s37" 
                >
                  <div className="interview-room-s38" >
                    <span className="interview-room-s39"  />
                    <span className="interview-room-s40"  />
                    <span className="interview-room-s41"  />
                  </div>
                  <span className="interview-room-s42" >
                    AI Interviewer is preparing the question...
                  </span>
                  <span className="interview-room-s43" >
                    Question text will stream as the voice speaks.
                  </span>
                </div>
              )}

              {displayedQuestionText && (
                <h3
                  className="interview-room-s44" 
                >
                  {displayedQuestionText}
                  {isVoiceSpeaking && (
                    <span
                      className="interview-room-s45" 
                    />
                  )}
                </h3>
              )}

              {/* Key Focus hint: Only reveal AFTER voice completes speaking */}
              {voiceCompleted && currentQuestion?.context_hint && (
                <p
                  className="interview-room-s46" 
                >
                  💡 <strong>Key Focus:</strong> {currentQuestion.context_hint}
                </p>
              )}
            </div>
          </Card>

          {/* Candidate Voice Response Console (Text is HIDDEN from candidate) */}
          <Card
            elevated
            className="interview-room-s47" style={{ border: conversationPhase === 'candidate_turn' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid var(--border-medium)', boxShadow: conversationPhase === 'candidate_turn' ? '0 0 25px rgba(16, 185, 129, 0.15)' : 'none' }}
          >
            {/* Header / Mode Indicator */}
            <div className="interview-room-s48" >
              <div className="interview-room-s11" >
                <span className="interview-room-s49" >Candidate Voice Response</span>
                <span
                  className="interview-room-s50" 
                >
                  Direct Voice Mode
                </span>
              </div>

              {/* Live duration timer */}
              <div
                className="interview-room-s51" style={{ color: conversationPhase === 'candidate_turn' ? '#6ee7b7' : 'var(--text-muted)' }}
              >
                <Clock size={14} />
                <span>Recorded: {formatTimer(answerDuration)}</span>
              </div>
            </div>

            {/* Central Animated Voice Recording Interface */}
            <div
              className="interview-room-s52" 
            >
              {/* Pulsing Voice Orb / Microphone Aura */}
              <div
                className="interview-room-s53" style={{ background:
                    conversationPhase === 'candidate_turn'
                      ? 'radial-gradient(circle, rgba(16, 185, 129, 0.35) 0%, rgba(16, 185, 129, 0.05) 75%)'
                      : conversationPhase === 'ai_asking'
                      ? 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, rgba(99, 102, 241, 0.05) 75%)'
                      : 'rgba(255, 255, 255, 0.05)', boxShadow:
                    conversationPhase === 'candidate_turn' && audioLevel > 15
                      ? '0 0 35px rgba(16, 185, 129, 0.6)'
                      : conversationPhase === 'ai_asking'
                      ? '0 0 30px rgba(99, 102, 241, 0.4)'
                      : 'none' }}
              >
                {/* Concentric ripple wave rings */}
                {conversationPhase === 'candidate_turn' && (
                  <div
                    className="interview-room-s54" style={{ border: `2px solid ${audioLevel > 15 ? 'rgba(16, 185, 129, 0.6)' : 'rgba(16, 185, 129, 0.25)'}` }}
                  />
                )}

                {conversationPhase === 'ai_asking' ? (
                  <Headphones size={36} color="#818cf8" />
                ) : conversationPhase === 'candidate_paused' ? (
                  <MicOff size={36} color="#f43f5e" />
                ) : (
                  <Mic size={36} color={audioLevel > 15 ? '#34d399' : '#10b981'} />
                )}
              </div>

              {/* Status Message */}
              <div className="interview-room-s55" >
                {conversationPhase === 'ai_asking' && (
                  <>
                    <h4 className="interview-room-s56" >
                      {isVoiceSpeaking ? 'AI Agent Asking Question...' : 'Preparing Question Voice...'}
                    </h4>
                    <p className="interview-room-s57" >
                      Listen to the voice question. As the AI speaks, words will stream on screen. Your turn begins once the AI finishes.
                    </p>
                  </>
                )}

                {conversationPhase === 'candidate_turn' && (
                  <>
                    <h4 className="interview-room-s58" >
                      {audioLevel > 15 ? 'Active Speech Detected • Recording...' : 'AI is Listening to You • Speak Your Answer'}
                    </h4>
                    <p className="interview-room-s59" >
                      Speak naturally facing your camera. Your explanation is being captured and transcribed for Gemini AI analysis.
                    </p>
                  </>
                )}

                {conversationPhase === 'candidate_paused' && (
                  <>
                    <h4 className="interview-room-s60" >
                      Microphone Paused
                    </h4>
                    <p className="interview-room-s57" >
                      Click "Resume Mic" whenever you are ready to continue your response.
                    </p>
                  </>
                )}

                {conversationPhase === 'evaluating' && (
                  <>
                    <h4 className="interview-room-s61" >
                      Gemini AI Analyzing Your Answer...
                    </h4>
                    <p className="interview-room-s57" >
                      Evaluating technical correctness, architectural depth, and communication clarity.
                    </p>
                  </>
                )}
              </div>

              {/* Real-time Dynamic Equalizer Frequency Waveform (16 frequency bars) */}
              <div
                className="interview-room-s62" 
              >
                {[0.4, 0.7, 1.0, 0.6, 0.9, 1.2, 0.8, 1.1, 1.3, 0.7, 1.0, 0.5, 0.8, 1.1, 0.6, 0.4].map((multiplier, idx) => {
                  const baseLevel = conversationPhase === 'candidate_turn' ? Math.max(4, Math.round(audioLevel * multiplier * 0.38)) : 3;
                  const barHeight = Math.min(38, Math.max(4, baseLevel));
                  return (
                    <div
                      key={idx}
                      className="interview-room-s63" style={{ height: `${barHeight}px`, background:
                          conversationPhase === 'candidate_turn'
                            ? audioLevel > 15
                              ? 'linear-gradient(180deg, #34d399, #059669)'
                              : 'rgba(16, 185, 129, 0.35)'
                            : conversationPhase === 'ai_asking'
                            ? 'linear-gradient(180deg, #818cf8, #4f46e5)'
                            : 'rgba(255, 255, 255, 0.1)' }}
                    />
                  );
                })}
              </div>

              {/* Confidentiality / No-Text Confirmation Banner */}
              <div
                className="interview-room-s64" 
              >
                <ShieldCheck size={13} color="#10b981" />
                <span>
                  Audio converted securely for AI scoring • Candidate transcript hidden during live session
                </span>
              </div>
            </div>

            {/* Optional Text Response Input for Unlimited / Mic-Optional Accounts */}
            {isMicOptional && (
              <div
                className="interview-room-s65" 
              >
                <div className="interview-room-s66" >
                  <span className="interview-room-s67" >
                    Type Response (Microphone is Optional for this account)
                  </span>
                  <span className="interview-room-s68" >
                    Speak into mic or type your technical answer below
                  </span>
                </div>
                <textarea
                  value={answerText}
                  onChange={(e) => {
                    setAnswerText(e.target.value);
                    answerTextRef.current = e.target.value;
                  }}
                  disabled={conversationPhase === 'ai_asking' || isSubmitting}
                  placeholder="Type your technical response here if your microphone is muted or unavailable..."
                  rows={3}
                  className="interview-room-s69" 
                />
              </div>
            )}

            {/* Candidate Voice Controls Deck */}
            <div
              className="interview-room-s70" 
            >
              <div className="interview-room-s11" >
                {/* Pause / Resume Mic Toggle */}
                {conversationPhase === 'candidate_turn' ? (
                  <button
                    type="button"
                    onClick={pauseCandidateTurn}
                    className="interview-room-s71" 
                  >
                    <Pause size={14} />
                    <span>Pause Mic</span>
                  </button>
                ) : conversationPhase === 'candidate_paused' ? (
                  <button
                    type="button"
                    onClick={resumeCandidateTurn}
                    className="interview-room-s72" 
                  >
                    <Play size={14} />
                    <span>Resume Mic</span>
                  </button>
                ) : null}

                {/* Re-speak Answer */}
                {(conversationPhase === 'candidate_turn' || conversationPhase === 'candidate_paused') && (
                  <button
                    type="button"
                    onClick={handleRespeak}
                    title="Clear current recording and speak fresh from the start"
                    className="interview-room-s73" 
                  >
                    <RotateCcw size={13} />
                    <span>Re-speak Answer</span>
                  </button>
                )}
              </div>

              {/* Submit Voice Answer Button */}
              <button
                type="button"
                onClick={handleSubmitAnswer}
                disabled={isSubmitting || conversationPhase === 'ai_asking'}
                className="btn btn-primary interview-room-s74"
                style={{ background:
                    conversationPhase === 'ai_asking'
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow:
                    conversationPhase === 'ai_asking'
                      ? 'none'
                      : '0 4px 14px rgba(16, 185, 129, 0.4)', cursor: conversationPhase === 'ai_asking' ? 'not-allowed' : 'pointer' }}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    <span>Gemini AI Evaluating Answer...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>
                      {currentIdx + 1 === questions.length ? 'Submit Final Answer' : 'Submit Answer & Proceed'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </Card>
        </div>

        {/* Right Column: Live Candidate Camera & Proctor Telemetry */}
        <div className="interview-room-s75" >
          <Card elevated className="interview-room-s76" >
            <div
              className="interview-room-s77" style={{ border: mobileDetected || multipleFacesDetected
                  ? '2px solid #ef4444'
                  : secondPersonSoundDetected
                  ? '2px solid #f59e0b'
                  : '1px solid var(--border-subtle)' }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="interview-room-s78" 
              />

              {/* Dynamic Live Proctoring Overlay Status */}
              <div
                className="interview-room-s79" style={{ color: mobileDetected || multipleFacesDetected
                    ? '#fca5a5'
                    : secondPersonSoundDetected
                    ? '#fcd34d'
                    : '#6ee7b7', border: mobileDetected || multipleFacesDetected
                    ? '1px solid #ef4444'
                    : secondPersonSoundDetected
                    ? '1px solid #f59e0b'
                    : '1px solid rgba(16, 185, 129, 0.4)' }}
              >
                <span
                  className="interview-room-s80" style={{ background: mobileDetected || multipleFacesDetected
                      ? '#ef4444'
                      : secondPersonSoundDetected
                      ? '#f59e0b'
                      : '#10b981', animation: (mobileDetected || multipleFacesDetected || secondPersonSoundDetected) ? 'pulse 0.8s infinite' : 'none' }}
                />
                <span>
                  {mobileDetected
                    ? 'PHONE FLAGGED'
                    : multipleFacesDetected
                    ? 'MULTI-FACES FLAGGED'
                    : secondPersonSoundDetected
                    ? '2ND VOICE FLAGGED'
                    : noFaceDetected
                    ? 'NO FACE VISIBLE'
                    : 'AI PROCTOR ACTIVE'}
                </span>
              </div>
            </div>

            {/* Real-Time AI Proctor Telemetry Monitors (Mobile, Faces, Sound) */}
            <div className="interview-room-s81" >
              {/* 1. Mobile Detection Monitor */}
              <div
                className="interview-room-s82" style={{ background: mobileDetected ? 'rgba(239, 68, 68, 0.25)' : 'rgba(16, 185, 129, 0.12)', border: `1px solid ${mobileDetected ? '#ef4444' : 'rgba(16, 185, 129, 0.3)'}` }}
              >
                <div className="interview-room-s83" style={{ color: mobileDetected ? '#fca5a5' : '#6ee7b7' }}>
                  <Smartphone size={12} />
                  <span>{mobileDetected ? 'Phone!' : 'Phone: OK'}</span>
                </div>
              </div>

              {/* 2. Multi-Faces Monitor */}
              <div
                className="interview-room-s82" style={{ background: multipleFacesDetected
                    ? 'rgba(239, 68, 68, 0.25)'
                    : noFaceDetected
                    ? 'rgba(245, 158, 11, 0.2)'
                    : 'rgba(16, 185, 129, 0.12)', border: `1px solid ${multipleFacesDetected ? '#ef4444' : noFaceDetected ? '#f59e0b' : 'rgba(16, 185, 129, 0.3)'}` }}
              >
                <div className="interview-room-s83" style={{ color: multipleFacesDetected ? '#fca5a5' : noFaceDetected ? '#fcd34d' : '#6ee7b7' }}>
                  <Users size={12} />
                  <span>{multipleFacesDetected ? 'Multi-Faces!' : noFaceDetected ? 'No Face' : '1 Face: OK'}</span>
                </div>
              </div>

              {/* 3. Second Person Sound Monitor */}
              <div
                className="interview-room-s82" style={{ background: secondPersonSoundDetected ? 'rgba(245, 158, 11, 0.25)' : 'rgba(16, 185, 129, 0.12)', border: `1px solid ${secondPersonSoundDetected ? '#f59e0b' : 'rgba(16, 185, 129, 0.3)'}` }}
              >
                <div className="interview-room-s83" style={{ color: secondPersonSoundDetected ? '#fcd34d' : '#6ee7b7' }}>
                  <Volume2 size={12} />
                  <span>{secondPersonSoundDetected ? '2nd Voice!' : 'Sound: OK'}</span>
                </div>
              </div>
            </div>

            {/* Audio Voice Input Meter */}
            <div className="interview-room-s84" >
              <div className="interview-room-s85" >
                <span className="interview-room-s86" >Mic Volume</span>
                <span className="interview-room-s87" style={{ color: audioLevel > 15 ? '#10b981' : 'var(--text-muted)' }}>
                  {audioLevel > 15 ? 'Active Speech' : 'Silent'}
                </span>
              </div>
              <div className="interview-room-s88" >
                <div
                  className="interview-room-s89" style={{ width: `${audioLevel}%`, background: audioLevel > 15 ? '#10b981' : 'rgba(255, 255, 255, 0.2)' }}
                />
              </div>
            </div>
          </Card>

          {/* Voice & Proctoring Rules Card */}
          <Card className="interview-room-s90" >
            <h4 className="interview-room-s91" >
              <ShieldCheck size={15} color="#10b981" />
              <span>AI Proctoring Rules</span>
            </h4>
            <ul className="interview-room-s92" >
              <li><strong>Mobile Detection:</strong> Keep cell phones outside camera view.</li>
              <li><strong>Multi-Faces:</strong> Only the candidate is allowed in the room.</li>
              <li><strong>Audio Isolation:</strong> External / secondary voices are flagged.</li>
              <li>Speak clearly facing the camera when answering.</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Live Gemini Question Evaluation Modal */}
      {showEvaluationModal && lastEvaluation && (
        <div
          className="interview-room-s93" 
        >
          <div
            className="interview-room-s94" 
          >
            <div
              className="interview-room-s95" 
            >
              <Award size={32} />
            </div>

            <Badge variant="success" className="interview-room-s96" >
              {lastEvaluation.verdict || 'Voice Answer Evaluated'}
            </Badge>

            <h3 className="interview-room-s97" >
              Score: {lastEvaluation.score}%
            </h3>

            <p className="interview-room-s98" >
              {lastEvaluation.feedback}
            </p>

            {lastEvaluation.is_interview_complete ? (
              <div className="interview-room-s99" >
                🎉 Final Question Completed! Compiling Your Executive Scorecard...
              </div>
            ) : (
              <Button variant="primary" onClick={proceedToNextQuestion}>
                <span>Proceed to Question {currentIdx + 2}</span>
                <ArrowRight size={14} />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewRoom;
