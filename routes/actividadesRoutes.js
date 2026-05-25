const router = require('express').Router();
const ctrl = require('../controllers/actividadesController');

router.post('/start', ctrl.start);
router.post('/pause', ctrl.pause);
router.post('/end', ctrl.end);
router.get('/user/:id', ctrl.user);
router.get('/stats/:id', ctrl.stats);

module.exports = router;