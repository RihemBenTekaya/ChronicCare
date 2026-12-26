const router = require('express').Router();
const ctrl = require('../controllers/measurementController');
const { listNotesOfMeasurement } = require('../controllers/noteController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.post('/', restrictTo('user'), ctrl.createMeasurement);
router.get('/me', restrictTo('user'), ctrl.getMyMeasurements);
router.route('/:id').put(restrictTo('user'), ctrl.updateMeasurement).delete(restrictTo('user'), ctrl.deleteMeasurement);
router.get('/:id/notes', listNotesOfMeasurement); // patient owner or his doctors (checked in the controller)

module.exports = router;
