const { sequelize } = require("../models");

// Récupérer les statistiques du dashboard recteur
exports.getDashboardStats = async (req, res) => {
  try {
    const recteurId = req.user.numero_utilisateur;

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (recteurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;

    // Statistiques globales
    const stats = await sequelize.query(
      `
      SELECT 
        (SELECT COUNT(*) FROM etablissement WHERE id_rectorat = $1 AND statut != 'ARCHIVE') as total_etablissements,
        (SELECT COUNT(DISTINCT et.numero_utilisateur) 
         FROM etudiant et 
         JOIN etablissement e ON et.id_etablissement = e.id_etablissement 
         WHERE e.id_rectorat = $1) as total_etudiants,
        (SELECT COUNT(DISTINCT ens.numero_utilisateur) 
         FROM enseignant ens 
         JOIN etablissement e ON ens.id_etablissement_principal = e.id_etablissement 
         WHERE e.id_rectorat = $1) as total_enseignants,
        (SELECT COUNT(DISTINCT d.numero_utilisateur) 
         FROM directeur_etablissement d 
         JOIN etablissement e ON d.id_etablissement = e.id_etablissement 
         WHERE e.id_rectorat = $1) as total_directeurs,
        (SELECT COUNT(DISTINCT s.id_specialite) 
         FROM specialite s 
         JOIN niveau n ON s.id_niveau = n.id_niveau 
         JOIN departement dep ON n.id_departement = dep.id_departement 
         JOIN etablissement e ON dep.id_etablissement = e.id_etablissement 
         WHERE e.id_rectorat = $1) as total_specialites
    `,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      stats: stats[0],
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

// Récupérer la répartition des étudiants par établissement
exports.getEtudiantsParEtablissement = async (req, res) => {
  try {
    const recteurId = req.user.numero_utilisateur;

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (recteurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;

    const data = await sequelize.query(
      `
      SELECT 
        e.nom_etablissement,
        COUNT(et.numero_utilisateur) as nombre_etudiants
      FROM etablissement e
      LEFT JOIN etudiant et ON e.id_etablissement = et.id_etablissement
      WHERE e.id_rectorat = $1 AND e.archive = false
      GROUP BY e.id_etablissement, e.nom_etablissement
      ORDER BY nombre_etudiants DESC
      LIMIT 10
    `,
      {
        bind: [idRectorat],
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
    const recteurId = req.user.numero_utilisateur;
    console.log('Fetching evolution for recteur:', recteurId);

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Recteur info:', recteurInfo);

    if (recteurInfo.length === 0) {
      console.log('Aucun rectorat trouvé pour le recteur:', recteurId);
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;
    console.log('ID Rectorat:', idRectorat);

    // Vérifier d'abord combien d'étudiants existent pour ce rectorat
    const countEtudiants = await sequelize.query(
      `SELECT COUNT(DISTINCT et.numero_utilisateur) as total 
       FROM etudiant et 
       JOIN etablissement e ON et.id_etablissement = e.id_etablissement 
       WHERE e.id_rectorat = $1`,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );
    console.log('Total étudiants pour ce rectorat:', countEtudiants[0].total);

    // Générer les 12 derniers mois et compter les inscriptions
    const data = await sequelize.query(
      `
      WITH mois_series AS (
        SELECT 
          TO_CHAR(date_trunc('month', CURRENT_DATE - (n || ' months')::interval), 'YYYY-MM') as mois
        FROM generate_series(0, 11) n
      )
      SELECT 
        ms.mois,
        COALESCE(COUNT(DISTINCT et.numero_utilisateur), 0) as nombre_inscriptions
      FROM mois_series ms
      LEFT JOIN utilisateur u ON TO_CHAR(u.date_creation, 'YYYY-MM') = ms.mois 
        AND u.type_utilisateur = 'ETUDIANT'
      LEFT JOIN etudiant et ON u.numero_utilisateur = et.numero_utilisateur
      LEFT JOIN etablissement e ON et.id_etablissement = e.id_etablissement
      WHERE e.id_rectorat = $1 OR e.id_rectorat IS NULL
      GROUP BY ms.mois
      ORDER BY ms.mois ASC
    `,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Evolution data count:', data.length);
    console.log('Evolution data:', JSON.stringify(data, null, 2));

    res.json({
      success: true,
      data,
      debug: {
        recteurId,
        idRectorat,
        totalEtudiants: countEtudiants[0].total,
        resultCount: data.length
      }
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
    const recteurId = req.user.numero_utilisateur;

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (recteurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;

    const data = await sequelize.query(
      `
      SELECT 
        et.niveau_actuel as niveau,
        COUNT(et.numero_utilisateur) as nombre_etudiants
      FROM etudiant et
      JOIN etablissement e ON et.id_etablissement = e.id_etablissement
      WHERE e.id_rectorat = $1
      GROUP BY et.niveau_actuel
      ORDER BY et.niveau_actuel ASC
    `,
      {
        bind: [idRectorat],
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

// Récupérer les établissements sous tutelle avec détails
exports.getEtablissementsSousTutelle = async (req, res) => {
  try {
    const recteurId = req.user.numero_utilisateur;

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (recteurInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;

    const data = await sequelize.query(
      `
      SELECT 
        e.id_etablissement,
        e.nom_etablissement,
        e.type as type_etablissement,
        e.adresse,
        e.telephone,
        COUNT(DISTINCT et.numero_utilisateur) as effectif_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as effectif_enseignants,
        COUNT(DISTINCT d.numero_utilisateur) as nombre_directeurs,
        CASE 
          WHEN COUNT(DISTINCT et.numero_utilisateur) >= 3000 THEN 'excellent'
          WHEN COUNT(DISTINCT et.numero_utilisateur) >= 1500 THEN 'bon'
          WHEN COUNT(DISTINCT et.numero_utilisateur) >= 500 THEN 'moyen'
          ELSE 'faible'
        END as statut_effectif
      FROM etablissement e
      LEFT JOIN etudiant et ON e.id_etablissement = et.id_etablissement
      LEFT JOIN enseignant ens ON e.id_etablissement = ens.id_etablissement_principal
      LEFT JOIN directeur_etablissement d ON e.id_etablissement = d.id_etablissement
      WHERE e.id_rectorat = $1 AND e.archive = false
      GROUP BY e.id_etablissement, e.nom_etablissement, e.type, e.adresse, e.telephone
      ORDER BY effectif_etudiants DESC
    `,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des établissements:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des établissements",
      error: error.message,
    });
  }
};

// Récupérer la comparaison inter-établissements
exports.getComparaisonEtablissements = async (req, res) => {
  try {
    const recteurId = req.user.numero_utilisateur;
    console.log('Fetching comparaison for recteur:', recteurId);

    // Récupérer le rectorat du recteur connecté
    const recteurInfo = await sequelize.query(
      `SELECT id_rectorat FROM recteur_universite WHERE numero_utilisateur = $1`,
      {
        bind: [recteurId],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Recteur info:', recteurInfo);

    if (recteurInfo.length === 0) {
      console.log('Aucun rectorat trouvé pour le recteur:', recteurId);
      return res.status(404).json({
        success: false,
        message: "Rectorat non trouvé pour ce recteur",
      });
    }

    const idRectorat = recteurInfo[0].id_rectorat;
    console.log('ID Rectorat:', idRectorat);

    // Vérifier d'abord combien d'établissements existent pour ce rectorat
    const countEtab = await sequelize.query(
      `SELECT COUNT(*) as total FROM etablissement WHERE id_rectorat = $1`,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );
    console.log('Total établissements pour ce rectorat:', countEtab[0].total);

    const data = await sequelize.query(
      `
      SELECT 
        e.nom_etablissement,
        e.type as type_etablissement,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as nombre_enseignants,
        CASE 
          WHEN COUNT(DISTINCT et.numero_utilisateur) > 0 
          THEN ROUND(COUNT(DISTINCT ens.numero_utilisateur)::numeric / COUNT(DISTINCT et.numero_utilisateur)::numeric, 2)
          ELSE 0 
        END as ratio_enseignant_etudiant,
        COUNT(DISTINCT d.numero_utilisateur) as nombre_directeurs
      FROM etablissement e
      LEFT JOIN etudiant et ON e.id_etablissement = et.id_etablissement
      LEFT JOIN enseignant ens ON e.id_etablissement = ens.id_etablissement_principal
      LEFT JOIN directeur_etablissement d ON e.id_etablissement = d.id_etablissement
      WHERE e.id_rectorat = $1 AND e.archive = false
      GROUP BY e.id_etablissement, e.nom_etablissement, e.type
      ORDER BY nombre_etudiants DESC
    `,
      {
        bind: [idRectorat],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    console.log('Comparaison data count:', data.length);
    console.log('Comparaison data:', JSON.stringify(data, null, 2));

    res.json({
      success: true,
      data,
      debug: {
        recteurId,
        idRectorat,
        totalEtablissements: countEtab[0].total,
        resultCount: data.length
      }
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
