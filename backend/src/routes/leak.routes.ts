import { Router } from 'express';
import { LeakController } from '../controllers/leak.controller';
import { authenticate } from '../middleware/auth.middleware';
import { upload } from '../config/multer.config';

const router = Router();

// Public-facing Webhook for Twilio/WhatsApp Integration
router.all('/whatsapp/webhook', LeakController.whatsappWebhook);

// Internal Endpoints are strongly authenticated before reaching the upload parser
router.use(authenticate);

router.post('/', upload.single('photo'), LeakController.createLeak);
router.get('/', LeakController.getLeaks);
router.get('/my', LeakController.getMyLeaks);
router.get('/:id', LeakController.getLeakById);
router.post('/:id/upvote', LeakController.upvoteLeak);
router.post('/:id/downvote', LeakController.downvoteLeak);
router.post('/:id/comment', LeakController.addComment);
router.patch('/:id/status', LeakController.updateStatus);

export default router;
