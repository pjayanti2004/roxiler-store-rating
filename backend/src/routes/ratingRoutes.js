const express = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeRoles = require('../middleware/authorizeRoles');
const ratingController = require('../controllers/ratingController');

const router = express.Router();

router.put('/:storeId', authenticate, authorizeRoles('USER'), ratingController.submitRating);

module.exports = router;
