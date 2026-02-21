import { useState, useRef, useEffect } from 'react';
import './index.css';

const AVAILABLE_TAGS = ['idea', 'future-project', 'todo', 'random-epiphany', 'research', 'fix'];
const URGENCIES = ['low', 'normal', 'high'];

function App() {
  const [title, setTitle] = useState('');
  const [thought, setThought] = useState('');
  const [selectedTags, setSelectedTags] = useState(['idea']);
  const [urgency, setUrgency] = useState('normal');
  const [files, setFiles] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const thoughtRef = useRef(null);
  const fileInputRef = useRef(null);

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

  const handleFileChange = (e) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles].slice(0, 5)); // max 5 files
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      setFiles(prev => [...prev, ...droppedFiles].slice(0, 5));
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!thought.trim()) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('thought', thought.trim());
      formData.append('tags', JSON.stringify(selectedTags));
      formData.append('urgency', urgency);

      files.forEach(file => {
        formData.append('attachments', file);
      });

      const response = await fetch('http://127.0.0.1:3001/api/capture', {
        method: 'POST',
        // Note: When using FormData, fetch automatically sets the multi-part Content-Type
        body: formData
      });

      if (response.ok) {
        setShowSuccess(true);
        setTimeout(() => {
          setTitle('');
          setThought('');
          setSelectedTags(['idea']);
          setUrgency('normal');
          setFiles([]);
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
            <label>Attachments (PDFs, Images)</label>
            <div
              className={`file-drop-zone ${isDragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input
                type="file"
                multiple
                hidden
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={isSubmitting}
              />
              <p>{isDragging ? 'Drop files here!' : 'Click or drag & drop files here (Max 5)'}</p>
            </div>

            {files.length > 0 && (
              <div className="file-preview-list">
                {files.map((file, index) => (
                  <div key={index} className="file-badge">
                    <span className="file-name">{file.name}</span>
                    <button type="button" onClick={() => removeFile(index)} className="file-remove">×</button>
                  </div>
                ))}
              </div>
            )}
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
