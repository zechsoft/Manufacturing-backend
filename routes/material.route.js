import express from 'express';
const router = express.Router();

import {createMaterial, getAllMaterials, updateMaterial, deleteMaterial} from '../controllers/material/rawmaterial.controller.js'; // Ensure this is the correct path to your material controller

router.post('/', createMaterial);
router.get('/', getAllMaterials);
router.put('/:materialId', updateMaterial);
router.delete('/:materialId', deleteMaterial);

export default router;