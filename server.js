const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const postsFile = path.join(__dirname, 'data', 'posts.json');

// POST /api/posts
app.post('/api/posts', (req, res) => {
    const { content, author, tags } = req.body;

    if (!content || content.length < 1 || content.length > 280) {
        return res.status(400).json({ error: 'Content must be 1-280 characters' });
    }
    if (!author) {
        return res.status(400).json({ error: 'Author is required' });
    }

    let postTags = Array.isArray(tags) ? tags.slice(0, 5) : [];

    const newPost = {
        postId: Date.now(),
        content,
        author,
        tags: postTags,
        createdAt: new Date().toISOString(),
        likes: 0,
        status: 'published'
    };

    try {
        const posts = JSON.parse(fs.readFileSync(postsFile));
        posts.unshift(newPost); // add to top
        fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));
        res.status(201).json(newPost);
    } catch (err) {
        res.status(500).json({ error: 'Failed to save post' });
    }
});
  

// GET /api/posts
app.get('/api/posts', (req, res) => {
    try {
        const posts = JSON.parse(fs.readFileSync(postsFile));
        posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read posts' });
    }
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
