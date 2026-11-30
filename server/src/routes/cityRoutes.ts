import { Router } from 'express';
import { CityController } from '../controllers/cityController';

const router = Router();

router.get('/', CityController.getCities);
router.get('/states', CityController.getStates);
router.get('/districts', CityController.getDistricts);
router.get('/:id/localities', CityController.getLocalities);
router.get('/:id', CityController.getCityById);
router.post('/validate-location', CityController.validateProblemLocation);

export default router;
