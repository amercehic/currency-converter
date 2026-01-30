import { Router, type IRouter } from 'express';
import { healthCheck } from '@/controllers/health.controller';
import { getSummary } from '@/controllers/summary.controller';

const router: IRouter = Router();

router.get('/health', healthCheck);
router.get('/summary', getSummary);

export default router;
