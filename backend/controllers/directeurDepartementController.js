const { sequelize } = require("../models");

// Récupérer tous les départements de l'établissement du directeur
exports.getDirecteurDepartements = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    const { search, page = 1, limit = 12 } = req.query;

    console.log("=== DEBUT getDirecteurDepartements ===");
    console.log("Directeur ID:", directeurId);
    console.log("Filtres:", { search, page, limit });

    // Récupérer l'établissement du directeur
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
    console.log("ID Établissement:", idEtablissement);

    // Construction de la requête avec filtres
    let whereConditions = ["d.id_etablissement = $1"];
    let params = [idEtablissement];
    let paramIndex = 2;

    if (search && search.trim() !== "") {
      whereConditions.push(
        `(LOWER(d.nom_departement) LIKE LOWER($${paramIndex}) OR LOWER(d.code_departement) LIKE LOWER($${paramIndex}))`
      );
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    const whereClause = whereConditions.join(" AND ");

    // Compter le total
    const countQuery = `
      SELECT COUNT(*) as total
      FROM departement d
      WHERE ${whereClause}
    `;

    const countResult = await sequelize.query(countQuery, {
      bind: params,
      type: sequelize.QueryTypes.SELECT,
    });

    const total = parseInt(countResult[0].total);
    const offset = (page - 1) * limit;

    // Récupérer les départements avec leurs statistiques
    const query = `
      SELECT 
        d.id_departement,
        d.nom_departement,
        d.code_departement,
        d.description,
        d.date_creation,
        COUNT(DISTINCT n.id_niveau) as nombre_niveaux,
        COUNT(DISTINCT s.id_specialite) as nombre_specialites,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as nombre_enseignants
      FROM departement d
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      LEFT JOIN enseignant ens ON d.id_etablissement = ens.id_etablissement_principal
      WHERE ${whereClause}
      GROUP BY d.id_departement, d.nom_departement, d.code_departement, d.description, d.date_creation
      ORDER BY d.nom_departement
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(parseInt(limit), offset);

    const departements = await sequelize.query(query, {
      bind: params,
      type: sequelize.QueryTypes.SELECT,
    });

    console.log(`✅ Trouvé ${departements.length} départements sur ${total} total`);

    res.json({
      success: true,
      departements,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("❌ Erreur:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des départements",
      error: error.message,
    });
  }
};

// Récupérer les détails d'un département
exports.getDepartementDetails = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    const { id } = req.params;

    // Vérifier que le département appartient à l'établissement du directeur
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
        message: "Établissement non trouvé",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    // Récupérer les détails du département
    const departement = await sequelize.query(
      `
      SELECT 
        d.*,
        e.nom_etablissement,
        COUNT(DISTINCT n.id_niveau) as nombre_niveaux,
        COUNT(DISTINCT s.id_specialite) as nombre_specialites,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as nombre_enseignants
      FROM departement d
      LEFT JOIN etablissement e ON d.id_etablissement = e.id_etablissement
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      LEFT JOIN enseignant ens ON d.id_etablissement = ens.id_etablissement_principal
      WHERE d.id_departement = $1 AND d.id_etablissement = $2
      GROUP BY d.id_departement, e.nom_etablissement
    `,
      {
        bind: [id, idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    if (departement.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Département non trouvé",
      });
    }

    // Récupérer les niveaux du département
    const niveaux = await sequelize.query(
      `
      SELECT 
        n.*,
        COUNT(DISTINCT s.id_specialite) as nombre_specialites,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants
      FROM niveau n
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      WHERE n.id_departement = $1
      GROUP BY n.id_niveau
      ORDER BY n.nom_niveau
    `,
      {
        bind: [id],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      departement: departement[0],
      niveaux,
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des détails",
      error: error.message,
    });
  }
};

// Statistiques des départements
exports.getDepartementsStats = async (req, res) => {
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
        message: "Établissement non trouvé",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    const stats = await sequelize.query(
      `
      SELECT 
        COUNT(DISTINCT d.id_departement) as total_departements,
        COUNT(DISTINCT n.id_niveau) as total_niveaux,
        COUNT(DISTINCT s.id_specialite) as total_specialites,
        COUNT(DISTINCT et.numero_utilisateur) as total_etudiants,
        COUNT(DISTINCT ens.numero_utilisateur) as total_enseignants
      FROM departement d
      LEFT JOIN niveau n ON d.id_departement = n.id_departement
      LEFT JOIN specialite s ON n.id_niveau = s.id_niveau
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      LEFT JOIN enseignant ens ON d.id_etablissement = ens.id_etablissement_principal
      WHERE d.id_etablissement = $1
    `,
      {
        bind: [idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      stats: stats[0],
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des statistiques",
      error: error.message,
    });
  }
};

// Récupérer les spécialités d'un département
exports.getDepartementSpecialites = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    const { id } = req.params;

    // Vérifier que le département appartient à l'établissement du directeur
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
        message: "Établissement non trouvé",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    // Récupérer les spécialités
    const specialites = await sequelize.query(
      `
      SELECT 
        s.id_specialite,
        s.code_specialite,
        s.nom_specialite,
        n.nom_niveau,
        COUNT(DISTINCT et.numero_utilisateur) as nombre_etudiants
      FROM specialite s
      INNER JOIN niveau n ON s.id_niveau = n.id_niveau
      INNER JOIN departement d ON n.id_departement = d.id_departement
      LEFT JOIN etudiant et ON s.id_specialite = et.id_specialite
      WHERE d.id_departement = $1 AND d.id_etablissement = $2
      GROUP BY s.id_specialite, s.code_specialite, s.nom_specialite, n.nom_niveau
      ORDER BY n.nom_niveau, s.nom_specialite
    `,
      {
        bind: [id, idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      specialites,
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des spécialités",
      error: error.message,
    });
  }
};

// Récupérer les enseignants d'un département
exports.getDepartementEnseignants = async (req, res) => {
  try {
    const directeurId = req.user.numero_utilisateur;
    const { id } = req.params;

    // Vérifier que le département appartient à l'établissement du directeur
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
        message: "Établissement non trouvé",
      });
    }

    const idEtablissement = directeurInfo[0].id_etablissement;

    // Récupérer les enseignants
    const enseignants = await sequelize.query(
      `
      SELECT 
        u.nom,
        u.prenom,
        u.email,
        ens.grade,
        ens.specialite
      FROM enseignant ens
      INNER JOIN utilisateur u ON ens.numero_utilisateur = u.numero_utilisateur
      INNER JOIN departement d ON ens.id_etablissement_principal = d.id_etablissement
      WHERE d.id_departement = $1 AND d.id_etablissement = $2
      ORDER BY u.nom, u.prenom
    `,
      {
        bind: [id, idEtablissement],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    res.json({
      success: true,
      enseignants,
    });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des enseignants",
      error: error.message,
    });
  }
};
