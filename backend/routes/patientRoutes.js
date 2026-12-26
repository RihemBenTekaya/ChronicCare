const router = require('express').Router();
const ctrl = require('../controllers/patientController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('admin')); // doctors only

router.get('/', ctrl.listPatients);
router.get('/:id', ctrl.getPatient);
router.get('/:id/measurements', ctrl.getPatientMeasurements);
router.put('/:id/thresholds', ctrl.updateThresholds);

module.exports = router;
