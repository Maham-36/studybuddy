import StudyKit from '../components/StudyKit'
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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

function AIStudyBuddy({room,subject}) {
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

  const log = useRef(null)
  const options = useRef(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{
    if(log.current) log.current.scrollTop=log.current.scrollHeight
  },[messages,busy,error])

  async function ask(text) {
    if (!text.trim() || busy) return
    if(options.current) options.current.open=false
    const next=[...messages,{role:'user',text:text.trim()}]
    setMessages(next)
    setMessage('')
    setBusy(true)
    setError('')
    try {
      const response=await fetch('/api/chat',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          context:{subject:room?subject:selectedSubject?.name,topic:room?undefined:selectedTopic?.name,
            mode,explainStyle,level,personality:localStorage.getItem('studybuddy-personality')},
          messages:next.slice(1).slice(-12).map(m=>({role:m.role==='ai'?'assistant':'user',content:m.text.slice(0,6000)}))
        })
      })
      const data=await response.json()
      if(!response.ok || !data.answer) throw new Error(data.error || 'Could not reach Buddy.')
      setMessages([...next,{role:'ai',text:data.answer}])
    } catch(e) {
      setError(e instanceof SyntaxError?'AI endpoint unavailable. Please try again later.':e.message)
      setMessages(next.slice(0,-1))
      setMessage(text)
    } finally {setBusy(false)}
  }
  const sendMessage=()=>ask(message)
  const handleTeachMe=()=>ask('Teach me '+topicLabel+' with an example.')
  const handleTwoMinutes=()=>ask('Give me a two-minute lesson on '+topicLabel)
  const handleFeynmanPrompt=()=>ask('Start a Feynman exercise about '+topicLabel)
  function submitFeynmanDraft(){
    if(busy || !feynmanDraft.trim()) return
    ask('Check my explanation of '+topicLabel+': '+feynmanDraft)
    setFeynmanDraft('')
  }
  return (
    <div className={room?'room-chat':'page ai-page'}>
      {!room && <details ref={options} className="preferences">
        <summary>Study settings · {selectedSubject?.name || 'Any subject'} · {level}</summary>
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

      </details>}
      {!room && <StudyKit busy={busy} ask={ask} topic={topicLabel==='this'?'a topic of your choice':topicLabel}/>}
      <section className="ai-chat">

        <div className="ai-chat-header">
          <div className="ai-avatar">
            <Sparkles size={16} />
          </div>

          <div>
            <h2>StudyBuddy AI</h2>
            <span>Google Gemini · Keep private details out of chat.</span>
          </div>
        </div>

        <div className="ai-messages" ref={log} role="log" tabIndex={0}>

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
          {busy && <p>Buddy is thinking…</p>}
          {error && <p role="alert">{error}</p>}
        </div>
        <div className="ai-input-area">

          <input
            type="text"
            disabled={busy} maxLength={6000} aria-label="Message Buddy" placeholder="Ask Buddy anything…"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                sendMessage();
              }
            }}
          />

          <button aria-label="Send" disabled={busy} onClick={sendMessage}>
            <Send size={15} />
          </button>

        </div>

      </section>

    </div>
  );
}

export default AIStudyBuddy;
