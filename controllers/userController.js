const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Activity = require('../models/activity');
const Favorite = require('../models/favorite');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const register = async (req, res) => {
  try {
    const { nombre, email, password, edad, peso, nivel } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nombre, email y contraseña son obligatorios.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'El email ya está registrado.' });
    }

    const user = await User.create({ nombre, email, password, edad, peso, nivel });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente.',
      data: {
        _id: user._id,
        nombre: user.nombre,
        email: user.email,
        nivel: user.nivel,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email y contraseña son obligatorios.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Sesión iniciada correctamente.',
      data: {
        _id: user._id,
        nombre: user.nombre,
        email: user.email,
        nivel: user.nivel,
        foto: user.foto,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { nombre, edad, peso, nivel } = req.body;
    const updateData = { nombre, edad, peso, nivel };
    if (req.file) updateData.foto = req.file.filename;
    Object.keys(updateData).forEach((k) => updateData[k] === undefined && delete updateData[k]);
    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Perfil actualizado.', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    await Activity.deleteMany({ usuarioId: req.user._id });
    await Favorite.deleteMany({ usuarioId: req.user._id });
    res.status(200).json({ success: true, message: 'Usuario eliminado correctamente.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

const getUserStats = async (req, res) => {
  try {
    const actividades = await Activity.find({ usuarioId: req.user._id, estado: 'finalizada' });
    const totalActividades = actividades.length;
    const totalKm = actividades.reduce((acc, a) => acc + (a.distancia || 0), 0);
    const promedioRitmo = totalActividades > 0
      ? actividades.reduce((acc, a) => acc + (a.ritmo || 0), 0) / totalActividades
      : 0;
    const mejorTiempo = totalActividades > 0
      ? Math.min(...actividades.map((a) => a.tiempo || Infinity))
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalActividades,
        totalKm: parseFloat(totalKm.toFixed(2)),
        promedioRitmo: parseFloat(promedioRitmo.toFixed(2)),
        mejorTiempo,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor.', error: error.message });
  }
};

module.exports = { register, login, getProfile, updateProfile, deleteUser, getUserStats };
