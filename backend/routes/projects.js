const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { verifyToken, requireRole } = require('../middleware/auth');

// Base project routes
router.get('/', verifyToken, projectController.getProjects);
router.get('/:id', verifyToken, projectController.getProjectById);
router.post('/', verifyToken, requireRole(['Admin', 'Project Manager', 'Client']), projectController.createProject);
router.put('/:id', verifyToken, requireRole(['Admin', 'Project Manager']), projectController.updateProject);
router.patch('/:id/status', verifyToken, projectController.updateProjectStatus);
router.delete('/:id', verifyToken, requireRole(['Admin', 'Project Manager']), projectController.deleteProject);

// Requirements sub-routes
router.post('/:id/requirements', verifyToken, requireRole(['Admin', 'Project Manager']), projectController.addRequirement);
router.put('/:id/requirements/:reqId', verifyToken, projectController.updateRequirement);
router.delete('/:id/requirements/:reqId', verifyToken, requireRole(['Admin', 'Project Manager']), projectController.deleteRequirement);

// Revisions sub-routes
router.post('/:id/revisions', verifyToken, projectController.addRevision);

// Files sub-routes
router.post('/:id/files', verifyToken, projectController.addFileMock);

module.exports = router;
