const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomNumber: {
        type: Number,
        required: true,
        unique: true
    },

    roomType: {
        type: String,
        enum: ['Single', 'Double', 'Deluxe'],
        required: true
    },

    pricePerNight: {
        type: Number,
        required: true
    },

    capacity: {
        type: Number,
        required: true
    },

    amenities: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ['Available', 'Maintenance'],
        default: 'Available'
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Room = mongoose.model('Room', roomSchema);

module.exports = Room;