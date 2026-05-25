const Usuario = require('../models/usuarios');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const hash = await bcrypt.hash(req.body.password, 10);
    const user = new Usuario({ ...req.body, password: hash });
    await user.save();
    res.json(user);
};

exports.login = async (req, res) => {
    const user = await Usuario.findOne({ email: req.body.email });
    if (!user) return res.status(400).json({ msg: "No existe" });

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(400).json({ msg: "Error contraseña" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
};

exports.profile = async (req, res) => {
    res.json(await Usuario.findById(req.usuario.id));
};

exports.update = async (req, res) => {
    res.json(await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true }));
};

exports.delete = async (req, res) => {
    await Usuario.findByIdAndDelete(req.params.id);
    res.json({ msg: "Eliminado" });
};