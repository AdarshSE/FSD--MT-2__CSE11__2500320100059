const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const Room = require('./models/Room');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hotel Room Booking Management System');
});

app.post('/api/rooms', async (req, res) => {
    try {
        const room = new Room(req.body);
        await room.save();

        res.json({
            message: 'Room added successfully',
            room
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/api/rooms', async (req, res) => {
    try {
        const rooms = await Room.find();
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json(room);
    } catch (error) {
        res.status(400).json({ message: 'Invalid room ID' });
    }
});

app.put('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json({
            message: 'Room updated successfully',
            room
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json({ message: 'Room deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log(err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});