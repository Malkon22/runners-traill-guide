const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
    rutaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ruta' },
    comentario: String,
    calificacion: Number
});

module.exports = mongoose.model('Comentario', schema);