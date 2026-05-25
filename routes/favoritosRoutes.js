const router = require('express').Router();
const ctrl = require('../controllers/favoritoscontroller');

router.post('/', ctrl.add);
router.get('/:usuarioId', ctrl.get);

module.exports = router;