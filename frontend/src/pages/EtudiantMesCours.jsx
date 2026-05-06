import React, { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Chip,
  CircularProgress, Tabs, Tab, Avatar,
} from '@mui/material';
import { School, MenuBook, Person } from '@mui/icons-material';
import api from '../services/api';

const C = {
  primary: '#1A3A6B',
  blue: '#4D9FFF',
  blueL: '#EAF4FF',
  green: '#06D6A0',
  orange: '#FF6B35',
  yellow: '#FFD60A',
  purple: '#8B5CF6',
};

const SEMESTER_COLORS = ['#4D9FFF', '#06D6A0', '#FF6B35', '#FFD60A', '#8B5CF6', '#EC4899'];

const StatCard = ({ icon, label, value, color }) => (
  <Card sx={{
    borderRadius: 3,
    border: `1.5px solid ${color}30`,
    background: `linear-gradient(135deg, ${color}08, ${color}18)`,
    transition: 'all 0.3s',
    '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}20` },
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 48, height: 48, borderRadius: 2,
          background: color, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0,
        }}>
          {icon}
        </Box>
        <Box>
          <Typography sx={{ color: 'text.secondary', fontSize: '0.78rem', fontWeight: 600 }}>{label}</Typography>
          <Typography sx={{ fontWeight: 800, fontSize: '1.6rem', color: C.primary, lineHeight: 1.1 }}>
            {value}
          </Typography>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const CourseCard = ({ cours, color }) => (
  <Card sx={{
    borderRadius: 3,
    border: `1.5px solid ${color}25`,
    background: '#fff',
    transition: 'all 0.25s',
    '&:hover': { transform: 'translateY(-3px)', boxShadow: `0 8px 28px ${color}20`, borderColor: `${color}50` },
  }}>
    <CardContent sx={{ p: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
        <Box sx={{ flex: 1 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: C.primary, mb: 0.4 }}>
            {cours.nom_matiere}
          </Typography>
          <Chip
            label={cours.code_matiere || 'N/A'}
            size="small"
            sx={{ background: `${color}15`, color, fontWeight: 700, fontSize: '0.72rem', height: 22, fontFamily: 'monospace' }}
          />
        </Box>
        <Box sx={{
          width: 48, height: 48, borderRadius: 2,
          background: `linear-gradient(135deg, ${color}20, ${color}35)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.4rem', flexShrink: 0, ml: 1,
        }}>
          📚
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1.5 }}>
        <Chip
          label={`Coef. ${cours.coefficient ?? 1}`}
          size="small"
          sx={{ background: '#F0F4FF', color: C.primary, fontWeight: 700, fontSize: '0.72rem' }}
        />
        <Chip
          label={`S${cours.semestre}`}
          size="small"
          sx={{ background: `${color}18`, color, fontWeight: 700, fontSize: '0.72rem' }}
        />
      </Box>

      {cours.enseignant && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 1.5 }}>
          <Avatar sx={{ width: 22, height: 22, background: `${color}20`, color, fontSize: '0.6rem' }}>
            <Person sx={{ fontSize: 14 }} />
          </Avatar>
          <Typography sx={{ fontSize: '0.78rem', color: 'text.secondary', fontWeight: 600 }}>
            {cours.enseignant}
          </Typography>
        </Box>
      )}
    </CardContent>
  </Card>
);

export default function EtudiantMesCours() {
  const [cours, setCours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semestre, setSemestre] = useState(0);

  useEffect(() => {
    api.get('/etudiant/cours')
      .then(r => setCours(r.data.data || []))
      .catch(err => console.error('Erreur chargement cours:', err))
      .finally(() => setLoading(false));
  }, []);

  const semestres = [...new Set(cours.map(c => c.semestre).filter(Boolean))].sort((a, b) => a - b);
  const semestresDisplay = [null, ...semestres];

  const filtered = semestre === 0
    ? cours
    : cours.filter(c => c.semestre === semestres[semestre - 1]);

  const totalCoefs = cours.reduce((s, c) => s + (parseFloat(c.coefficient) || 1), 0);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ pb: 4 }}>
      {/* Header */}
      <Box sx={{
        mb: 4, p: 3, borderRadius: 3, background: '#fff',
        border: '1px solid #E5E7EB',
        display: 'flex', alignItems: 'center', gap: 2,
      }}>
        <Box sx={{
          width: 56, height: 56, borderRadius: 2,
          background: `${C.blue}15`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem',
        }}>
          📚
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: C.primary, mb: 0.4 }}>
            Mes Cours
          </Typography>
          <Typography variant="body2" sx={{ color: '#6B7280' }}>
            Toutes les matières de votre formation
          </Typography>
        </Box>
      </Box>

      {/* Stats */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <StatCard icon="📚" label="Total des matières" value={cours.length} color={C.blue} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon="📅" label="Semestres" value={semestres.length} color={C.green} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard icon="⭐" label="Total coefficients" value={totalCoefs} color={C.orange} />
        </Grid>
      </Grid>

      {/* Semester tabs */}
      {semestres.length > 0 && (
        <Card sx={{ borderRadius: 3, border: '1.5px solid #EAF4FF', mb: 3 }}>
          <Tabs
            value={semestre}
            onChange={(_, v) => setSemestre(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              px: 1,
              '& .MuiTab-root': { textTransform: 'none', fontWeight: 700, fontSize: '0.88rem', minHeight: 48 },
              '& .Mui-selected': { color: C.blue },
              '& .MuiTabs-indicator': { background: C.blue, height: 3, borderRadius: 2 },
            }}
          >
            <Tab label={`Tous (${cours.length})`} />
            {semestres.map((s, i) => (
              <Tab
                key={s}
                label={`Semestre ${s} (${cours.filter(c => c.semestre === s).length})`}
              />
            ))}
          </Tabs>
        </Card>
      )}

      {/* Course grid */}
      {filtered.length === 0 ? (
        <Box sx={{ py: 10, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '3rem', mb: 2 }}>📭</Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, color: C.primary, mb: 1 }}>
            Aucun cours trouvé
          </Typography>
          <Typography color="text.secondary">
            Aucune matière n'est associée à votre spécialité pour le moment.
          </Typography>
        </Box>
      ) : (
        <>
          {semestre === 0 ? (
            semestres.map((s, si) => {
              const semCours = filtered.filter(c => c.semestre === s);
              const color = SEMESTER_COLORS[si % SEMESTER_COLORS.length];
              return (
                <Box key={s} sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Box sx={{
                      width: 36, height: 36, borderRadius: '10px',
                      background: `${color}20`, display: 'flex', alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <MenuBook sx={{ color, fontSize: 20 }} />
                    </Box>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: C.primary }}>
                      Semestre {s}
                    </Typography>
                    <Chip
                      label={`${semCours.length} matière${semCours.length > 1 ? 's' : ''}`}
                      size="small"
                      sx={{ background: `${color}15`, color, fontWeight: 700 }}
                    />
                  </Box>
                  <Grid container spacing={2.5}>
                    {semCours.map(c => (
                      <Grid item xs={12} sm={6} md={4} key={c.id_matiere}>
                        <CourseCard cours={c} color={color} />
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              );
            })
          ) : (
            <Grid container spacing={2.5}>
              {filtered.map((c, i) => (
                <Grid item xs={12} sm={6} md={4} key={c.id_matiere}>
                  <CourseCard cours={c} color={SEMESTER_COLORS[(semestre - 1) % SEMESTER_COLORS.length]} />
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </Box>
  );
}
