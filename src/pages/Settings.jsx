import { Bell, Moon, Volume2 } from 'lucide-react';
import { useState } from 'react';

const PERSONALITIES = [
  {
    id: 'warm',
    label: 'Warm',
    blurb: 'Gentle and steady.',
  },
  {
    id: 'witty',
    label: 'Witty',
    blurb: 'A bit funny, still kind.',
  },
  {
    id: 'coach',
    label: 'Coach',
    blurb: 'Direct, never harsh.',
  },
];

function Settings() {
  const [notifications, setNotifications] = useState(() => {
  return localStorage.getItem('studybuddy-notifications') !== 'off';
});
  const [sound, setSound] = useState(() => {
  return localStorage.getItem('studybuddy-sound') !== 'off';
});

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('studybuddy-theme') !== 'light';
  });

  const [buddyName, setBuddyName] = useState(() => {
    return localStorage.getItem('studybuddy-user-name') || '';
  });

  const [personality, setPersonality] = useState(() => {
    return localStorage.getItem('studybuddy-personality') || 'warm';
  });

  const handleNameChange = (event) => {
    const value = event.target.value;

    setBuddyName(value);
    localStorage.setItem('studybuddy-user-name', value);
    window.dispatchEvent(new Event('studybuddy-name-changed'));
  };

  const handlePersonalityChange = (id) => {
    setPersonality(id);
    localStorage.setItem('studybuddy-personality', id);
  };

  const toggleTheme = () => {
    const newDarkMode = !darkMode;

    setDarkMode(newDarkMode);

    document.body.classList.toggle('light-theme', !newDarkMode);

    localStorage.setItem(
      'studybuddy-theme',
      newDarkMode ? 'dark' : 'light'
    );
  };
const toggleSound = () => {
  const newSound = !sound;

  setSound(newSound);

  localStorage.setItem(
    'studybuddy-sound',
    newSound ? 'on' : 'off'
  );
};

const toggleNotifications = () => {
  const newNotifications = !notifications;

  setNotifications(newNotifications);

  localStorage.setItem(
    'studybuddy-notifications',
    newNotifications ? 'on' : 'off'
  );
};
  return (
    <main className="page settings-page">

      <div className="page-header">
        <div>
          <span className="page-eyebrow">YOUR PREFERENCES</span>
          <h1>Settings</h1>
          <p>Make StudyBuddy feel like your own space.</p>
        </div>
      </div>

      <section className="settings-card">

        <div className="settings-section">
          <span className="settings-label">BUDDY</span>

          <label className="settings-field">
            <span className="settings-field-label">
              What should Buddy call you?
            </span>

            <input
              type="text"
              className="settings-text-input"
              value={buddyName}
              onChange={handleNameChange}
              placeholder="friend"
              maxLength={24}
            />
          </label>

          <div className="settings-field">
            <span className="settings-field-label">
              Buddy's personality
            </span>

            <div className="personality-options">
              {PERSONALITIES.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  className={`personality-option ${
                    personality === option.id ? 'selected' : ''
                  }`}
                  onClick={() => handlePersonalityChange(option.id)}
                >
                  <strong>{option.label}</strong>
                  <span>{option.blurb}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="settings-section">
          <span className="settings-label">GENERAL</span>

          <div className="setting-row">
            <div className="setting-icon">
              <Moon size={16} />
            </div>

            <div className="setting-info">
              <h3>Dark atmosphere</h3>
              <p>Keep your study environment dark and calm.</p>
            </div>

            <button
              className={`toggle ${darkMode ? 'on' : ''}`}
              onClick={toggleTheme}
            >
              <span />
            </button>
          </div>
        </div>

        <div className="settings-section">
          <span className="settings-label">STUDY</span>

          <div className="setting-row">
            <div className="setting-icon">
              <Volume2 size={16} />
            </div>

            <div className="setting-info">
              <h3>Study sounds</h3>
              <p>Play ambient sounds during your sessions.</p>
            </div>

            <button
              className={`toggle ${sound ? 'on' : ''}`}
              onClick={toggleSound}
            >
              <span />
            </button>
          </div>
        </div>

        <div className="settings-section">
          <span className="settings-label">NOTIFICATIONS</span>

          <div className="setting-row">
            <div className="setting-icon">
              <Bell size={16} />
            </div>

            <div className="setting-info">
              <h3>Study reminders</h3>
              <p>Get reminded when it's time to focus.</p>
            </div>

            <button
              className={`toggle ${notifications ? 'on' : ''}`}
              onClick={toggleNotifications}
            >
              <span />
            </button>
          </div>
        </div>

      </section>

    </main>
  );
}

export default Settings;