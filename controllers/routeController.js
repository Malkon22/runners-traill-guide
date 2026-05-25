const Trail = require('../models/route');
const Rating = require('../models/rating');
const Favorite = require('../models/favorite');

// @desc    Crear una nueva ruta
// @route   POST /api/routes
// @access  Private
const createTrail = async (req, res) => {
  try {
    const { nombre, descripcion, coordenadas, distancia, dificultad, tipoTerreno, elevacion, tiempoEstimado } = req.body;

    if (!nombre || !descripcion || !distancia || !dificultad) {
      return res.status(400).json({ success: false, message: 'Nombre, descripción, distancia y dificultad son obligatorios.' });
    }

    const trailData = {
      nombre, descripcion, coordenadas, distancia, dificultad,
      tipoTerreno, elevacion, tiempoEstimado,
      creadoPor: req.user._id,
    };

    if (req.files && req.files.imagen) trailData.imagen = req.files.imagen[0].filename;
    if (req.files && req.files.imagenRecorrido) trailData.imagenRecorrido = req.files.imagenRecorrido[0].filename;

    const trail = await Trail.create(trailData);
    await trail.populate('creadoPor', 'nombre email');

    res.status(201).json({ success: true, message: 'Ruta creada exitosamente.', data: trail });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Obtener todas las rutas (con filtros opcionales)
// @route   GET /api/routes
// @access  Public
const getAllTrails = async (req, res) => {
  try {
    const { dificultad, distanciaMin, distanciaMax, tipoTerreno } = req.query;
    const filter = {};

    if (dificultad) filter.dificultad = dificultad;
    if (tipoTerreno) filter.tipoTerreno = tipoTerreno;
    if (distanciaMin || distanciaMax) {
      filter.distancia = {};
      if (distanciaMin) filter.distancia.$gte = parseFloat(distanciaMin);
      if (distanciaMax) filter.distancia.$lte = parseFloat(distanciaMax);
    }

    const trails = await Trail.find(filter).populate('creadoPor', 'nombre foto').sort({ createdAt: -1 });

    // Agregar promedio de calificación a cada ruta
    const trailsConCalificacion = await Promise.all(
      trails.map(async (trail) => {
        const ratings = await Rating.find({ rutaId: trail._id });
        const promedio =
          ratings.length > 0
            ? ratings.reduce((acc, r) => acc + r.puntuacion, 0) / ratings.length
            : 0;
        return { ...trail.toObject(), promedioCalificacion: parseFloat(promedio.toFixed(1)), totalCalificaciones: ratings.length };
      })
    );

    res.status(200).json({ success: true, total: trails.length, data: trailsConCalificacion });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Obtener una ruta por ID
// @route   GET /api/routes/:id
// @access  Public
const getTrailById = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id).populate('creadoPor', 'nombre foto');

    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const ratings = await Rating.find({ rutaId: trail._id });
    const promedio =
      ratings.length > 0
        ? ratings.reduce((acc, r) => acc + r.puntuacion, 0) / ratings.length
        : 0;

    res.status(200).json({
      success: true,
      data: {
        ...trail.toObject(),
        promedioCalificacion: parseFloat(promedio.toFixed(1)),
        totalCalificaciones: ratings.length,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Actualizar una ruta
// @route   PUT /api/routes/:id
// @access  Private
const updateTrail = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id);

    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    if (trail.creadoPor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para editar esta ruta.' });
    }

    const updateData = { ...req.body };
    if (req.files && req.files.imagen) updateData.imagen = req.files.imagen[0].filename;
    if (req.files && req.files.imagenRecorrido) updateData.imagenRecorrido = req.files.imagenRecorrido[0].filename;

    const updatedTrail = await Trail.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('creadoPor', 'nombre foto');

    res.status(200).json({ success: true, message: 'Ruta actualizada.', data: updatedTrail });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Eliminar una ruta
// @route   DELETE /api/routes/:id
// @access  Private
const deleteTrail = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id);

    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    if (trail.creadoPor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para eliminar esta ruta.' });
    }

    await Trail.findByIdAndDelete(req.params.id);
    await Rating.deleteMany({ rutaId: req.params.id });
    await Favorite.deleteMany({ rutaId: req.params.id });

    res.status(200).json({ success: true, message: 'Ruta eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Calificar una ruta
// @route   POST /api/routes/:id/rate
// @access  Private
const rateTrail = async (req, res) => {
  try {
    const { puntuacion } = req.body;

    if (!puntuacion || puntuacion < 1 || puntuacion > 5) {
      return res.status(400).json({ success: false, message: 'La puntuación debe estar entre 1 y 5.' });
    }

    const trail = await Trail.findById(req.params.id);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const existing = await Rating.findOne({ rutaId: req.params.id, usuarioId: req.user._id });

    let rating;
    if (existing) {
      existing.puntuacion = puntuacion;
      rating = await existing.save();
    } else {
      rating = await Rating.create({ rutaId: req.params.id, usuarioId: req.user._id, puntuacion });
    }

    res.status(200).json({ success: true, message: 'Calificación guardada.', data: rating });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Guardar/quitar ruta favorita
// @route   POST /api/routes/:id/favorite
// @access  Private
const toggleFavorite = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const existing = await Favorite.findOne({ rutaId: req.params.id, usuarioId: req.user._id });

    if (existing) {
      await Favorite.findByIdAndDelete(existing._id);
      return res.status(200).json({ success: true, message: 'Ruta eliminada de favoritos.', favorito: false });
    }

    await Favorite.create({ rutaId: req.params.id, usuarioId: req.user._id });
    res.status(201).json({ success: true, message: 'Ruta guardada en favoritos.', favorito: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc    Obtener rutas favoritas del usuario
// @route   GET /api/routes/favorites
// @access  Private
const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ usuarioId: req.user._id }).populate({
      path: 'rutaId',
      populate: { path: 'creadoPor', select: 'nombre foto' },
    });

    const rutas = favorites.map((f) => f.rutaId).filter(Boolean);
    res.status(200).json({ success: true, total: rutas.length, data: rutas });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { createTrail, getAllTrails, getTrailById, updateTrail, deleteTrail, rateTrail, toggleFavorite, getFavorites };
