const router = require('express').Router();
const ctrl = require('../controllers/programController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect);

router.get('/', ctrl.listPrograms);
router.post('/', restrictTo('admin'), ctrl.createProgram);
router.get('/:id', ctrl.getProgram);
router.put('/:id', restrictTo('admin'), ctrl.updateProgram);
router.delete('/:id', restrictTo('admin'), ctrl.deleteProgram);
router.post('/:id/join', ctrl.joinProgram);
router.post('/:id/leave', ctrl.leaveProgram);

module.exports = router;
