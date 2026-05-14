import { Router } from 'express';
import authRouter from '../modules/auth/route';
import usersRouter from '../modules/users/route';
import superAdminRouter from '../modules/super-admin/route';

const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/super-admin', superAdminRouter);

export default router;
