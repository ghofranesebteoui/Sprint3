const { sequelize } = require("../models");

// Récupérer les statistiques du dashboard directeur
exports.getDashboardStats = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    console.log('Fetching stats for directeur:', directeurId);

    // Récupérer l'établissement du directeur connecté
    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Directeur info:', directeurInfo);

    if (directeurInfo.length === 0) {
      console.log('Aucun établissement trouvé pour le directeur:', directeurId);
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
        debug: { directeurId }
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;
    console.log('ID Etablissement:', idEtablissement);

    // Récupérer les informations de l'établissement
    const etablissementInfo = await sequelize.query(
      `SELECT e.nom_etablissement, v.nom_ville 
       FROM etablissement e
       LEFT JOIN ville v ON e.id_ville = v.id_ville
       WHERE e.id_etablissement = $1`,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    // Statistiques globales
    const stats = await sequelize.query(
      `
      SELECT 
        (SELECT COUNT(DISTINCT et.numero_utilisateur) 
         FROM etudiant et 
         WHERE et.id_etablissement = $1) as total_etudiants,
        (SELECT COUNT(DISTINCT ens.numero_utilisateur) 
         FROM enseignant ens 
         WHERE ens.id_etablissement_principal = $1) as total_enseignants,
        (SELECT COUNT(DISTINCT d.id_departement) 
         FROM departement d 
         WHERE d.id_etablissement = $1) as total_departements,
        (SELECT COUNT(DISTINCT s.id_specialite) 
         FROM specialite s 
         JOIN niveau n ON s.id_niveau = n.id_niveau 
         JOIN departement dep ON n.id_departement = dep.id_departement 
         WHERE dep.id_etablissement = $1) as total_specialites
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Stats result:', stats[0]);

    res.json({
      success: true,
      stats: stats[0],
      etablissement: etablissementInfo.length > 0 ? etablissementInfo[0] : null,
      debug: {
        directeurId,
        idEtablissement
      }
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques",
      error: error.message,
    });
  }
};

// Récupérer la répartition des étudiants par département
exports.getEtudiantsParDepartement = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;

    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (directeurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    const data = await sequelize.query(
      `
      SELECT 
        d.nom_departement,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants
      FROM departement d
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      WHERE d.id_etablissement = $1
      GROUP BY d.id_departement, d.nom_departement
      ORDER BY nombre_etudiants DESC
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des données:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des données",
      error: error.message,
    });
  }
};

// Récupérer l'évolution des inscriptions
exports.getEvolutionInscriptions = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    console.log('Fetching evolution for directeur:', directeurId);

    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Directeur info for evolution:', directeurInfo);

    if (directeurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;
    console.log('ID Etablissement for evolution:', idEtablissement);

    const data = await sequelize.query(
      `
      SELECT 
        TO_CHAR(u.date_creation, 'YYYY-MM') as mois,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_inscriptions
      FROM utilisateur u
      JOIN etudiant et ON u.numero_utilisateur = et.numero_utilisateur
      WHERE et.id_etablissement = $1 
        AND u.date_creation >= CURRENT_DATE - INTERVAL '13 months'
        AND u.date_creation <= CURRENT_DATE
      GROUP BY TO_CHAR(u.date_creation, 'YYYY-MM')
      ORDER BY mois ASC
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Evolution data:', data);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des données:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des données",
      error: error.message,
    });
  }
};

// Récupérer la répartition par niveaux
exports.getRepartitionNiveaux = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;

    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (directeurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    const data = await sequelize.query(
      `
      SELECT 
        et.niveau_actuel as niveau,
        COUNT(et.numero_utilisateur) as nombre_etudiants
      FROM etudiant et
      WHERE et.id_etablissement = $1
      GROUP BY et.niveau_actuel
      ORDER BY et.niveau_actuel ASC
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des données:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des données",
      error: error.message,
    });
  }
};

// Récupérer les départements avec détails
exports.getDepartements = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;

    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (directeurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    const data = await sequelize.query(
      `
      SELECT 
        d.id_departement,
        d.nom_departement,
        d.code_departement,
        COUNT(DISTINCT et.numero_utilisateur) as effectif_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as effectif_enseignants,
        COUNT(DISTINCT n.id_niveau) as nombre_niveaux,
        COUNT(DISTINCT s.id_specialite) as nombre_specialites
      FROM departement d
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      LEFT JOIN enseignant ens ON d.id_etablissement = ens.id_etablissement_principal
      WHERE d.id_etablissement = $1
      GROUP BY d.id_departement, d.nom_departement, d.code_departement
      ORDER BY effectif_etudiants DESC
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des départements:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des départements",
      error: error.message,
    });
  }
};

// Récupérer la comparaison inter-départements
exports.getComparaisonDepartements = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;

    const directeurInfo = await sequelize.query(
      `SELECT id_etablissement FROM directeur_etablissement WHERE numero_utilisateur = $1`,
      {
        bind: [directeurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (directeurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Établissement non trouvé pour ce directeur",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    const data = await sequelize.query(
      `
      SELECT 
        d.nom_departement,
        d.code_departement,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as nombre_enseignants,
        CASE 
          WHEN COUNT(DISTINCT et.numero_utilisateur) > 0 
          THEN ROUND(COUNT(DISTINCT ens.numero_utilisateur)::numeric / COUNT(DISTINCT et.numero_utilisateur)::numeric, 2)
          ELSE 0 
        END as ratio_enseignant_etudiant,
        COUNT(DISTINCT s.id_specialite) as nombre_specialites
      FROM departement d
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      LEFT JOIN enseignant ens ON d.id_etablissement = ens.id_etablissement_principal
      WHERE d.id_etablissement = $1
      GROUP BY d.id_departement, d.nom_departement, d.code_departement
      ORDER BY nombre_etudiants DESC
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des données:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des données",
      error: error.message,
    });
  }
};
