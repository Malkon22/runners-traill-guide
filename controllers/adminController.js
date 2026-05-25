const Trail = require('../models/route');
const User = require('../models/user');
const Rating = require('../models/rating');
const Favorite = require('../models/favorite');
const Activity = require('../models/activity');
const path = require('path');
const fs = require('fs');

// ─── RUTAS ────────────────────────────────────────────────────────────────────

// @desc   Crear ruta (admin)
// @route  POST /api/admin/routes
// @access Admin
const adminCreateTrail = async (req, res) => {
  try {
    const { nombre, descripcion, distancia, dificultad, tipoTerreno, elevacion, tiempoEstimado } = req.body;

    if (!nombre || !descripcion || !distancia || !dificultad) {
      return res.status(400).json({ success: false, message: 'Nombre, descripción, distancia y dificultad son obligatorios.' });
    }

    const trailData = {
      nombre, descripcion, distancia: parseFloat(distancia), dificultad,
      tipoTerreno, elevacion: parseFloat(elevacion) || 0,
      tiempoEstimado: parseFloat(tiempoEstimado) || 0,
      creadoPor: req.user._id,
    };

    // imagen principal
    if (req.files && req.files.imagen) {
      trailData.imagen = req.files.imagen[0].filename;
    }
    // imagen recorrido
    if (req.files && req.files.imagenRecorrido) {
      trailData.imagenRecorrido = req.files.imagenRecorrido[0].filename;
    }

    const trail = await Trail.create(trailData);
    await trail.populate('creadoPor', 'nombre email');

    res.status(201).json({ success: true, message: 'Ruta creada exitosamente.', data: trail });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Actualizar ruta (admin)
// @route  PUT /api/admin/routes/:id
// @access Admin
const adminUpdateTrail = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const updateData = { ...req.body };
    if (updateData.distancia) updateData.distancia = parseFloat(updateData.distancia);
    if (updateData.elevacion) updateData.elevacion = parseFloat(updateData.elevacion);
    if (updateData.tiempoEstimado) updateData.tiempoEstimado = parseFloat(updateData.tiempoEstimado);

    if (req.files && req.files.imagen) {
      // Eliminar imagen anterior si existe
      if (trail.imagen) {
        const oldPath = path.join(__dirname, '../uploads', trail.imagen);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updateData.imagen = req.files.imagen[0].filename;
    }

    if (req.files && req.files.imagenRecorrido) {
      // Eliminar imagen de recorrido anterior si existe
      if (trail.imagenRecorrido) {
        const oldPath = path.join(__dirname, '../uploads', trail.imagenRecorrido);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updateData.imagenRecorrido = req.files.imagenRecorrido[0].filename;
    }

    const updatedTrail = await Trail.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('creadoPor', 'nombre foto');

    res.status(200).json({ success: true, message: 'Ruta actualizada.', data: updatedTrail });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Eliminar ruta (admin)
// @route  DELETE /api/admin/routes/:id
// @access Admin
const adminDeleteTrail = async (req, res) => {
  try {
    const trail = await Trail.findById(req.params.id);
    if (!trail) {
      return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    // Limpiar archivos de imagen
    ['imagen', 'imagenRecorrido'].forEach((campo) => {
      if (trail[campo]) {
        const filePath = path.join(__dirname, '../uploads', trail[campo]);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
    });

    await Trail.findByIdAndDelete(req.params.id);
    await Rating.deleteMany({ rutaId: req.params.id });
    await Favorite.deleteMany({ rutaId: req.params.id });
    await Activity.deleteMany({ rutaId: req.params.id });

    res.status(200).json({ success: true, message: 'Ruta eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Listar todas las rutas (admin, con stats)
// @route  GET /api/admin/routes
// @access Admin
const adminGetAllTrails = async (req, res) => {
  try {
    const trails = await Trail.find().populate('creadoPor', 'nombre email').sort({ createdAt: -1 });

    const trailsConStats = await Promise.all(
      trails.map(async (trail) => {
        const ratings = await Rating.find({ rutaId: trail._id });
        const promedio = ratings.length > 0
          ? ratings.reduce((acc, r) => acc + r.puntuacion, 0) / ratings.length
          : 0;
        const totalActividades = await Activity.countDocuments({ rutaId: trail._id });
        return {
          ...trail.toObject(),
          promedioCalificacion: parseFloat(promedio.toFixed(1)),
          totalCalificaciones: ratings.length,
          totalActividades,
        };
      })
    );

    res.status(200).json({ success: true, total: trails.length, data: trailsConStats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Listar usuarios (admin)
// @route  GET /api/admin/users
// @access Admin
const adminGetUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, total: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Stats globales (admin)
// @route  GET /api/admin/stats
// @access Admin
const adminGetStats = async (req, res) => {
  try {
    const [totalUsers, totalTrails, totalActivities] = await Promise.all([
      User.countDocuments(),
      Trail.countDocuments(),
      Activity.countDocuments({ estado: 'finalizada' }),
    ]);
    res.status(200).json({ success: true, data: { totalUsers, totalTrails, totalActivities } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { adminCreateTrail, adminUpdateTrail, adminDeleteTrail, adminGetAllTrails, adminGetUsers, adminGetStats };
