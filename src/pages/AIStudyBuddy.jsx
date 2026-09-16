import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const EXPLAIN_STYLES = [
  'Very simple language',
  'Normal explanation',
  'University level',
  'Real-life analogy',
  'Step-by-step',
  'Coding example',
  'Visual explanation',
  'Exam-answer style',
];

const LEVELS = ['Beginner', 'Intermediate', 'University', 'Exam prep'];

const MODES = [
  { id: 'teach', label: 'Teach me' },
  { id: 'feynman', label: 'Feynman' },
  { id: 'two-minute', label: '2 minutes' },
];

function AIStudyBuddy() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');

  const [mode, setMode] = useState('teach');
  const [explainStyle, setExplainStyle] = useState('Normal explanation');
  const [level, setLevel] = useState('University');

  const [feynmanDraft, setFeynmanDraft] = useState('');

  const [message, setMessage] = useState('');

  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hi! I'm your StudyBuddy. What are you working on today?",
    },
  ]);

  useEffect(() => {
    const saved = localStorage.getItem('studybuddy-subjects');

    if (saved) {
      try {
        setSubjects(JSON.parse(saved));
      } catch {
        setSubjects([]);
      }
    }
  }, []);

  useEffect(() => {
    if (!selectedSubjectId && subjects.length > 0) {
      setSelectedSubjectId(String(subjects[0].id));
    }
  }, [subjects, selectedSubjectId]);

  const selectedSubject = subjects.find(
    (subject) => String(subject.id) === String(selectedSubjectId)
  );

  const topics = selectedSubject?.topics || [];

  useEffect(() => {
    if (topics.length > 0 && !selectedTopicId) {
      setSelectedTopicId(String(topics[0].id));
    }

    if (
      topics.length > 0 &&
      selectedTopicId &&
      !topics.some((topic) => String(topic.id) === String(selectedTopicId))
    ) {
      setSelectedTopicId(String(topics[0].id));
    }
  }, [topics, selectedTopicId]);

  const selectedTopic = topics.find(
    (topic) => String(topic.id) === String(selectedTopicId)
  );

  const topicLabel = selectedTopic?.name || selectedSubject?.name || 'this';

  // Kept available for future personality-aware responses.
  const personality = useMemo(() => {
    return localStorage.getItem('studybuddy-personality') || 'warm';
  }, [messages.length]);

  const addMessage = (role, text) => {
    setMessages((current) => [...current, { role, text }]);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const userMessage = message.trim();

    addMessage('user', userMessage);
    addMessage('ai', getResponse(userMessage));

    setMessage('');
  };

  const getResponse = (text) => {
    const lower = text.toLowerCase();

    if (lower.includes('sql') || lower.includes('database')) {
      return 'For SQL, try breaking the problem into SELECT, FROM, WHERE, GROUP BY, and HAVING. If you give me a query, I can help you understand it step by step.';
    }

    if (lower.includes('os') || lower.includes('operating system')) {
      return 'For Operating Systems, focus on understanding the concepts first. Processes, threads, scheduling, synchronization, and memory management are good areas to review.';
    }

    if (lower.includes('automata')) {
      return 'For Automata Theory, practice converting between regular expressions, NFAs, and DFAs. Drawing the state transitions usually makes the concepts much easier to remember.';
    }

    if (lower.includes('algorithm') || lower.includes('dsa')) {
      return 'For algorithms, focus on the idea behind the algorithm, its time complexity, and then solve a few problems without looking at the solution.';
    }

    return "Let's break it down together. Tell me the subject, topic, or question you're struggling with and I'll help you work through it.";
  };

  const styleOpeners = {
    'Very simple language':
      `Okay, in the simplest words I can find: ${topicLabel} is really about one small idea, and everything else builds on top of it.`,
    'Normal explanation':
      `Here's a normal walkthrough of ${topicLabel}, covering the core idea and why it matters.`,
    'University level':
      `Let's go a bit deeper into ${topicLabel} the way it'd be framed in a lecture, with the formal definition first.`,
    'Real-life analogy':
      `Think of ${topicLabel} like something from everyday life — let me draw that comparison for you.`,
    'Step-by-step':
      `Let's go through ${topicLabel} step by step, in order, so nothing feels rushed.`,
    'Coding example':
      `Let's look at ${topicLabel} through a small code example you can trace line by line.`,
    'Visual explanation':
      `Picture this for ${topicLabel} — I'll describe it the way you'd sketch it on paper.`,
    'Exam-answer style':
      `Here's how you'd write ${topicLabel} up if it showed up as an exam question, structured for full marks.`,
  };

  const levelNotes = {
    Beginner: "I'll keep this to the basics — no assumed background.",
    Intermediate: "I'll assume you've seen the basics already.",
    University: "I'll pitch this at the level your coursework expects.",
    'Exam prep': "I'll keep this tight and exam-focused.",
  };

  const personalitySignoff = {
    warm: "Take your time — I'm not going anywhere.",
    witty: "Try not to fall asleep on me, deal?",
    coach: "Let's keep the momentum going.",
  };

  const handleTeachMe = () => {
    const opener =
      styleOpeners[explainStyle] ||
      `Let's go over ${topicLabel}.`;

    addMessage('user', `Teach me ${topicLabel}.`);
    addMessage(
      'ai',
      `${opener} ${levelNotes[level] || ''} Ask me to go slower, give an example, or quiz you whenever you're ready. ${
        personalitySignoff[personality] || ''
      }`
    );
  };

  const handleFeynmanPrompt = () => {
    addMessage(
      'ai',
      `Go on then — explain ${topicLabel} in your own words. Messy is fine, I'll tell you where the gaps are.`
    );
  };

  const submitFeynmanDraft = () => {
    if (!feynmanDraft.trim()) return;

    addMessage('user', feynmanDraft.trim());
    addMessage(
      'ai',
      `That's a solid start. A couple of things I'd tighten up: make sure you're explaining *why* it works, not just *what* it does — and try to fit it in fewer sentences. Want to try again, or should I show you a cleaner version?`
    );

    setFeynmanDraft('');
  };

  const handleTwoMinutes = () => {
    addMessage(
      'ai',
      `No pressure, honestly. Two minutes on ${topicLabel} and you can walk away. Ready when you are.`
    );
  };

  return (
    <main className="page ai-page">

      <div className="page-header">
        <div>
          <span className="page-eyebrow">YOUR STUDY COMPANION</span>
          <h1>Buddy</h1>
          <p>
            Buddy already knows your context — no need to re-explain yourself.
          </p>
        </div>

        <div className="ai-status">
          <span />
          Ready
        </div>
      </div>

      {/* CONTEXT */}
      <section className="buddy-context-card">

        <span className="buddy-context-label">CONTEXT</span>

        <div className="buddy-context-row">

          <select
            value={selectedSubjectId}
            onChange={(event) => {
              setSelectedSubjectId(event.target.value);
              setSelectedTopicId('');
            }}
          >
            <option value="">Choose subject</option>

            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>

          <select
            value={selectedTopicId}
            onChange={(event) => setSelectedTopicId(event.target.value)}
            disabled={topics.length === 0}
          >
            {topics.length === 0 ? (
              <option value="">No topics yet</option>
            ) : (
              topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))
            )}
          </select>

        </div>

      </section>

      {/* MODE TABS */}
      <div className="buddy-mode-tabs">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={mode === item.id ? 'active' : ''}
            onClick={() => setMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TEACH ME PANEL */}
      {mode === 'teach' && (
        <section className="buddy-panel">

          <div className="buddy-panel-group">
            <span className="buddy-panel-label">EXPLAIN USING</span>

            <div className="buddy-chip-row">
              {EXPLAIN_STYLES.map((style) => (
                <button
                  key={style}
                  type="button"
                  className={`buddy-chip ${
                    explainStyle === style ? 'selected' : ''
                  }`}
                  onClick={() => setExplainStyle(style)}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="buddy-panel-group">
            <span className="buddy-panel-label">LEVEL</span>

            <div className="buddy-chip-row">
              {LEVELS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`buddy-chip ${
                    level === item ? 'selected' : ''
                  }`}
                  onClick={() => setLevel(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="buddy-teach-button"
            onClick={handleTeachMe}
            disabled={!selectedSubject}
          >
            Teach me {topicLabel}
          </button>

        </section>
      )}

      {/* FEYNMAN PANEL */}
      {mode === 'feynman' && (
        <section className="buddy-panel">

          <div className="buddy-feynman-intro">
            <p>
              "Teach {topicLabel} back to me as if I know nothing about it.
              I'll tell you where the gaps are."
            </p>

            <button
              type="button"
              className="buddy-teach-button"
              onClick={handleFeynmanPrompt}
              disabled={!selectedSubject}
            >
              Start Feynman check
            </button>
          </div>

          <div className="buddy-feynman-input">
            <input
              type="text"
              placeholder="Explain it in your own words..."
              value={feynmanDraft}
              onChange={(event) => setFeynmanDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') submitFeynmanDraft();
              }}
            />

            <button type="button" onClick={submitFeynmanDraft}>
              <Send size={14} />
            </button>
          </div>

        </section>
      )}

      {/* TWO MINUTE PANEL */}
      {mode === 'two-minute' && (
        <section className="buddy-panel">

          <div className="buddy-feynman-intro">
            <p>
              "Okay. We're not studying for an hour. Give me two minutes."
            </p>

            <button
              type="button"
              className="buddy-teach-button"
              onClick={handleTwoMinutes}
              disabled={!selectedSubject}
            >
              Start two minutes
            </button>
          </div>

        </section>
      )}

      <section className="ai-chat">

        <div className="ai-chat-header">
          <div className="ai-avatar">
            <Sparkles size={16} />
          </div>

          <div>
            <h2>StudyBuddy AI</h2>
            <span>Here to help you learn</span>
          </div>
        </div>

        <div className="ai-messages">

          {messages.map((item, index) => (
            <div
              className={`ai-message ${
                item.role === 'user' ? 'user-message' : ''
              }`}
              key={index}
            >

              <div className="message-avatar">
                {item.role === 'ai' ? (
                  <Bot size={14} />
                ) : (
                  <User size={14} />
                )}
              </div>

              <div className="message-bubble">
                {item.text}
              </div>

            </div>
          ))}

        </div>

        <div className="ai-input-area">

          <input
            type="text"
            placeholder="Ask me anything about your studies..."
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                sendMessage();
              }
            }}
          />

          <button onClick={sendMessage}>
            <Send size={15} />
          </button>

        </div>

      </section>

    </main>
  );
}

export default AIStudyBuddy;
