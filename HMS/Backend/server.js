const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const Room = require('./Room');
const Customer = require('./customer');
const Booking = require('./booking');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Hotel Room Booking Management System');
});


app.post('/api/rooms', async (req, res) => {
    try {
        const room = new Room(req.body);
        await room.save();

        res.status(201).json({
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
        res.status(200).json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/rooms/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid room ID' });
        }

        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.status(200).json(room);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.put('/api/rooms/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid room ID' });
        }

        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.status(200).json({
            message: 'Room updated successfully',
            room
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete('/api/rooms/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid room ID' });
        }

        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.status(200).json({
            message: 'Room deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


app.post('/api/customers', async (req, res) => {
    try {
        const customer = new Customer(req.body);
        await customer.save();

        res.status(201).json({
            message: 'Customer registered successfully',
            customer
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.get('/api/customers', async (req, res) => {
    try {
        const customers = await Customer.find();
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/customers/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.put('/api/customers/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json({
            message: 'Customer updated successfully',
            customer
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

app.delete('/api/customers/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        const customer = await Customer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.status(200).json({
            message: 'Customer deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


app.post('/api/bookings', async (req, res) => {
    try {
        const {
            customerId,
            roomId,
            checkinDate,
            checkOutDate,
            numberOfGuests
        } = req.body;

        if (!mongoose.isValidObjectId(customerId)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        if (!mongoose.isValidObjectId(roomId)) {
            return res.status(400).json({ message: 'Invalid room ID' });
        }

        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        if (room.status !== 'Available') {
            return res.status(400).json({ message: 'Room is not available' });
        }

        const startDate = new Date(checkinDate);
        const endDate = new Date(checkOutDate);

        if (
            !checkinDate ||
            !checkOutDate ||
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime()) ||
            endDate <= startDate
        ) {
            return res.status(400).json({
                message: 'Invalid booking dates'
            });
        }

        if (
            !Number.isInteger(numberOfGuests) ||
            numberOfGuests < 1 ||
            numberOfGuests > room.capacity
        ) {
            return res.status(400).json({
                message: 'Invalid number of guests'
            });
        }

        const existingBooking = await Booking.findOne({
            roomId: roomId,
            bookingStatus: 'Confirmed',
            checkinDate: { $lt: endDate },
            checkOutDate: { $gt: startDate }
        });

        if (existingBooking) {
            return res.status(400).json({
                message: 'Room is already booked for these dates'
            });
        }

        const nights = Math.ceil(
            (endDate - startDate) / (1000 * 60 * 60 * 24)
        );

        const totalAmount = room.pricePerNight * nights;

        const booking = new Booking({
            customerId,
            roomId,
            checkinDate: startDate,
            checkOutDate: endDate,
            numberOfGuests,
            totalAmount,
            bookingStatus: 'Confirmed'
        });

        await booking.save();

        res.status(201).json({
            message: 'Booking created successfully',
            booking
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('customerId')
            .populate('roomId');

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/bookings/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const booking = await Booking.findById(req.params.id)
            .populate('customerId')
            .populate('roomId');

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get('/api/bookings/customer/:customerId', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.customerId)) {
            return res.status(400).json({ message: 'Invalid customer ID' });
        }

        const bookings = await Booking.find({
            customerId: req.params.customerId
        }).populate('roomId');

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.put('/api/bookings/:id/cancel', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid booking ID' });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        if (booking.bookingStatus === 'Cancelled') {
            return res.status(400).json({
                message: 'Booking is already cancelled'
            });
        }

        booking.bookingStatus = 'Cancelled';
        await booking.save();

        res.status(200).json({
            message: 'Booking cancelled successfully',
            booking
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.use((req, res) => {
    res.status(404).json({
        message: 'API route not found'
    });
});

app.use((err, req, res, next) => {
    console.log(err.stack);

    res.status(500).json({
        message: 'Internal Server Error'
    });
});


mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log('Database error:', err));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});