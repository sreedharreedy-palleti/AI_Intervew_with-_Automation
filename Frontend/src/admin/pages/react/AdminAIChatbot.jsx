import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Users,
  UserCheck,
  CheckCircle,
  XCircle,
  Award,
  ShieldAlert,
  RotateCcw,
  Search,
  ChevronRight,
  ShieldCheck,
  Activity,
  Layers,
} from 'lucide-react';
import Card from "../../../components/common/react/Card";
import Badge from "../../../components/common/react/Badge";
import { chatbotApi } from "../../../chatbot/chatbotApi";
import { adminApi } from "../../../api/adminApi";
import "../css/AdminAIChatbot.css";

/**
 * Lightweight markdown-like formatter for structured assistant responses
 */
const FormattedMessage = ({ text }) => {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <div>
      {lines.map((line, idx) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={idx} className="admin-aichatbot-s1"  />;
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="admin-aichatbot-s2" >
              {trimmed.replace('### ', '')}
            </h4>
          );
        }

        if (trimmed.startsWith('#### ')) {
          return (
            <h5 key={idx} className="admin-aichatbot-s3" >
              {trimmed.replace('#### ', '')}
            </h5>
          );
        }

        if (trimmed.startsWith('---')) {
          return <hr key={idx} className="admin-aichatbot-s4"  />;
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
          const content = trimmed.substring(2);
          return (
            <li key={idx} className="admin-aichatbot-s5" >
              <FormatInline text={content} />
            </li>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <li key={idx} className="admin-aichatbot-s6" >
              <FormatInline text={numMatch[2]} />
            </li>
          );
        }

        return (
          <p key={idx} className="admin-aichatbot-s7" >
            <FormatInline text={trimmed} />
          </p>
        );
      })}
    </div>
  );
};

const FormatInline = ({ text }) => {
  if (!text) return null;

  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);

  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="admin-aichatbot-s8" >{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code
              key={i}
              className="admin-aichatbot-s9" 
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      })}
    </>
  );
};

export const AdminAIChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [summary, setSummary] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load live admin analytics for quick telemetry header chips
  useEffect(() => {
    const loadQuickStats = async () => {
      try {
        const data = await adminApi.getDashboardAnalytics();
        if (data?.summary) {
          setSummary(data.summary);
        }
      } catch (err) {
        console.warn('Could not prefetch admin telemetry:', err);
      }
    };
    loadQuickStats();
  }, []);

  // Initialize initial message
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: `### 🤖 Welcome to the Admin Intelligence AI Assistant
I am directly connected to your **MongoDB Atlas** database. You can search or ask me any questions about your platform, such as:

- **Candidate Registrations**: How many candidates are registered in total?
- **User & Admin Roster**: How many total users and administrators are there?
- **ATS Shortlisting**: How many students were shortlisted (≥70%) vs rejected?
- **AI Coding Assignments**: How many candidates qualified (≥50%) vs disqualified or locked out?
- **AI Voice Interviews**: How many candidates qualified in the AI interview round?

Click any of the quick query cards below or type your question!`,
      },
    ]);

    setSuggestions([
      'How many candidates are registered?',
      'How many users and admins count?',
      'How many candidates qualified on AI assignment?',
      'How many candidates are shortlisted by ATS?',
      'How many candidates qualified on AI interview round?',
      'Give me full admin platform details',
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (queryText) => {
    const text = (queryText || inputText).trim();
    if (!text || isTyping) return;

    setInputText('');

    const newMsgs = [...messages, { role: 'user', content: text }];
    setMessages(newMsgs);
    setIsTyping(true);

    try {
      const history = newMsgs.slice(1).map((m) => ({ role: m.role, content: m.content }));
      const response = await chatbotApi.sendMessage(text, history, { role: 'admin', page: 'admin_intelligence' });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.reply,
        },
      ]);

      if (response.suggested_questions?.length > 0) {
        setSuggestions(response.suggested_questions);
      }
    } catch (err) {
      console.error('Admin chatbot error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach Gemini API. Please verify network access or check your MongoDB connection.',
        },
      ]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickQueryCards = [
    {
      title: 'Registered Candidates',
      query: 'how many candidates are register those count',
      desc: 'Candidate registrations & course enrollments',
      icon: <UserCheck size={18} color="#818cf8" />,
    },
    {
      title: 'Users & Admins Count',
      query: 'how many users and admins count',
      desc: 'Account breakdown across roles',
      icon: <Users size={18} color="#38bdf8" />,
    },
    {
      title: 'ATS Shortlisted Students',
      query: 'how many candidates are shortlisted by ATS',
      desc: 'Candidates meeting ≥70% resume cutoff',
      icon: <Award size={18} color="#fbbf24" />,
    },
    {
      title: 'AI Assignment Pass / Disqualify',
      query: 'how many candidates are qualify on ai assignment and disqualify',
      desc: 'Exam pass rates & integrity lockouts',
      icon: <CheckCircle size={18} color="#10b981" />,
    },
    {
      title: 'AI Voice Interview Qualify',
      query: 'how many candidates qualify on ai intervew round',
      desc: 'Selected candidates in AI interview',
      icon: <Sparkles size={18} color="#c084fc" />,
    },
    {
      title: 'Full Platform Report',
      query: 'give me full admin page details and telemetry summary',
      desc: 'Complete live MongoDB Atlas analytics',
      icon: <Activity size={18} color="#f43f5e" />,
    },
  ];

  return (
    <div className="animate-fade-in admin-aichatbot-s10">
      {/* Top Header */}
      <div
        className="admin-aichatbot-s11" 
      >
        <div>
          <div className="admin-aichatbot-s12" >
            <h2 className="gradient-text admin-aichatbot-s13">
              Admin Intelligence AI Assistant
            </h2>
            <Badge variant="primary" className="admin-aichatbot-s14" >
              Live MongoDB Atlas Sync
            </Badge>
          </div>
          <p className="admin-aichatbot-s15" >
            Query real-time candidate registrations, ATS shortlisting, assignment pass/fail rates, and AI interview qualification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMessages([]);
            setTimeout(() => {
              setMessages([
                {
                  role: 'assistant',
                  content: 'Chat history cleared. How can I assist you with your administrative platform telemetry?',
                },
              ]);
            }, 50);
          }}
          className="btn btn-secondary btn-sm admin-aichatbot-s16"
         
        >
          <RotateCcw size={14} />
          <span>Clear Conversation</span>
        </button>
      </div>

      {/* Live Telemetry KPI Chips */}
      {summary && (
        <div
          className="admin-aichatbot-s17" 
        >
          <div className="admin-aichatbot-s18" >
            <span className="admin-aichatbot-s19" >Registered Candidates</span>
            <div className="admin-aichatbot-s20" >{summary.total_enrollments}</div>
          </div>
          <div className="admin-aichatbot-s18" >
            <span className="admin-aichatbot-s19" >Users / Admins</span>
            <div className="admin-aichatbot-s21" >
              {summary.total_users} <span className="admin-aichatbot-s22" >({summary.admin_users} admin)</span>
            </div>
          </div>
          <div className="admin-aichatbot-s18" >
            <span className="admin-aichatbot-s19" >ATS Shortlisted (≥70%)</span>
            <div className="admin-aichatbot-s23" >
              {summary.total_shortlisted} <span className="admin-aichatbot-s24" >({summary.shortlist_rate}%)</span>
            </div>
          </div>
          <div className="admin-aichatbot-s18" >
            <span className="admin-aichatbot-s19" >Assignments Monitored</span>
            <div className="admin-aichatbot-s25" >{summary.total_assignments}</div>
          </div>
          <div className="admin-aichatbot-s18" >
            <span className="admin-aichatbot-s19" >Integrity Violations</span>
            <div className="admin-aichatbot-s26" style={{ color: summary.violation_lockouts > 0 ? '#f43f5e' : '#10b981' }}>
              {summary.violation_lockouts}
            </div>
          </div>
        </div>
      )}

      {/* Preset Admin Query Tiles */}
      <div className="admin-aichatbot-s27" >
        <div className="admin-aichatbot-s28" >
          Quick Admin Queries (Click to Ask):
        </div>
        <div
          className="admin-aichatbot-s29" 
        >
          {quickQueryCards.map((tile, idx) => (
            <div
              key={idx}
              onClick={() => handleSend(tile.query)}
              className="admin-aichatbot-s30" 
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(99, 102, 241, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-subtle)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                className="admin-aichatbot-s31" 
              >
                {tile.icon}
              </div>
              <div className="admin-aichatbot-s32" >
                <div className="admin-aichatbot-s33" >
                  {tile.title}
                </div>
                <div className="admin-aichatbot-s34" >
                  {tile.desc}
                </div>
              </div>
              <ChevronRight size={14} color="var(--text-muted)" />
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Workspace */}
      <Card elevated className="admin-aichatbot-s35" >
        {/* Chat Header */}
        <div
          className="admin-aichatbot-s36" 
        >
          <div className="admin-aichatbot-s37" >
            <div
              className="admin-aichatbot-s38" 
            >
              <Bot size={20} />
            </div>
            <div>
              <h4 className="admin-aichatbot-s39" >Admin Telemetry Assistant</h4>
              <span className="admin-aichatbot-s40" >
                <span className="admin-aichatbot-s41"  />
                Real-Time MongoDB Intelligence Engine
              </span>
            </div>
          </div>

          <Badge variant="primary" className="admin-aichatbot-s14" >
            Restricted to Platform Analytics
          </Badge>
        </div>

        {/* Message Thread */}
        <div
          className="graph-scrollbar-right admin-aichatbot-s42"
         
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className="admin-aichatbot-s43" style={{ maxWidth: msg.role === 'user' ? '80%' : '92%', alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}
            >
              {msg.role === 'assistant' && (
                <div
                  className="admin-aichatbot-s44" 
                >
                  <Bot size={18} />
                </div>
              )}

              <div
                className="admin-aichatbot-s45" style={{ background:
                    msg.role === 'user'
                      ? 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)'
                      : 'rgba(255, 255, 255, 0.03)', border: msg.role === 'user' ? 'none' : '1px solid rgba(255, 255, 255, 0.08)', color: msg.role === 'user' ? '#fff' : '#e5e7eb', borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px', borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px', boxShadow: msg.role === 'user' ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none' }}
              >
                <FormattedMessage text={msg.content} />
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="admin-aichatbot-s46" >
              <div
                className="admin-aichatbot-s47" 
              >
                <Bot size={18} />
              </div>
              <div
                className="admin-aichatbot-s48" 
              >
                <div className="admin-aichatbot-s49"  />
                <div className="admin-aichatbot-s50"  />
                <div className="admin-aichatbot-s51"  />
                <span className="admin-aichatbot-s52" >Computing live database metrics...</span>
              </div>
            </div>
          )}

          {/* Contextual Suggestions */}
          {!isTyping && suggestions.length > 0 && (
            <div className="admin-aichatbot-s53" >
              {suggestions.map((sug, sIdx) => (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => handleSend(sug)}
                  className="admin-aichatbot-s54" 
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.25)';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.12)';
                    e.currentTarget.style.color = '#c7d2fe';
                  }}
                >
                  <ChevronRight size={12} color="#818cf8" />
                  <span>{sug}</span>
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Bar */}
        <div
          className="admin-aichatbot-s55" 
        >
          <div
            className="admin-aichatbot-s56" 
          >
            <Search size={16} color="var(--text-muted)" />
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask: 'how many candidates are registered?', 'how many qualified on assignment?'..."
              className="admin-aichatbot-s57" 
              disabled={isTyping}
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!inputText.trim() || isTyping}
              className="btn btn-primary admin-aichatbot-s58"
             
            >
              <span>Ask AI</span>
              <Send size={14} />
            </button>
          </div>
          <div className="admin-aichatbot-s59" >
            🔒 Strict Telemetry Engine: Answers only questions directly concerning this platform's candidates, courses, and evaluation telemetry.
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminAIChatbot;

