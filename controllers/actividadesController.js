const Actividad = require('../models/actividades');

exports.start = async (req, res) => {
    const a = new Actividad(req.body);
    await a.save();
    res.json(a);
};

exports.pause = async (req, res) => {
    res.json(await Actividad.findByIdAndUpdate(req.body.id, { estado: "pausado" }, { new: true }));
};

exports.end = async (req, res) => {
    res.json(await Actividad.findByIdAndUpdate(req.body.id, { ...req.body, estado: "finalizada" }, { new: true }));
};

exports.user = async (req, res) => {
    res.json(await Actividad.find({ usuarioId: req.params.id }));
};

exports.stats = async (req, res) => {
    const data = await Actividad.find({ usuarioId: req.params.id });

    const totalKm = data.reduce((a, b) => a + b.distancia, 0);
    const promedio = data.reduce((a, b) => a + b.ritmo, 0) / data.length;

    res.json({ totalKm, promedio, actividades: data.length });
};