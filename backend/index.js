const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const morgan = require('morgan');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3001;
const HOME_DIR = process.env.HOME || '/home/buchhalt';
const OBSIDIAN_VAULT_PATH = path.join(HOME_DIR, 'ai-lab/vault/inbox');
const ATTACHMENTS_PATH = path.join(HOME_DIR, 'ai-lab/vault/attachments');

// Ensure directories exist
if (!fs.existsSync(OBSIDIAN_VAULT_PATH)) {
    fs.mkdirSync(OBSIDIAN_VAULT_PATH, { recursive: true });
}
if (!fs.existsSync(ATTACHMENTS_PATH)) {
    fs.mkdirSync(ATTACHMENTS_PATH, { recursive: true });
}

// Multer storage configuration for saving files exactly as they are named (or uniquely)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, ATTACHMENTS_PATH);
    },
    filename: function (req, file, cb) {
        // Generate a unique filename using timestamp to avoid overwrites
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const baseName = path.basename(file.originalname, ext).replace(/[^a-z0-9]/gi, '-').toLowerCase();
        cb(null, `${baseName}-${uniqueSuffix}${ext}`);
    }
});
const upload = multer({ storage: storage });

app.use(cors());
// express.json is okay for the old payload, but not for multipart/form-data
app.use(express.json());
app.use(morgan('dev'));

// Serve the frontend build dynamically
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// POST endpoint accepting up to 5 files
app.post('/api/capture', upload.array('attachments', 5), (req, res) => {
    try {
        const { title, thought, tags, urgency } = req.body;

        let parsedTags = [];
        // Multer stringifies arrays in form data, so we parse tags if it's a string
        if (typeof tags === 'string') {
            try { parsedTags = JSON.parse(tags); } catch (e) { parsedTags = [tags]; }
        } else if (Array.isArray(tags)) {
            parsedTags = tags;
        }

        if (!thought) {
            return res.status(400).json({ error: 'Thought content is required' });
        }

        // Process attachments to generate WikiLinks
        let attachmentsLinks = '';
        if (req.files && req.files.length > 0) {
            attachmentsLinks = '\\n\\n### Attachments\\n';
            req.files.forEach(file => {
                const isImage = file.mimetype.startsWith('image/');
                // Standard Obsidian syntax: ![[image.png]] for embeds, [[document.pdf]] for links
                attachmentsLinks += isImage
                    ? `![[${file.filename}]]\\n`
                    : `[[${file.filename}]]\\n`;
            });
        }

        // Generate filename based on date/time to avoid collisions
        const date = new Date();
        const timestamp = date.toISOString().replace(/[:.]/g, '-');
        const formattedTitle = title && title.trim() !== '' ? title.trim().replace(/[^a-z0-9]/gi, '-').toLowerCase() : 'idea';
        const filename = `${date.toISOString().split('T')[0]}_${formattedTitle}_${timestamp}.md`;
        const filePath = path.join(OBSIDIAN_VAULT_PATH, filename);

        // Format tags array to YAML format
        const formattedTags = parsedTags.length > 0
            ? '\\n  - ' + parsedTags.join('\\n  - ')
            : '\\n  - default-idea';

        // Construct the beautifully formatted Markdown with YAML frontmatter
        const markdownContent = `---
tags:${formattedTags}
urgency: ${urgency || 'normal'}
created: ${date.toISOString()}
---

# ${title || 'Random Idea'}

${thought}${attachmentsLinks}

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
    console.log(`Saving attachments to: ${ATTACHMENTS_PATH}`);
});
