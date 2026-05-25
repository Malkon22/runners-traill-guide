const router = require('express').Router();
const ctrl = require('../controllers/rutasController');

router.post('/', ctrl.crear);
router.get('/', ctrl.obtener);
router.get('/filter', ctrl.filter);
router.get('/:id', ctrl.obtenerId);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.delete);

module.exports = router;