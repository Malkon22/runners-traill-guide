const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    nombre: String,
    descripcion: String,
    coordenadas: [{ lat: Number, lng: Number }],
    distancia: Number,
    dificultad: String,
    tipoTerreno: String,
    elevacion: Number,
    tiempoEstimado: Number,
    imagen: String,
    linkGoogleMaps: String
});

module.exports = mongoose.model('Ruta', schema);