const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
    rutaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ruta' },
    tiempo: Number,
    distancia: Number,
    ritmo: Number,
    calorias: Number,
    coordenadas: Array,
    estado: { type: String, default: "activa" },
    fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Actividad', schema);