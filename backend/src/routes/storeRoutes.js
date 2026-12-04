const express = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeRoles = require('../middleware/authorizeRoles');
const storeController = require('../controllers/storeController');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('USER'), storeController.listStores);

module.exports = router;
