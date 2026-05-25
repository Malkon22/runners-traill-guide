const Comentario = require('../models/comentarios');

exports.crear = async (req, res) => {
    const c = new Comentario(req.body);
    await c.save();
    res.json(c);
};

exports.obtener = async (req, res) => {
    res.json(await Comentario.find({ rutaId: req.params.rutaId }).populate('usuarioId'));
};