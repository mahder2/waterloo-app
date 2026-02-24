const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Test root endpoint
app.get('/', (req, res) => {
    res.json({ message: 'WaterLoo API is running!' });
});

// Get today's water intake
app.get('/api/today', async (req, res) => {
    try {
        console.log('Fetching today\'s data...');
        const [rows] = await db.query(
            'SELECT * FROM water_intake WHERE date = CURDATE() AND user_id = 1'
        );
        
        console.log('Query result:', rows); // This will help debug
        
        if (rows.length === 0) {
            // Create today's record if doesn't exist
            const [result] = await db.query(
                'INSERT INTO water_intake (user_id, glasses, goal, date) VALUES (1, 0, 8, CURDATE())'
            );
            const [newRow] = await db.query('SELECT * FROM water_intake WHERE id = ?', [result.insertId]);
            res.json(newRow[0]);
        } else {
            res.json(rows[0]); // Send the first row
        }
    } catch (error) {
        console.error('Error in /api/today:', error);
        res.status(500).json({ error: error.message });
    }
});

// Add a glass
app.post('/api/drink', async (req, res) => {
    try {
        await db.query(
            `UPDATE water_intake 
             SET glasses = glasses + 1 
             WHERE date = CURDATE() AND user_id = 1`
        );
        
        const [updated] = await db.query(
            'SELECT * FROM water_intake WHERE date = CURDATE() AND user_id = 1'
        );
        res.json(updated[0]);
    } catch (error) {
        console.error('Error in /api/drink:', error);
        res.status(500).json({ error: error.message });
    }
});

// Remove a glass
app.post('/api/remove', async (req, res) => {
    try {
        await db.query(
            `UPDATE water_intake 
             SET glasses = GREATEST(0, glasses - 1)
             WHERE date = CURDATE() AND user_id = 1`
        );
        
        const [updated] = await db.query(
            'SELECT * FROM water_intake WHERE date = CURDATE() AND user_id = 1'
        );
        res.json(updated[0]);
    } catch (error) {
        console.error('Error in /api/remove:', error);
        res.status(500).json({ error: error.message });
    }
});

// Update daily goal
app.put('/api/goal', async (req, res) => {
    const { goal } = req.body;
    try {
        await db.query(
            'UPDATE water_intake SET goal = ? WHERE date = CURDATE() AND user_id = 1',
            [goal]
        );
        
        const [updated] = await db.query(
            'SELECT * FROM water_intake WHERE date = CURDATE() AND user_id = 1'
        );
        res.json(updated[0]);
    } catch (error) {
        console.error('Error in /api/goal:', error);
        res.status(500).json({ error: error.message });
    }
});

// Get last 7 days history
app.get('/api/history', async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT date, glasses, goal 
             FROM water_intake 
             WHERE user_id = 1 
             ORDER BY date DESC 
             LIMIT 7`
        );
        res.json(rows);
    } catch (error) {
        console.error('Error in /api/history:', error);
        res.status(500).json({ error: error.message });
    }
});

// Reset today
app.post('/api/reset', async (req, res) => {
    try {
        await db.query(
            'UPDATE water_intake SET glasses = 0 WHERE date = CURDATE() AND user_id = 1'
        );
        
        const [updated] = await db.query(
            'SELECT * FROM water_intake WHERE date = CURDATE() AND user_id = 1'
        );
        res.json(updated[0]);
    } catch (error) {
        console.error('Error in /api/reset:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`✅ Test today endpoint: http://localhost:${PORT}/api/today`);
});