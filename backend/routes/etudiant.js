const express = require("express");
const router = express.Router();
const { sequelize } = require("../models");
const { authenticateToken } = require("../middleware/auth");

// GET /api/etudiant/profile - Récupérer le profil de l'étudiant connecté
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const numeroUtilisateur = req.user.numero_utilisateur;

    const [results] = await sequelize.query(
      `
      SELECT 
        u.numero_utilisateur,
        u.nom,
        u.prenom,
        u.email,
        u.telephone,
        u.sexe,
        e.numero_etudiant as matricule,
        e.cin,
        e.date_naissance,
        e.filiere,
        e.moyenne_generale,
        v.nom_ville as ville
      FROM utilisateur u
      LEFT JOIN etudiant e ON u.numero_utilisateur = e.numero_utilisateur
      LEFT JOIN ville v ON e.id_ville = v.id_ville
      WHERE u.numero_utilisateur = :numeroUtilisateur
      `,
      {
        replacements: { numeroUtilisateur },
      },
    );

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Profil étudiant non trouvé",
      });
    }

    res.json({
      success: true,
      data: results[0],
    });
  } catch (error) {
    console.error("Erreur récupération profil étudiant:", error);
    res.status(500).json({
      success: false,
      message: "Erreur serveur",
      error: error.message,
    });
  }
});

// GET /api/etudiant/cours - Cours de l'étudiant via sa spécialité
router.get("/cours", authenticateToken, async (req, res) => {
  try {
    const numeroUtilisateur = req.user.numero_utilisateur;

    const [student] = await sequelize.query(
      `SELECT id_specialite FROM etudiant WHERE numero_utilisateur = :num`,
      { replacements: { num: numeroUtilisateur } }
    );

    if (!student.length || !student[0].id_specialite) {
      return res.json({ success: true, data: [] });
    }

    const idSpecialite = student[0].id_specialite;

    const [cours] = await sequelize.query(
      `SELECT
         m.id_matiere,
         m.nom_matiere,
         m.code_matiere,
         m.semestre,
         m.coefficient,
         s.nom_specialite,
         u.nom || ' ' || u.prenom AS enseignant
       FROM matiere m
       JOIN specialite s ON s.id_specialite = m.id_specialite
       LEFT JOIN enseignant_matiere em ON em.id_specialite = m.id_specialite
       LEFT JOIN utilisateur u ON em.numero_utilisateur = u.numero_utilisateur
       WHERE m.id_specialite = :idSpecialite
       ORDER BY m.semestre, m.nom_matiere`,
      { replacements: { idSpecialite } }
    );

    res.json({ success: true, data: cours });
  } catch (error) {
    console.error("Erreur récupération cours:", error);
    res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
  }
});

// GET /api/etudiant/notes - Notes de l'étudiant
router.get("/notes", authenticateToken, async (req, res) => {
  try {
    const numeroUtilisateur = req.user.numero_utilisateur;

    const [notes] = await sequelize.query(
      `SELECT
         m.id_matiere,
         m.nom_matiere,
         m.code_matiere,
         m.semestre,
         m.coefficient AS coef_matiere,
         ex.id_examen,
         ex.type_examen,
         ex.date_examen,
         ex.coefficient AS coef_examen,
         ex.annee_universitaire,
         n.valeur AS note,
         n.date_saisie
       FROM note n
       JOIN examen ex ON n.id_examen = ex.id_examen
       JOIN matiere m ON ex.id_matiere = m.id_matiere
       WHERE n.numero_utilisateur = :num
       ORDER BY m.semestre, m.nom_matiere, ex.date_examen NULLS LAST, ex.id_examen`,
      { replacements: { num: numeroUtilisateur } }
    );

    res.json({ success: true, data: notes });
  } catch (error) {
    console.error("Erreur récupération notes:", error);
    res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
  }
});

// GET /api/etudiant/dashboard - Toutes les données pour le dashboard étudiant
router.get("/dashboard", authenticateToken, async (req, res) => {
  try {
    const num = req.user.numero_utilisateur;

    // Spécialité de l'étudiant
    const [studentRows] = await sequelize.query(
      `SELECT id_specialite FROM etudiant WHERE numero_utilisateur = :num`,
      { replacements: { num } }
    );
    const idSpecialite = studentRows[0]?.id_specialite || null;

    // Notes brutes de l'étudiant (une ligne par examen)
    const [rawNotes] = await sequelize.query(`
      SELECT
        m.id_matiere,
        m.nom_matiere,
        m.code_matiere,
        m.semestre,
        n.valeur,
        COALESCE(ex.coefficient, 1) AS coef_examen
      FROM note n
      JOIN examen ex ON n.id_examen = ex.id_examen
      JOIN matiere m ON ex.id_matiere = m.id_matiere
      WHERE n.numero_utilisateur = :num`,
      { replacements: { num } }
    );

    // Notes brutes de toute la spécialité (pour moyennes de classe)
    let classNotes = [];
    if (idSpecialite) {
      const [classRows] = await sequelize.query(`
        SELECT m.id_matiere, n.valeur
        FROM note n
        JOIN examen ex ON n.id_examen = ex.id_examen
        JOIN matiere m ON ex.id_matiere = m.id_matiere
        JOIN etudiant e ON n.numero_utilisateur = e.numero_utilisateur
        WHERE m.id_specialite = :sp`,
        { replacements: { sp: idSpecialite } }
      );
      classNotes = classRows;
    }

    // Prochains examens
    let upcomingExams = [];
    if (idSpecialite) {
      const [examRows] = await sequelize.query(`
        SELECT m.nom_matiere, ex.type_examen, ex.date_examen
        FROM examen ex
        JOIN matiere m ON ex.id_matiere = m.id_matiere
        WHERE m.id_specialite = :sp AND ex.date_examen >= CURRENT_DATE
        ORDER BY ex.date_examen
        LIMIT 5`,
        { replacements: { sp: idSpecialite } }
      );
      upcomingExams = examRows;
    }

    // Nombre de matières
    let nbMatieres = 0;
    if (idSpecialite) {
      const [countRows] = await sequelize.query(
        `SELECT COUNT(*) AS nb FROM matiere WHERE id_specialite = :sp`,
        { replacements: { sp: idSpecialite } }
      );
      nbMatieres = parseInt(countRows[0]?.nb || 0);
    }

    // Classement dans la spécialité
    let rang = null, totalEtudiants = null;
    if (idSpecialite) {
      const [rankRows] = await sequelize.query(`
        SELECT n.numero_utilisateur, AVG(n.valeur) AS moy
        FROM note n
        JOIN examen ex ON n.id_examen = ex.id_examen
        JOIN matiere m ON ex.id_matiere = m.id_matiere
        JOIN etudiant e ON n.numero_utilisateur = e.numero_utilisateur
        WHERE m.id_specialite = :sp
        GROUP BY n.numero_utilisateur
        ORDER BY moy DESC`,
        { replacements: { sp: idSpecialite } }
      );
      totalEtudiants = rankRows.length;
      // eslint-disable-next-line eqeqeq
      const myPos = rankRows.findIndex(r => r.numero_utilisateur == num);
      if (myPos >= 0) rang = myPos + 1;
    }

    // ── Calculs en JS (évite les casts SQL ::numeric) ─────────────────

    // Moyenne pondérée par matière
    const matiereAcc = {};
    for (const row of rawNotes) {
      if (!matiereAcc[row.id_matiere]) {
        matiereAcc[row.id_matiere] = {
          id_matiere: row.id_matiere,
          nom_matiere: row.nom_matiere,
          code_matiere: row.code_matiere,
          semestre: row.semestre,
          sumV: 0,
          sumC: 0,
        };
      }
      const c = parseFloat(row.coef_examen) || 1;
      matiereAcc[row.id_matiere].sumV += parseFloat(row.valeur) * c;
      matiereAcc[row.id_matiere].sumC += c;
    }
    const notesData = Object.values(matiereAcc)
      .map(m => ({
        id_matiere: m.id_matiere,
        nom_matiere: m.nom_matiere,
        code_matiere: m.code_matiere,
        semestre: m.semestre,
        note_moyenne: m.sumC > 0 ? Math.round((m.sumV / m.sumC) * 100) / 100 : 0,
      }))
      .sort((a, b) => parseInt(a.semestre) - parseInt(b.semestre) || a.nom_matiere.localeCompare(b.nom_matiere));

    // Moyenne de classe par matière
    const classAcc = {};
    for (const row of classNotes) {
      if (!classAcc[row.id_matiere]) classAcc[row.id_matiere] = { sum: 0, count: 0 };
      classAcc[row.id_matiere].sum += parseFloat(row.valeur);
      classAcc[row.id_matiere].count++;
    }
    const classAvgMap = {};
    for (const [id, d] of Object.entries(classAcc)) {
      classAvgMap[id] = d.count > 0 ? Math.round((d.sum / d.count) * 100) / 100 : 0;
    }

    // Évolution par semestre
    const semAcc = {};
    for (const row of rawNotes) {
      const s = String(row.semestre);
      if (!semAcc[s]) semAcc[s] = { sum: 0, count: 0 };
      semAcc[s].sum += parseFloat(row.valeur);
      semAcc[s].count++;
    }
    const evolution = Object.entries(semAcc)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .map(([s, d]) => ({ semestre: `S${s}`, moyenne: Math.round((d.sum / d.count) * 100) / 100 }));

    // Construction de la réponse
    const competences = notesData.map(m => ({
      matiere: m.code_matiere || m.nom_matiere.slice(0, 6),
      note: m.note_moyenne,
      moyenne: classAvgMap[m.id_matiere] || 0,
    }));

    const matieres = notesData.map(m => {
      const note = m.note_moyenne;
      const moy = classAvgMap[m.id_matiere] || 0;
      const diff = parseFloat((note - moy).toFixed(1));
      return {
        nom: m.nom_matiere,
        code: m.code_matiere,
        semestre: m.semestre,
        note,
        moyenneClasse: moy,
        ecart: moy > 0 ? (diff >= 0 ? `+${diff}` : `${diff}`) : '—',
        statut: note >= 16 ? 'excellent' : note >= 14 ? 'bon' : note >= 12 ? 'correct' : 'ameliorer',
        progression: Math.round((note / 20) * 100),
      };
    });

    const alertes = [];
    upcomingExams.forEach(ex => {
      const daysLeft = ex.date_examen
        ? Math.max(0, Math.ceil((new Date(ex.date_examen) - new Date()) / 86400000))
        : null;
      alertes.push({
        type: 'info',
        titre: `${ex.type_examen}${daysLeft !== null ? ` dans ${daysLeft} jour${daysLeft > 1 ? 's' : ''}` : ''}`,
        message: `${ex.nom_matiere}${ex.date_examen ? ` — ${new Date(ex.date_examen).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long' })}` : ''}`,
      });
    });
    matieres.forEach(m => {
      if (m.note > 0 && m.note < 10) {
        alertes.push({ type: 'warning', titre: m.nom, message: `Note ${m.note}/20 — en dessous de la note de passage` });
      } else if (m.note >= 16 && m.moyenneClasse > 0) {
        alertes.push({ type: 'success', titre: `Excellent en ${m.nom}`, message: `${m.ecart} points au-dessus de la moyenne de classe` });
      }
    });

    const semestreActuel = notesData.length > 0
      ? Math.max(...notesData.map(m => parseInt(m.semestre) || 0))
      : 1;

    const classement = rang && totalEtudiants
      ? `Top ${Math.round((rang / totalEtudiants) * 100)}%`
      : null;

    res.json({
      success: true,
      data: {
        stats: {
          nb_matieres: nbMatieres,
          semestre_actuel: semestreActuel,
          classement,
          rang,
          total_etudiants: totalEtudiants,
        },
        competences,
        evolution,
        matieres,
        alertes: alertes.slice(0, 5),
      },
    });
  } catch (error) {
    console.error("Erreur dashboard étudiant:", error);
    res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
  }
});

module.exports = router;
