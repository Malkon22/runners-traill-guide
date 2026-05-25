const Activity = require('../models/activity');
const Trail = require('../models/route');

// @desc   Iniciar actividad en una ruta
// @route  POST /api/activities/start
// @access Private
const startActivity = async (req, res) => {
  try {
    const { rutaId } = req.body;

    // Verificar si hay actividad activa
    const existing = await Activity.findOne({
      usuarioId: req.user._id,
      estado: { $in: ['iniciada', 'pausada'] },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Ya tienes una actividad en curso. Finalízala antes de iniciar otra.',
        data: existing,
      });
    }

    if (rutaId) {
      const trail = await Trail.findById(rutaId);
      if (!trail) return res.status(404).json({ success: false, message: 'Ruta no encontrada.' });
    }

    const activity = await Activity.create({
      usuarioId: req.user._id,
      rutaId: rutaId || null,
      estado: 'iniciada',
      fecha: new Date(),
    });

    res.status(201).json({ success: true, message: 'Actividad iniciada.', data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Obtener actividad activa del usuario
// @route  GET /api/activities/active
// @access Private
const getActiveActivity = async (req, res) => {
  try {
    const activity = await Activity.findOne({
      usuarioId: req.user._id,
      estado: { $in: ['iniciada', 'pausada'] },
    }).populate('rutaId', 'nombre distancia dificultad imagen');

    res.status(200).json({ success: true, data: activity || null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Pausar/reanudar actividad
// @route  PUT /api/activities/:id/toggle-pause
// @access Private
const togglePause = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return res.status(404).json({ success: false, message: 'Actividad no encontrada.' });
    if (activity.usuarioId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No autorizado.' });
    }

    activity.estado = activity.estado === 'iniciada' ? 'pausada' : 'iniciada';
    await activity.save();

    res.status(200).json({ success: true, data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Finalizar actividad
// @route  PUT /api/activities/:id/finish
// @access Private
const finishActivity = async (req, res) => {
  try {
    const { tiempo, distancia, ritmo, calorias } = req.body;
    const activity = await Activity.findById(req.params.id);

    if (!activity) return res.status(404).json({ success: false, message: 'Actividad no encontrada.' });
    if (activity.usuarioId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'No autorizado.' });
    }

    activity.estado = 'finalizada';
    activity.fechaFin = new Date();
    if (tiempo !== undefined) activity.tiempo = tiempo;
    if (distancia !== undefined) activity.distancia = distancia;
    if (ritmo !== undefined) activity.ritmo = ritmo;
    if (calorias !== undefined) activity.calorias = calorias;

    await activity.save();

    res.status(200).json({ success: true, message: 'Actividad finalizada.', data: activity });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

// @desc   Historial de actividades del usuario
// @route  GET /api/activities
// @access Private
const getUserActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ usuarioId: req.user._id })
      .populate('rutaId', 'nombre distancia dificultad')
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({ success: true, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { startActivity, getActiveActivity, togglePause, finishActivity, getUserActivities };
