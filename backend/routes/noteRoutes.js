const router = require('express').Router();
const ctrl = require('../controllers/noteController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('admin'));

router.post('/', ctrl.createNote);
router.route('/:id').put(ctrl.updateNote).delete(ctrl.deleteNote);

module.exports = router;
