import { Router } from 'express';
import { eventController } from '../controllers/eventController';
import { bookingController } from '../controllers/bookingController';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', eventController.list);
router.get('/search', eventController.search);
router.post('/', requireAdmin, eventController.create);
router.put('/:id', requireAdmin, eventController.update);
router.delete('/:id', requireAdmin, eventController.remove);

router.post('/:id/book', bookingController.book);
router.post('/:id/add-seats', requireAdmin, bookingController.addSeats);

export default router;

