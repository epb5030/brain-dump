const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3001;
const OBSIDIAN_VAULT_PATH = path.join(process.env.HOME || '/home/buchhalt', 'ai-lab/vault/inbox');

// Ensure the inbox directory exists
if (!fs.existsSync(OBSIDIAN_VAULT_PATH)) {
    fs.mkdirSync(OBSIDIAN_VAULT_PATH, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Serve the frontend build dynamically
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.post('/api/capture', (req, res) => {
    try {
        const { title, thought, tags, urgency } = req.body;

        if (!thought) {
            return res.status(400).json({ error: 'Thought content is required' });
        }

        // Generate filename based on date/time to avoid collisions
        const date = new Date();
        const timestamp = date.toISOString().replace(/[:.]/g, '-');
        const formattedTitle = title ? title.replace(/[^a-z0-9]/gi, '-').toLowerCase() : 'idea';
        const filename = `${date.toISOString().split('T')[0]}_${formattedTitle}_${timestamp}.md`;
        const filePath = path.join(OBSIDIAN_VAULT_PATH, filename);

        // Format tags array to YAML format
        const formattedTags = Array.isArray(tags) && tags.length > 0
            ? '\n  - ' + tags.join('\n  - ')
            : '\n  - default-idea';

        // Construct the beautifully formatted Markdown with YAML frontmatter
        const markdownContent = `---
tags:${formattedTags}
urgency: ${urgency || 'normal'}
created: ${date.toISOString()}
---

# ${title || 'Random Idea'}

${thought}

---
*Captured via Quick Idea App*
`;

        fs.writeFileSync(filePath, markdownContent, 'utf-8');
        console.log(`Successfully saved idea to: ${filePath}`);

        res.status(200).json({ success: true, message: 'Idea captured successfully!', filename });

    } catch (error) {
        console.error('Error saving idea:', error);
        res.status(500).json({ error: 'Internal server error while saving file.' });
    }
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`Backend is running on http://127.0.0.1:${PORT}`);
    console.log(`Saving notes to: ${OBSIDIAN_VAULT_PATH}`);
});
