const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const verifyToken = require('../middleware/auth');

// Protect all wallet routes
router.use(verifyToken);

router.get('/balance', walletController.getBalance);
router.post('/send', walletController.sendTransaction);

module.exports = router;
