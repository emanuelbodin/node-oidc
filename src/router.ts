import { Router } from 'express';
import { authorize, callback, logout, refresh, userInfo } from './oidc.js';
const router = Router();

router.get('/authorize', async (req, res) => {
  await authorize(req, res);
});

router.get('/callback', async (req, res) => {
  await callback(req, res);
});

router.get('/logout', async (req, res) => {
  await logout(req, res);
});

router.get('/refresh', async (req, res) => {
  await refresh(req, res);
});

router.get('/', async (req, res) => {
  await userInfo(req, res);
});

export { router };
