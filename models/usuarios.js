const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    nombre: { type: String, required: true },
    email: { type: String, unique: true },
    password: String,
    edad: Number,
    peso: Number,
    nivel: String,
    foto: String
});

module.exports = mongoose.model('Usuario', schema);