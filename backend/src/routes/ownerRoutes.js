const express = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeRoles = require('../middleware/authorizeRoles');
const ownerController = require('../controllers/ownerController');

const router = express.Router();

router.use(authenticate, authorizeRoles('STORE_OWNER'));

router.get('/dashboard', ownerController.getDashboard);
router.get('/stores/:storeId/ratings', ownerController.getStoreRatings);

module.exports = router;
