const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { startActivity, getActiveActivity, togglePause, finishActivity, getUserActivities } = require('../controllers/activityController');

router.use(protect);

router.get('/', getUserActivities);
router.get('/active', getActiveActivity);
router.post('/start', startActivity);
router.put('/:id/toggle-pause', togglePause);
router.put('/:id/finish', finishActivity);

module.exports = router;
