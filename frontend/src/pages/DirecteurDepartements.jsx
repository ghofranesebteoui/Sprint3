import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, TablePagination,
  TextField, Grid, Chip, IconButton, InputAdornment,
  CircularProgress, Tooltip, Alert, Snackbar, keyframes,
} from '@mui/material';
import {
  Search, Refresh, ArrowBack, Visibility, School,
  People, MenuBook, Groups,
} from '@mui/icons-material';
import api from '../services/api';

// Palette de couleurs
const C = {
  navy: '#1A3A6B',
  blue: '#4D9FFF',
  blueL: '#EAF4FF',
  blueD: '#1A6FD4',
  green: '#06D6A0',
  slate: '#64748B',
};

// Animations
const fadeUp = keyframes`
  from { opacity:0; transform:translateY(24px); }
  to   { opacity:1; transform:translateY(0); }
`;

const DirecteurDepartements = () => {
  const navigate = useNavigate();
  const [departements, setDepartements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({
    total_departements: 0,
    total_niveaux: 0,
    total_specialites: 0,
    total_etudiants: 0,
    total_enseignants: 0,
  });
  const [hovCard, setHovCard] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchDepartements();
  }, [page, rowsPerPage, search]);

  const fetchStats = async () => {
    try {
      const res = await api.get('/directeur/departements/stats');
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (error) {
      console.error('Erreur stats:', error);
    }
  };

  const fetchDepartements = async () => {
    setLoading(true);
    try {
      const res = await api.get('/directeur/departements', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: search.trim(),
        },
      });
      if (res.data.success) {
        setDepartements(res.data.departements || []);
        setTotal(res.data.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Erreur:', error);
      setSnackbar({
        open: true,
        message: 'Erreur lors du chargement des départements',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (dept) => {
    navigate(`/dashboard/directeur/departements/${dept.id_departement}`);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <Box sx={{
              width: 44, height: 44, borderRadius: '14px',
              background: '#E8F5E9',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.4rem', boxShadow: `0 6px 18px ${C.green}35`,
            }}>
              🏛️
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 900, color: C.navy, fontSize: '1.65rem', letterSpacing: '-1px', lineHeight: 1.1 }}>
                Gestion des Départements
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                <Typography sx={{ color: '#A0AEC0', fontSize: '0.95rem', fontWeight: 500 }}>
                  Gérez les départements de votre établissement
                </Typography>
                <Box sx={{
                  background: '#D1FAE5',
                  borderRadius: '20px',
                  px: 2,
                  py: 0.5,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}>
                  <Typography sx={{ color: '#059669', fontSize: '0.9rem', fontWeight: 700 }}>
                    {total} département{total > 1 ? 's' : ''}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.2 }}>
          <Tooltip title="Actualiser">
            <IconButton onClick={fetchDepartements} sx={{
              width: 40, height: 40, borderRadius: '12px',
              background: C.blueL, border: `1.5px solid ${C.blue}25`,
              transition: 'all 0.22s',
              '&:hover': { background: `${C.blue}18`, border: `1.5px solid ${C.blue}50` },
            }}>
              <Refresh sx={{ color: C.blueD, fontSize: 18 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Retour au dashboard">
            <IconButton onClick={() => navigate('/dashboard/directeur')} sx={{
              width: 40, height: 40, borderRadius: '12px',
              background: C.blueL, border: `1.5px solid ${C.blue}25`,
              transition: 'all 0.22s',
              '&:hover': { background: `${C.blue}18`, border: `1.5px solid ${C.blue}50` },
            }}>
              <ArrowBack sx={{ color: C.blueD, fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: '16px', border: '1.5px solid #E5E7EB' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 40, height: 40, borderRadius: '10px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.2rem',
                }}>
                  🏛️
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.75rem', color: C.slate, fontWeight: 600 }}>
                    Départements
                  </Typography>
                  <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: C.navy }}>
                    {stats.total_departements}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: '16px', border: '1.5px solid #E5E7EB' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 40, height: 40, borderRadius: '10px',
                  background: 'linear-gradient(135deg, #4D9FFF 0%, #357ABD 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.2rem',
                }}>
                  📚
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.75rem', color: C.slate, fontWeight: 600 }}>
                    Niveaux
                  </Typography>
                  <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: C.navy }}>
                    {stats.total_niveaux}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ borderRadius: '16px', border: '1.5px solid #E5E7EB' }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 40, height: 40, borderRadius: '10px',
                  background: 'linear-gradient(135deg, #06D6A0 0%, #04B884 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.2rem',
                }}>
                  🎓
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.75rem', color: C.slate, fontWeight: 600 }}>
                    Spécialités
                  </Typography>
                  <Typography sx={{ fontSize: '1.5rem', fontWeight: 800, color: C.navy }}>
                    {stats.total_specialites}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filtres */}
      <Card sx={{
        borderRadius: '22px', mb: 3, overflow: 'hidden',
        border: `1.5px solid ${C.blueL}`,
        boxShadow: `0 4px 24px rgba(26,58,107,0.07)`,
      }}>
        <Box sx={{
          height: 3,
          background: `linear-gradient(90deg, ${C.green}, #05C78D, ${C.green})`,
        }} />
        <CardContent sx={{ p: 3 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Rechercher par nom ou code de département..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ fontSize: 17, color: '#B8C8D8' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                background: '#FAFCFF',
                '& fieldset': { borderColor: C.blueL, borderWidth: '1.5px' },
                '&:hover fieldset': { borderColor: `${C.green}60` },
                '&.Mui-focused fieldset': {
                  borderColor: C.green,
                  boxShadow: `0 0 0 3px ${C.green}12`,
                },
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Liste des départements */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <Typography sx={{ fontWeight: 900, color: C.navy, fontSize: '1.5rem', letterSpacing: '-0.5px' }}>
            Liste des départements
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
            <CircularProgress size={52} thickness={3} sx={{ color: C.green }} />
            <Typography sx={{ color: C.slate, fontSize: '0.88rem' }}>Chargement...</Typography>
          </Box>
        ) : departements.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Box sx={{
              width: 88, height: 88, borderRadius: '50%',
              background: C.blueL, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', mx: 'auto', mb: 2,
            }}>
              🔍
            </Box>
            <Typography sx={{ fontWeight: 800, color: C.navy, fontSize: '1.1rem', mb: 0.5 }}>
              Aucun département trouvé
            </Typography>
            <Typography sx={{ color: C.slate, fontSize: '0.85rem' }}>
              Essayez de modifier vos critères de recherche
            </Typography>
          </Box>
        ) : (
          <>
            <Grid container spacing={2.5}>
              {departements.map((dept, idx) => {
                const isHov = hovCard === idx;
                return (
                  <Grid item xs={12} sm={6} md={4} key={dept.id_departement}>
                    <Card
                      onMouseEnter={() => setHovCard(idx)}
                      onMouseLeave={() => setHovCard(null)}
                      elevation={0}
                      sx={{
                        borderRadius: '18px',
                        overflow: 'hidden',
                        border: `1.5px solid ${isHov ? C.green + '50' : C.blueL}`,
                        boxShadow: isHov ? `0 16px 48px ${C.green}18` : `0 2px 12px rgba(0,0,0,0.04)`,
                        transform: isHov ? 'translateY(-6px)' : 'none',
                        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                        position: 'relative',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          background: `linear-gradient(90deg, ${C.green}, #05C78D)`,
                        },
                      }}
                    >
                      <CardContent sx={{ p: 2.5 }}>
                        {/* Header */}
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
                          <Box sx={{
                            width: 52,
                            height: 52,
                            fontSize: '1.4rem',
                            borderRadius: '12px',
                            background: '#E8F5E9',
                            boxShadow: `0 4px 14px ${C.green}30`,
                            transition: 'transform 0.3s ease',
                            transform: isHov ? 'scale(1.08) rotate(5deg)' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}>
                            🏛️
                          </Box>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography sx={{
                              fontWeight: 800,
                              color: C.navy,
                              fontSize: '0.95rem',
                              mb: 0.4,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}>
                              {dept.nom_departement}
                            </Typography>
                            <Chip
                              label={dept.code_departement}
                              size="small"
                              sx={{
                                background: `${C.green}12`,
                                color: C.green,
                                fontWeight: 700,
                                fontSize: '0.68rem',
                                border: `1px solid ${C.green}28`,
                                borderRadius: '7px',
                                height: 20,
                              }}
                            />
                          </Box>
                        </Box>

                        {/* Stats */}
                        <Grid container spacing={1} sx={{ mb: 2 }}>
                          <Grid item xs={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <School sx={{ fontSize: 14, color: C.slate }} />
                              <Typography sx={{ fontSize: '0.75rem', color: C.slate }}>
                                {dept.nombre_niveaux} niveaux
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <MenuBook sx={{ fontSize: 14, color: C.slate }} />
                              <Typography sx={{ fontSize: '0.75rem', color: C.slate }}>
                                {dept.nombre_specialites} spécialités
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <People sx={{ fontSize: 14, color: C.slate }} />
                              <Typography sx={{ fontSize: '0.75rem', color: C.slate }}>
                                {dept.nombre_etudiants} étudiants
                              </Typography>
                            </Box>
                          </Grid>
                          <Grid item xs={6}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Groups sx={{ fontSize: 14, color: C.slate }} />
                              <Typography sx={{ fontSize: '0.75rem', color: C.slate }}>
                                {dept.nombre_enseignants} enseignants
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                        {/* Footer */}
                        <Box sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          pt: 1.5,
                          borderTop: `1px solid ${C.blueL}`,
                        }}>
                          <Tooltip title="Voir détails">
                            <IconButton
                              size="small"
                              onClick={() => handleViewDetails(dept)}
                              sx={{
                                width: 30,
                                height: 30,
                                borderRadius: '8px',
                                background: C.blueL,
                                color: C.blueD,
                                transition: 'all 0.2s',
                                '&:hover': {
                                  background: `${C.green}22`,
                                  transform: 'scale(1.12)',
                                },
                              }}
                            >
                              <Visibility sx={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* Pagination */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <TablePagination
                component="div"
                count={total}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="Par page:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
              />
            </Box>
          </>
        )}
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default DirecteurDepartements;
