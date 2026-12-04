const express = require('express');
const authenticate = require('../middleware/authenticate');
const authorizeRoles = require('../middleware/authorizeRoles');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.use(authenticate, authorizeRoles('ADMIN'));

router.get('/dashboard', adminController.getDashboard);
router.get('/users', adminController.listUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users', adminController.createUser);
router.get('/stores', adminController.listStores);
router.post('/stores', adminController.createStore);

module.exports = router;
