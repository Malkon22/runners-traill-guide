const mongoose = require('mongoose');

const coordenadaTiempoSchema = new mongoose.Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now },
});

const activitySchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es obligatorio'],
    },
    rutaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trail',
      default: null,
    },
    estado: {
      type: String,
      enum: ['iniciada', 'pausada', 'finalizada'],
      default: 'iniciada',
    },
    tiempo: {
      type: Number, // en segundos
      default: 0,
    },
    distancia: {
      type: Number, // en km
      default: 0,
    },
    ritmo: {
      type: Number, // min/km
      default: 0,
    },
    calorias: {
      type: Number,
      default: 0,
    },
    coordenadas: {
      type: [coordenadaTiempoSchema],
      default: [],
    },
    fecha: {
      type: Date,
      default: Date.now,
    },
    fechaFin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
