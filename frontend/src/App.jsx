import { useState, useRef, useEffect } from 'react';
import './index.css';

const AVAILABLE_TAGS = ['idea', 'future-project', 'todo', 'random-epiphany', 'research', 'fix'];
const URGENCIES = ['low', 'normal', 'high'];

function App() {
  const [title, setTitle] = useState('');
  const [thought, setThought] = useState('');
  const [selectedTags, setSelectedTags] = useState(['idea']);
  const [urgency, setUrgency] = useState('normal');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const thoughtRef = useRef(null);

  // Auto-focus thought input on load
  useEffect(() => {
    thoughtRef.current?.focus();
  }, []);

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      if (selectedTags.length > 1) {
        setSelectedTags(selectedTags.filter(t => t !== tag));
      }
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!thought.trim()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('http://127.0.0.1:3001/api/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          thought: thought.trim(),
          tags: selectedTags,
          urgency
        })
      });

      if (response.ok) {
        setShowSuccess(true);
        // Reset form completely after short delay so user can close or make new idea
        setTimeout(() => {
          setTitle('');
          setThought('');
          setSelectedTags(['idea']);
          setUrgency('normal');
          setShowSuccess(false);
          thoughtRef.current?.focus();
        }, 1500);
      } else {
        console.error('Failed to save idea');
      }
    } catch (err) {
      console.error('Network error during save:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <div className="glass-card" style={{ position: 'relative' }}>

        {showSuccess && (
          <div className="success-overlay">
            <h2>✨ Captured!</h2>
            <p>Saved securely to Obsidian</p>
          </div>
        )}

        <div className="header">
          <h1>Brain Dump</h1>
          <p>Get it out of your head immediately.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Title (Optional)</label>
            <input
              type="text"
              placeholder="Give it a quick name..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label>The Thought *</label>
            <textarea
              ref={thoughtRef}
              placeholder="What's on your mind? Don't overthink it, just dump it here before you forget..."
              value={thought}
              onChange={(e) => setThought(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label>Categories</label>
            <div className="tags-container">
              {AVAILABLE_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`tag-btn ${selectedTags.includes(tag) ? 'selected' : ''}`}
                  disabled={isSubmitting}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Urgency</label>
            <div className="urgency-container">
              {URGENCIES.map(u => (
                <button
                  key={u}
                  type="button"
                  data-value={u}
                  onClick={() => setUrgency(u)}
                  className={`urgency-btn ${urgency === u ? 'selected' : ''}`}
                  disabled={isSubmitting}
                >
                  {u.charAt(0).toUpperCase() + u.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting || !thought.trim()}
          >
            {isSubmitting ? 'Capturing...' : 'CAPTURE IDEAS'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default App;
