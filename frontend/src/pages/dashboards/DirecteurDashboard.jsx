import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Button, IconButton,
  keyframes,
} from '@mui/material';
import { Close, ArrowForward, InfoOutlined } from '@mui/icons-material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import ReactDOM from 'react-dom';
import StatCard from '../../components/Dashboard/StatCard';
import api from '../../services/api';

// ── Keyframes ──────────────────────────────────────
const popIn = keyframes`
  from { opacity:0; transform:scale(0.88) translateY(20px); }
  to   { opacity:1; transform:scale(1)    translateY(0);    }
`;
const backdropFade = keyframes`
  from { opacity:0; }
  to   { opacity:1; }
`;
const blinkDot = keyframes`
  0%,100% { opacity:1; } 50% { opacity:0.2; }
`;

// ── Portal Dialog — monte sur document.body ────────
function FullPageDialog({ open, onClose, children }) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed', inset: 0,
        zIndex: 99999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.55)',
        animation: `${backdropFade} 0.22s ease`,
      }}
    >
      <Box
        onClick={e => e.stopPropagation()}
        sx={{
          /* ── taille réduite ── */
          width: '720px',
          maxWidth: '90vw',
          maxHeight: '85vh',
          overflowY: 'auto',
          borderRadius: '24px',
          background: '#FFFFFF',
          boxShadow: '0 32px 80px rgba(15,35,70,0.22), 0 8px 32px rgba(74,144,226,0.14)',
          animation: `${popIn} 0.36s cubic-bezier(0.34,1.56,0.64,1)`,
          '&::-webkit-scrollbar': { width: '5px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: 'rgba(74,144,226,0.25)', borderRadius: '10px' },
        }}
      >
        {children}
      </Box>
    </Box>,
    document.body
  );
}

// ── Info Dialog Component ──────────────────────────
function InfoDialog({ open, onClose, title, icon, description, legend, etablissement }) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return ReactDOM.createPortal(
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed', inset: 0,
        zIndex: 99999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(0,0,0,0.55)',
        animation: `${backdropFade} 0.22s ease`,
      }}
    >
      <Box
        onClick={e => e.stopPropagation()}
        sx={{
          width: '580px',
          maxWidth: '92vw',
          maxHeight: '88vh',
          overflowY: 'auto',
          borderRadius: '24px',
          background: '#FFFFFF',
          boxShadow: '0 32px 80px rgba(15,35,70,0.22), 0 8px 32px rgba(74,144,226,0.14)',
          animation: `${popIn} 0.36s cubic-bezier(0.34,1.56,0.64,1)`,
          '&::-webkit-scrollbar': { width: '5px' },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: 'rgba(74,144,226,0.25)', borderRadius: '10px' },
        }}
      >
        {/* Header */}
        <Box sx={{
          background: 'linear-gradient(135deg,#F0F9FF 0%,#E0F2FE 100%)',
          px: 3, py: 2.5,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: '1px solid #BAE6FD',
          borderRadius: '24px 24px 0 0',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ 
              width: 56, height: 56, borderRadius: '16px', 
              background: 'linear-gradient(135deg, #DBEAFE, #BFDBFE)', 
              display: 'flex', alignItems: 'center', justifyContent: 'center', 
              fontSize: '1.8rem', 
              boxShadow: '0 4px 12px rgba(59,130,246,0.2)' 
            }}>
              {icon}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', color: '#0C4A6E', mb: 0.3 }}>
                {title}
              </Typography>
              <Typography sx={{ fontSize: '0.85rem', color: '#0369A1' }}>
                Analyse détaillée — {etablissement}
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={onClose} 
            sx={{ 
              color: '#64748B', 
              borderRadius: '12px', 
              transition: 'all 0.2s', 
              '&:hover': { 
                background: 'rgba(0,0,0,0.05)', 
                color: '#0C4A6E', 
                transform: 'rotate(90deg)' 
              } 
            }}
          >
            <Close />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ p: 3 }}>
          {/* Description Section */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Box sx={{ fontSize: '1.2rem' }}>📖</Box>
              <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#1E40AF' }}>
                Comment lire cette carte ?
              </Typography>
            </Box>
            <Typography sx={{ 
              color: '#475569', 
              lineHeight: 1.7, 
              fontSize: '0.95rem',
              pl: 4.5
            }}>
              {description}
            </Typography>
          </Box>

          {/* Legend Section */}
          {legend && (
            <Box sx={{ 
              p: 2.5, 
              borderRadius: '16px', 
              background: 'linear-gradient(135deg, #F0F9FF, #E0F2FE)',
              border: '1px solid #BAE6FD'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Box sx={{ fontSize: '1.2rem' }}>🔑</Box>
                <Typography sx={{ fontWeight: 700, fontSize: '1.05rem', color: '#1E40AF' }}>
                  Légende des indicateurs
                </Typography>
              </Box>
              <Box sx={{ pl: 4.5 }}>
                {legend}
              </Box>
            </Box>
          )}
        </Box>

        {/* Footer */}
        <Box sx={{ 
          p: 3, 
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <Button
            onClick={onClose}
            variant="contained"
            sx={{
              px: 4, py: 1.5,
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.95rem',
              textTransform: 'none',
              background: 'linear-gradient(135deg, #3B82F6, #2563EB)',
              boxShadow: '0 4px 12px rgba(59,130,246,0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
                boxShadow: '0 6px 16px rgba(59,130,246,0.4)',
              }
            }}
          >
            Fermer
          </Button>
        </Box>
      </Box>
    </Box>,
    document.body
  );
}

// ── Main Component ─────────────────────────────────
const DirecteurDashboard = () => {
  const navigate = useNavigate();
  const [loading,        setLoading]        = useState(true);
  const [dialogOpen,     setDialogOpen]     = useState(false);
  const [infoDialogOpen, setInfoDialogOpen] = useState(false);
  const [currentInfo,    setCurrentInfo]    = useState(null);
  const [hovCard,        setHovCard]        = useState(null);
  const [stats,          setStats]          = useState({ total_etudiants: 0, total_enseignants: 0, total_departements: 0, total_specialites: 0 });
  const [etablissementInfo, setEtablissementInfo] = useState({ nom_etablissement: '', nom_ville: '' });
  const [evolutionData,  setEvolutionData]  = useState([]);
  const [comparaisonData,setComparaisonData]= useState([]);
  const [departementsData,setDepartementsData]= useState([]);

  useEffect(() => { fetchAllData(); }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchStats(), fetchEvolutionInscriptions(), fetchComparaisonDepartements(), fetchDepartements()]);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/directeur/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.stats);
        if (res.data.etablissement) {
          setEtablissementInfo({
            nom_etablissement: res.data.etablissement.nom_etablissement || '',
            nom_ville: res.data.etablissement.nom_ville || '',
          });
        }
      }
    } catch (e) { console.error(e); }
  };

  const fetchEvolutionInscriptions = async () => {
    try {
      const res = await api.get('/directeur/dashboard/evolution-inscriptions');
      if (res.data.success && res.data.data) {
        setEvolutionData(res.data.data.map(item => ({
          mois: new Date(item.mois + '-01').toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }),
          inscriptions: parseInt(item.nombre_inscriptions) || 0,
        })));
      }
    } catch (e) { console.error(e); }
  };

  const fetchComparaisonDepartements = async () => {
    try {
      const res = await api.get('/directeur/dashboard/comparaison-departements');
      if (res.data.success && res.data.data) setComparaisonData(res.data.data);
    } catch (e) { console.error(e); }
  };

  const fetchDepartements = async () => {
    try {
      const res = await api.get('/directeur/dashboard/departements');
      if (res.data.success && res.data.data) setDepartementsData(res.data.data);
    } catch (e) { console.error(e); }
  };

  // ── Info content definitions ──
  const infoContent = {
    evolution: {
      title: "Évolution des inscriptions (12 derniers mois)",
      icon: "📊",
      description: "Ce graphique linéaire retrace l'évolution annuelle du nombre d'inscriptions d'étudiants sur l'ensemble des départements de votre établissement. Chaque point représente le nombre total de nouvelles inscriptions enregistrées durant un mois donné. Une tendance haussière indique une amélioration de l'attractivité de votre établissement.",
      legend: (
        <>
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Box sx={{ width: 12, height: 12, borderRadius: '50%', background: '#EF4444' }} />
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                Nombre d'inscriptions
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Total des nouvelles inscriptions par mois
            </Typography>
          </Box>
          <Box sx={{ 
            mt: 2, 
            p: 2, 
            borderRadius: '12px', 
            background: 'rgba(59,130,246,0.08)',
            border: '1px solid rgba(59,130,246,0.2)'
          }}>
            <Typography sx={{ fontSize: '0.85rem', color: '#1E40AF', fontWeight: 600 }}>
              💡 Période analysée : 2025-2026
            </Typography>
          </Box>
        </>
      )
    },
    topDepartements: {
      title: "Top Départements",
      icon: "🏛️",
      description: "Ce classement présente vos 5 départements les plus importants en termes d'effectifs étudiants. Les médailles 🥇🥈🥉 distinguent le podium. Cette vue permet d'identifier rapidement les départements phares de votre établissement et de comparer leur taille relative.",
      legend: (
        <>
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Box sx={{ fontSize: '1.2rem' }}>🥇</Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                1ère place
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Département avec le plus grand nombre d'étudiants
            </Typography>
          </Box>
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Box sx={{ fontSize: '1.2rem' }}>🥈</Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                2ème place
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Deuxième département en termes d'effectifs
            </Typography>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Box sx={{ fontSize: '1.2rem' }}>🥉</Box>
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                3ème place
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Troisième département en termes d'effectifs
            </Typography>
          </Box>
        </>
      )
    },
    comparaison: {
      title: "Comparaison inter-départements",
      icon: "🏆",
      description: "Ce tableau comparatif présente l'ensemble de vos départements classés par nombre d'étudiants. Le ratio Enseignant/Étudiant (E/É) est un indicateur clé de la qualité d'encadrement pédagogique. Un ratio élevé (vert) signifie un meilleur encadrement, tandis qu'un ratio faible (rouge) peut indiquer une surcharge.",
      legend: (
        <>
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Chip 
                label="Bon" 
                size="small" 
                sx={{ 
                  background: '#D1FAE5', 
                  color: '#065F46', 
                  fontWeight: 700,
                  height: 24
                }} 
              />
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                Ratio 1:≤20
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Encadrement optimal - 1 enseignant pour 20 étudiants ou moins
            </Typography>
          </Box>
          <Box sx={{ mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Chip 
                label="Moyen" 
                size="small" 
                sx={{ 
                  background: '#FEF3C7', 
                  color: '#92400E', 
                  fontWeight: 700,
                  height: 24
                }} 
              />
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                Ratio 1:21-33
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Encadrement acceptable - Entre 21 et 33 étudiants par enseignant
            </Typography>
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <Chip 
                label="Faible" 
                size="small" 
                sx={{ 
                  background: '#FEE2E2', 
                  color: '#991B1B', 
                  fontWeight: 700,
                  height: 24
                }} 
              />
              <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E' }}>
                Ratio 1:>33
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Encadrement insuffisant - Plus de 33 étudiants par enseignant
            </Typography>
          </Box>
        </>
      )
    },
    departements: {
      title: "Départements de l'établissement",
      icon: "🏛️",
      description: "Ce tableau récapitulatif liste l'ensemble des départements de votre établissement avec leurs effectifs détaillés en temps réel. Il permet une vue d'ensemble complète de la structure organisationnelle et des ressources humaines de chaque département.",
      legend: (
        <>
          <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E', mb: 0.5 }}>
              📊 Étudiants
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Nombre total d'étudiants inscrits dans le département
            </Typography>
          </Box>
          <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E', mb: 0.5 }}>
              👨‍🏫 Enseignants
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Nombre d'enseignants affectés au département
            </Typography>
          </Box>
          <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E', mb: 0.5 }}>
              📚 Niveaux
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Nombre de niveaux d'études proposés (L1, L2, L3, M1, M2, etc.)
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 600, color: '#0C4A6E', mb: 0.5 }}>
              🎓 Spécialités
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: '#475569', pl: 2.5 }}>
              Nombre de filières et spécialités disponibles
            </Typography>
          </Box>
        </>
      )
    }
  };

  const openInfoDialog = (type) => {
    setCurrentInfo(infoContent[type]);
    setInfoDialogOpen(true);
  };

  // ── user types for dialog ──
  const userTypes = [
    {
      label: 'Enseignants', emoji: '👨‍🏫',
      count: stats.total_enseignants,
      desc: "Dispensent les cours et suivent les performances de leurs étudiants.",
      badge: `${stats.total_enseignants} inscrits`, stat: '89% actifs', statIcon: '✅',
      color: '#3B82F6', 
      bgColor: '#EFF6FF',
      countColor: '#3B82F6',
      badgeBg: '#DBEAFE', 
      badgeColor: '#1E40AF',
      iconBg: '#E0F2FE',
      arrowBg: '#E0F2FE', 
      arrowColor: '#3B82F6',
      path: '/dashboard/directeur/users?role=enseignant',
    },
    {
      label: 'Étudiants', emoji: '👨‍🎓',
      count: stats.total_etudiants,
      desc: "Suivent leurs cursus et progressent grâce aux outils d'analyse IA.",
      badge: `${stats.total_etudiants} inscrits`, stat: 'Taux 76.8%', statIcon: '📊',
      color: '#10B981', 
      bgColor: '#F0FDF4',
      countColor: '#10B981',
      badgeBg: '#D1FAE5', 
      badgeColor: '#065F46',
      iconBg: '#D1FAE5',
      arrowBg: '#D1FAE5', 
      arrowColor: '#10B981',
      path: '/dashboard/directeur/users?role=etudiant',
    },
  ];

  return (
    <Box>
      {/* ── Header ───────────────────────────────── */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, background: 'linear-gradient(135deg,#1E3A8A,#1E40AF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', mb: 1 }}>
              Dashboard Directeur
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {etablissementInfo.nom_etablissement || 'Chargement...'} - Vue d'ensemble
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button variant="contained" startIcon={<span>👨‍💼</span>} onClick={() => setDialogOpen(true)}
              sx={{
                px: 3, py: 1.3, borderRadius: '14px', fontWeight: 800, fontSize: '0.88rem',
                color: '#fff', textTransform: 'none',
                background: 'linear-gradient(135deg,#4A90E2,#357ABD)',
                boxShadow: '0 6px 24px rgba(74,144,226,0.35)',
                position: 'relative', overflow: 'hidden', transition: 'all 0.3s ease',
                '&::after': { content: '""', position: 'absolute', top: '-50%', left: '-70%', width: '40%', height: '200%', background: 'rgba(255,255,255,0.18)', transform: 'skewX(-22deg)', transition: 'left 0.5s ease' },
                '&:hover': { background: 'linear-gradient(135deg,#4A90E2,#357ABD)', transform: 'translateY(-2px)', boxShadow: '0 10px 32px rgba(74,144,226,0.45)' },
                '&:hover::after': { left: '130%' },
              }}>
              Gestion des utilisateurs
            </Button>
            <Button variant="contained" startIcon={<span>🏛️</span>} onClick={() => navigate('/dashboard/directeur/departements')}
              sx={{
                px: 3, py: 1.3, borderRadius: '14px', fontWeight: 800, fontSize: '0.88rem',
                color: '#fff', textTransform: 'none',
                background: 'linear-gradient(135deg,#06D6A0,#04B884)',
                boxShadow: '0 6px 24px rgba(6,214,160,0.35)',
                position: 'relative', overflow: 'hidden', transition: 'all 0.3s ease',
                '&::after': { content: '""', position: 'absolute', top: '-50%', left: '-70%', width: '40%', height: '200%', background: 'rgba(255,255,255,0.18)', transform: 'skewX(-22deg)', transition: 'left 0.5s ease' },
                '&:hover': { background: 'linear-gradient(135deg,#06D6A0,#04B884)', transform: 'translateY(-2px)', boxShadow: '0 10px 32px rgba(6,214,160,0.45)' },
                '&:hover::after': { left: '130%' },
              }}>
              Gestion des départements
            </Button>
          </Box>
        </Box>
      </Box>

      {/* ── Stat Cards ───────────────────────────── */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { title: 'Effectif total',  value: stats.total_etudiants?.toString() || '0',    change: 'Étudiants inscrits',   icon: '👥',  iconBg: 'mint'     },
          { title: 'Enseignants',     value: stats.total_enseignants?.toString() || '0',  change: 'Corps enseignant',     icon: '👨‍🏫', iconBg: 'lavender' },
          { title: 'Départements',    value: stats.total_departements?.toString() || '0', change: 'Départements actifs',  icon: '🏛️', iconBg: 'peach'    },
          { title: 'Spécialités',     value: stats.total_specialites?.toString() || '0',  change: 'Filières disponibles', icon: '🎓',  iconBg: 'coral'    },
        ].map((s, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}><StatCard {...s} /></Grid>
        ))}
      </Grid>

      {/* ── Charts ───────────────────────────────── */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  📊 Évolution des inscriptions (12 derniers mois)
                </Typography>
                <IconButton
                  onClick={() => openInfoDialog('evolution')}
                  sx={{
                    background: 'linear-gradient(135deg, #E0F2FE, #BAE6FD)',
                    color: '#0369A1',
                    width: 36,
                    height: 36,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #BAE6FD, #7DD3FC)',
                      transform: 'scale(1.1)',
                      boxShadow: '0 4px 12px rgba(3,105,161,0.3)',
                    }
                  }}
                >
                  <InfoOutlined sx={{ fontSize: 20 }} />
                </IconButton>
              </Box>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Chargement...</Typography></Box>
              ) : evolutionData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={evolutionData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="mois" stroke="#6B7280" angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="#6B7280" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} formatter={v => [`${v} étudiants`, 'Nouvelles inscriptions']} />
                    <Legend />
                    <Bar dataKey="inscriptions" fill="#4D9FFF" name="Nouvelles inscriptions" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Aucune donnée disponible</Typography></Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  🏛️ Top Départements
                </Typography>
                <IconButton
                  onClick={() => openInfoDialog('topDepartements')}
                  sx={{
                    background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
                    color: '#92400E',
                    width: 36,
                    height: 36,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #FDE68A, #FCD34D)',
                      transform: 'scale(1.1)',
                      boxShadow: '0 4px 12px rgba(146,64,14,0.3)',
                    }
                  }}
                >
                  <InfoOutlined sx={{ fontSize: 20 }} />
                </IconButton>
              </Box>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Chargement...</Typography></Box>
              ) : comparaisonData.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {comparaisonData.slice(0, 5).map((dept, index) => (
                    <Box key={index} sx={{ p: 2, borderRadius: 2, background: index === 0 ? '#FFF9E6' : '#F9FAFB', border: '1px solid #E5E7EB' }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {index === 0 && '🥇 '}{index === 1 && '🥈 '}{index === 2 && '🥉 '}
                        {dept.nom_departement}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {parseInt(dept.nombre_etudiants) || 0} étudiants • {parseInt(dept.nombre_enseignants) || 0} enseignants
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Aucune donnée disponible</Typography></Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Comparaison inter-départements */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  🏆 Comparaison inter-départements
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {!loading && comparaisonData.length > 0 && (
                    <Chip label={`${comparaisonData.length} département${comparaisonData.length > 1 ? 's' : ''}`} size="small" sx={{ background: '#EAF4FF', color: '#4D9FFF', fontWeight: 600 }} />
                  )}
                  <IconButton
                    onClick={() => openInfoDialog('comparaison')}
                    sx={{
                      background: 'linear-gradient(135deg, #DBEAFE, #BFDBFE)',
                      color: '#1E40AF',
                      width: 36,
                      height: 36,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #BFDBFE, #93C5FD)',
                        transform: 'scale(1.1)',
                        boxShadow: '0 4px 12px rgba(30,64,175,0.3)',
                      }
                    }}
                  >
                    <InfoOutlined sx={{ fontSize: 20 }} />
                  </IconButton>
                </Box>
              </Box>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Chargement...</Typography></Box>
              ) : comparaisonData.length > 0 ? (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ background: '#F9FAFB' }}>
                        {['Département', 'Code', 'Étudiants', 'Enseignants', 'Ratio E/É', 'Spécialités'].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700, textAlign: h !== 'Département' && h !== 'Code' ? 'center' : 'left' }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {comparaisonData.map((dept, index) => {
                        const nbE = parseInt(dept.nombre_etudiants) || 0;
                        const nbEns = parseInt(dept.nombre_enseignants) || 0;
                        const ratio = parseFloat(dept.ratio_enseignant_etudiant) || 0;
                        const ratioDisplay = nbE > 0 ? `1:${Math.round(nbE / nbEns)}` : 'N/A';
                        return (
                          <TableRow key={index} sx={{ '&:hover': { background: '#F9FAFB' }, background: index === 0 ? '#FFF9E6' : 'transparent' }}>
                            <TableCell sx={{ fontWeight: 600 }}>{index === 0 && '🥇 '}{index === 1 && '🥈 '}{index === 2 && '🥉 '}{dept.nom_departement}</TableCell>
                            <TableCell><Chip label={dept.code_departement || 'N/A'} size="small" sx={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 600 }} /></TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 600 }}>{nbE.toLocaleString()}</TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 600 }}>{nbEns.toLocaleString()}</TableCell>
                            <TableCell sx={{ textAlign: 'center' }}>
                              <Chip label={ratioDisplay} size="small" sx={{ background: ratio >= 0.05 ? '#D1FAE5' : ratio >= 0.03 ? '#FEF3C7' : '#FEE2E2', color: ratio >= 0.05 ? '#065F46' : ratio >= 0.03 ? '#92400E' : '#991B1B', fontWeight: 600 }} />
                            </TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 600 }}>{parseInt(dept.nombre_specialites) || 0}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Aucune donnée disponible</Typography></Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Départements table */}
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  🏛️ Départements de l'établissement
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {!loading && departementsData.length > 0 && (
                    <Chip label={`${departementsData.length} département${departementsData.length > 1 ? 's' : ''}`} size="small" sx={{ background: '#EAF4FF', color: '#4D9FFF', fontWeight: 600 }} />
                  )}
                  <IconButton
                    onClick={() => openInfoDialog('departements')}
                    sx={{
                      background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
                      color: '#92400E',
                      width: 36,
                      height: 36,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #FDE68A, #FCD34D)',
                        transform: 'scale(1.1)',
                        boxShadow: '0 4px 12px rgba(146,64,14,0.3)',
                      }
                    }}
                  >
                    <InfoOutlined sx={{ fontSize: 20 }} />
                  </IconButton>
                </Box>
              </Box>
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Chargement...</Typography></Box>
              ) : departementsData.length > 0 ? (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {['Département', 'Code', 'Étudiants', 'Enseignants', 'Niveaux', 'Spécialités'].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700 }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {departementsData.map((dept, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{ fontWeight: 600 }}>{dept.nom_departement}</TableCell>
                          <TableCell>{dept.code_departement}</TableCell>
                          <TableCell>{parseInt(dept.effectif_etudiants) || 0}</TableCell>
                          <TableCell>{parseInt(dept.effectif_enseignants) || 0}</TableCell>
                          <TableCell>{parseInt(dept.nombre_niveaux) || 0}</TableCell>
                          <TableCell>{parseInt(dept.nombre_specialites) || 0}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}><Typography color="text.secondary">Aucun département disponible</Typography></Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* ══════════════════════════════════════════════
          ✦ INFO DIALOG
         ══════════════════════════════════════════════ */}
      {currentInfo && (
        <InfoDialog
          open={infoDialogOpen}
          onClose={() => setInfoDialogOpen(false)}
          title={currentInfo.title}
          icon={currentInfo.icon}
          description={currentInfo.description}
          legend={currentInfo.legend}
          etablissement={etablissementInfo.nom_etablissement}
        />
      )}

      {/* ══════════════════════════════════════════════
          ✦ PORTAL DIALOG — taille réduite comme photo
         ══════════════════════════════════════════════ */}
      <FullPageDialog open={dialogOpen} onClose={() => setDialogOpen(false)}>

        {/* Header */}
        <Box sx={{
          background: 'linear-gradient(135deg,#E8EAF6 0%,#E3F2FD 100%)',
          px: 2.5, py: 2,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: '1px solid #C5CAE9',
          borderRadius: '24px 24px 0 0',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ 
              width: 48, 
              height: 48, 
              borderRadius: '14px', 
              background: '#FFFFFF', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              fontSize: '1.4rem', 
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              color: '#5E35B1'
            }}>
              👥
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: '#1A237E', mb: 0.3 }}>
                Gestion des utilisateurs
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: '#4CAF50' }} />
                <Typography sx={{ fontSize: '0.8rem', color: '#7986CB', fontWeight: 500 }}>
                  2 types · {(stats.total_enseignants + stats.total_etudiants).toLocaleString()} utilisateurs actifs
                </Typography>
              </Box>
            </Box>
          </Box>
          <IconButton 
            onClick={() => setDialogOpen(false)} 
            sx={{ 
              color: '#9FA8DA', 
              borderRadius: '10px', 
              transition: 'all 0.2s', 
              '&:hover': { 
                background: 'rgba(0,0,0,0.05)', 
                color: '#5E35B1'
              } 
            }}
          >
            <Close sx={{ fontSize: 22 }} />
          </IconButton>
        </Box>

        {/* Cards */}
        <Box sx={{ p: 2, background: '#F8FAFC', borderRadius: '0 0 24px 24px' }}>
          <Grid container spacing={1.5}>
            {userTypes.map((u, i) => (
              <Grid item xs={12} sm={6} key={u.label}>
                <Card
                  elevation={0}
                  onMouseEnter={() => setHovCard(i)}
                  onMouseLeave={() => setHovCard(null)}
                  onClick={() => { setDialogOpen(false); navigate(u.path); }}
                  sx={{
                    borderRadius: '18px', 
                    background: u.bgColor, 
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: hovCard === i ? '0 8px 24px rgba(0,0,0,0.1)' : '0 2px 8px rgba(0,0,0,0.05)',
                    transform: hovCard === i ? 'translateY(-3px)' : 'none',
                    border: `1.5px solid ${hovCard === i ? u.color + '30' : 'transparent'}`,
                  }}
                >
                  <CardContent sx={{ p: 2 }}>
                    {/* Header: Icon + Title + Arrow */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
                        {/* Icon */}
                        <Box sx={{ 
                          width: 52, 
                          height: 52, 
                          borderRadius: '15px', 
                          background: u.iconBg, 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontSize: '1.7rem',
                          transition: 'transform 0.3s', 
                          transform: hovCard === i ? 'scale(1.05)' : 'none',
                          flexShrink: 0,
                          boxShadow: '0 2px 6px rgba(0,0,0,0.06)'
                        }}>
                          {u.emoji}
                        </Box>
                        
                        {/* Title + Count */}
                        <Box sx={{ flex: 1 }}>
                          <Typography sx={{ 
                            fontWeight: 800, 
                            fontSize: '1.1rem', 
                            color: '#1E293B', 
                            mb: 0.2,
                            lineHeight: 1.2
                          }}>
                            {u.label}
                          </Typography>
                          <Typography sx={{ 
                            fontWeight: 900, 
                            fontSize: '1.7rem', 
                            color: u.countColor, 
                            lineHeight: 1,
                            letterSpacing: '-0.5px' 
                          }}>
                            {u.count}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Arrow */}
                      <Box sx={{ 
                        width: 38, 
                        height: 38, 
                        borderRadius: '13px', 
                        background: hovCard === i ? u.color : u.arrowBg, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        transition: 'all 0.3s', 
                        boxShadow: hovCard === i ? `0 4px 12px ${u.color}40` : 'none',
                        flexShrink: 0
                      }}>
                        <ArrowForward sx={{ 
                          fontSize: 19, 
                          color: hovCard === i ? '#fff' : u.arrowColor, 
                          transition: 'color 0.3s' 
                        }} />
                      </Box>
                    </Box>

                    {/* Description */}
                    <Typography sx={{ 
                      fontSize: '0.78rem', 
                      color: '#64748B', 
                      lineHeight: 1.5, 
                      mb: 1.5,
                      minHeight: '34px'
                    }}>
                      {u.desc}
                    </Typography>

                    {/* Badges */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                      <Chip 
                        label={u.badge} 
                        size="small" 
                        sx={{ 
                          background: u.badgeBg, 
                          color: u.badgeColor, 
                          fontWeight: 700, 
                          fontSize: '0.78rem', 
                          border: 'none', 
                          height: 28,
                          px: 1.5,
                          borderRadius: '11px',
                          width: 'fit-content'
                        }} 
                      />
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: 0.7,
                        px: 0.5
                      }}>
                        <Box component="span" sx={{ fontSize: '0.9rem' }}>{u.statIcon}</Box>
                        <Typography sx={{ 
                          fontWeight: 600, 
                          fontSize: '0.78rem', 
                          color: '#64748B' 
                        }}>
                          {u.stat}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </FullPageDialog>
    </Box>
  );
};

export default DirecteurDashboard;