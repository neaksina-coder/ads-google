import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import ApiLog from '../models/ApiLog';
import { IUser } from '../models/User';
import { Types } from 'mongoose';

const router: Router = Router();
router.use(requireAuth);

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as IUser & { _id: Types.ObjectId };
    const page = parseInt(String(req.query['page'] ?? '1'), 10);
    const limit = parseInt(String(req.query['limit'] ?? '20'), 10);
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ApiLog.find({ userId: user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ApiLog.countDocuments({ userId: user._id }),
    ]);

    res.json({ logs, total, page, limit });
  } catch (err) {
    next(err);
  }
});

export default router;
