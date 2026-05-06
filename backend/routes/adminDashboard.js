const express = require("express");
const router = express.Router();
const adminDashboardController = require("../controllers/adminDashboardController");
const { authenticate, authorize } = require("../middleware/auth");

// Toutes les routes nécessitent une authentification Admin
router.use(authenticate);
router.use(authorize(["ADMIN_MESRS"]));

// Récupérer les données par région
router.get("/regions", adminDashboardController.getRegionData);
router.get("/regions/:id_region", adminDashboardController.getRegionData);

// Comparaison inter-régions
router.get("/regions-comparison", adminDashboardController.compareRegions);

// Récupérer 10 établissements aléatoires
router.get(
  "/random-etablissements",
  adminDashboardController.getRandomEtablissements,
);

module.exports = router;
