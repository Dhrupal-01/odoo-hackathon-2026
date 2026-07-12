import { Router } from 'express';
import { checkApiHealth, checkDatabaseHealth, checkDatabaseRecords } from '../controllers/healthController.js';

const router = Router();

// Base API health
router.get('/', checkApiHealth);

// Database diagnostic health
router.get('/database', checkDatabaseHealth);

// Dev-only records display
router.get('/database/records', checkDatabaseRecords);

export default router;
