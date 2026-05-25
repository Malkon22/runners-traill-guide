const Ruta = require('../models/rutas');

exports.crear = async (req, res) => {
    const link = `https://www.google.com/maps?q=${req.body.coordenadas[0].lat},${req.body.coordenadas[0].lng}`;
    const ruta = new Ruta({ ...req.body, linkGoogleMaps: link });
    await ruta.save();
    res.json(ruta);
};

exports.obtener = async (req, res) => {
    res.json(await Ruta.find());
};

exports.obtenerId = async (req, res) => {
    res.json(await Ruta.findById(req.params.id));
};

exports.update = async (req, res) => {
    res.json(await Ruta.findByIdAndUpdate(req.params.id, req.body, { new: true }));
};

exports.delete = async (req, res) => {
    await Ruta.findByIdAndDelete(req.params.id);
    res.json({ msg: "Ruta eliminada" });
};

exports.filter = async (req, res) => {
    const q = {};
    if (req.query.dificultad) q.dificultad = req.query.dificultad;
    if (req.query.tipoTerreno) q.tipoTerreno = req.query.tipoTerreno;
    res.json(await Ruta.find(q));
};