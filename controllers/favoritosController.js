const Favorito = require('../models/favoritos');

exports.add = async (req, res) => {
    const f = new Favorito(req.body);
    await f.save();
    res.json(f);
};

exports.get = async (req, res) => {
    res.json(await Favorito.find({ usuarioId: req.params.usuarioId }).populate('rutaId'));
};