const express = require('express');
const router = express.Router();
const clientController = require('../controllers/clientController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/', verifyToken, requireRole(['Admin', 'Project Manager', 'Music Composer/Producer']), clientController.getClients);
router.post('/', verifyToken, requireRole(['Admin', 'Project Manager']), clientController.createClient);

module.exports = router;
