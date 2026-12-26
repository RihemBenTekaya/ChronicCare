const router = require('express').Router();
const { getMyProfile, updateMyProfile } = require('../controllers/profileController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('user')); // everything below: logged-in patients only
router.route('/me').get(getMyProfile).put(updateMyProfile);

module.exports = router;
