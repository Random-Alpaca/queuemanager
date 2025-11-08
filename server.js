const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// In-memory data store
let queue = ['Alice', 'Bob', 'Charlie'];
let archive = {}; // username -> null

// Get the current queue and archive
app.get('/api/queue', (req, res) => {
    res.json({ queue, archive });
});

// Add a username to the queue
app.post('/api/queue/add', (req, res) => {
    const { username } = req.body;

    if (!username || username.trim() === '') {
        return res.status(400).json({ error: 'Username is required' });
    }

    const trimmedUsername = username.trim();

    // Check if username already exists
    if (queue.includes(trimmedUsername) || archive[trimmedUsername]) {
        return res.status(400).json({ error: 'Username already exists' });
    }

    queue.push(trimmedUsername);
    res.json({ queue, archive });
});

// Check off a user (move to end of queue)
app.post('/api/queue/checkoff', (req, res) => {
    const { index } = req.body;

    if (index < 0 || index >= queue.length) {
        return res.status(400).json({ error: 'Invalid index' });
    }

    const username = queue.splice(index, 1)[0];
    queue.push(username);

    res.json({ queue, archive });
});

// Move a user to archive (take break)
app.post('/api/queue/archive', (req, res) => {
    const { index } = req.body;

    if (index < 0 || index >= queue.length) {
        return res.status(400).json({ error: 'Invalid index' });
    }

    const username = queue[index];
    archive[username] = null;

    res.json({ queue, archive });
});

// Return a user from archive
app.post('/api/queue/return', (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    // Check if they're at position 1 in the queue
    const currentPosition = queue.indexOf(username);

    if (currentPosition === 0) {
        // They reached position 1, so move them to the end
        queue.splice(0, 1);
        queue.push(username);
    }

    // Remove from archive
    delete archive[username];

    res.json({ queue, archive });
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`Queue Manager server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});
