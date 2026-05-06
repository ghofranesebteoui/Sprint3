import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Card, CardContent, Typography, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tabs, Tab, Grid, keyframes,
} from '@mui/material';
import axios from 'axios';
import config from '../config';

const API_BASE_URL = config.apiUrl;

const C = {
  navy: '#0c1e3e', blue: '#1e6ef5', blueL: '#e8f0fe',
  green: '#10b981', greenL: '#d1fae5', red: '#ef4444', redL: '#fee2e2',
  amber: '#f59e0b', amberL: '#fef3c7', purple: '#7c3aed', purpleL: '#ede9fe',
  tealL: '#e0f2fe', bg: '#f4f6fb', border: '#e2e8f0',
  textDark: '#0f172a', textMid: '#475569', textSoft: '#94a3b8',
};

const fadeUp = keyframes`
  from { opacity:0; transform:translateY(10px); }
  to { opacity:1; transform:translateY(0); }
`;

const DetailDepartement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [departement, setDepartement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [niveaux, setNiveaux] = useState([]);
  const [specialites, setSpecialites] = useState([]);
  const [enseignants, setEnseignants] = useState([]);
  const [loadingTab, setLoadingTab] = useState(false);

  useEffect(() => {
    fetchDepartement();
  }, [id]);

  useEffect(() => {
    if (departement && id) {
      fetchTabData();
    }
  }, [activeTab, departement, id]);

  const fetchDepartement = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_BASE_URL}/directeur/departements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setDepartement(response.data.departement);
        setNiveaux(response.data.niveaux || []);
      }
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTabData = async () => {
    setLoadingTab(true);
    try {
      const token = localStorage.getItem('token');
      
      if (activeTab === 1) {
        // Fetch spécialités
        const response = await axios.get(`${API_BASE_URL}/directeur/departements/${id}/specialites`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setSpecialites(response.data.specialites);
        }
      } else if (activeTab === 2) {
        // Fetch enseignants
        const response = await axios.get(`${API_BASE_URL}/directeur/departements/${id}/enseignants`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setEnseignants(response.data.enseignants);
        }
      }
    } catch (error) {
      console.error('Erreur fetchTabData:', error);
    } finally {
      setLoadingTab(false);
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><Typography>Chargement...</Typography></Box>;
  if (!departement) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><Typography>Département non trouvé</Typography></Box>;

  return (
    <Box sx={{ animation: `${fadeUp} 0.35s ease both`, pb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, fontSize: '12.5px', color: C.textSoft }}>
            <Typography onClick={() => navigate('/dashboard/directeur/departements')} sx={{ color: C.blue, fontWeight: 600, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>
              Départements
            </Typography>
            <span>›</span>
            <span>{departement.code_departement}</span>
          </Box>
          <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: '22px', color: C.navy, mb: 1 }}>
            {departement.nom_departement}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: '13px', color: '#64748B' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <span>📚</span>
              <span style={{ fontWeight: 600 }}>{departement.nombre_niveaux || 0}</span>
              <span>Niveaux</span>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <span>🎯</span>
              <span style={{ fontWeight: 600 }}>{departement.nombre_specialites || 0}</span>
              <span>Spécialités</span>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <span>👨‍🏫</span>
              <span style={{ fontWeight: 600 }}>{departement.nombre_enseignants || 0}</span>
              <span>Enseignants</span>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            variant="outlined" 
            startIcon={<span style={{ fontSize: '16px' }}>📄</span>}
            sx={{ 
              borderColor: C.border, 
              color: C.textMid, 
              textTransform: 'none', 
              fontWeight: 600, 
              fontSize: '13px', 
              borderRadius: '11px', 
              '&:hover': { borderColor: '#cbd5e1' },
            }}
          >
            Exporter
          </Button>
        </Box>
      </Box>
      {/* Hero Card */}
      <Card sx={{
        borderRadius: '22px',
        border: '1.5px solid ' + C.border,
        boxShadow: '0 4px 16px rgba(15,23,42,0.08)',
        overflow: 'hidden',
        mb: 2.5,
      }}>
        {/* Cover */}
        <Box sx={{
          height: '110px',
          position: 'relative',
          background: 'radial-gradient(ellipse at 20% 60%, rgba(30,110,245,0.12) 0%, transparent 55%), radial-gradient(ellipse at 80% 30%, rgba(14,165,233,0.1) 0%, transparent 50%), linear-gradient(135deg, #eef4ff 0%, #e0f2fe 100%)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(90deg, #1e6ef5, #0ea5e9)',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, rgba(30,110,245,0.12) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          },
        }} />

        {/* Identity */}
        <Box sx={{ px: 3.5, pb: 2.5, display: 'flex', alignItems: 'flex-end', gap: 2.25, mt: '-42px', position: 'relative', zIndex: 2 }}>
          <Box sx={{
            width: 76,
            height: 76,
            borderRadius: '20px',
            border: '4px solid #fff',
            background: 'linear-gradient(135deg, #1e6ef5, #0ea5e9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '30px',
            boxShadow: '0 6px 20px rgba(30,110,245,0.28)',
            flexShrink: 0,
          }}>
            🏛️
          </Box>
          <Box sx={{ pb: 0.5, flex: 1 }}>
            <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: '20px', color: C.textDark, mb: 0.75 }}>
              {departement.nom_departement}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.875, flexWrap: 'wrap' }}>
              <Chip
                label={departement.code_departement}
                size="small"
                sx={{
                  background: C.blueL,
                  color: C.blue,
                  fontWeight: 700,
                  fontSize: '11px',
                  borderRadius: '20px',
                  height: '24px',
                }}
              />
              <Typography sx={{ fontSize: '12px', color: C.textSoft, fontWeight: 500 }}>
                {departement.nom_etablissement}
              </Typography>
            </Box>
          </Box>

          {/* Stats */}
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto', flexShrink: 0, alignSelf: 'flex-end', pb: 0.5 }}>
            {[
              { label: 'Étudiants', value: departement.nombre_etudiants || 0 },
              { label: 'Enseignants', value: departement.nombre_enseignants || 0, color: '#10B981' },
              { label: 'Spécialités', value: departement.nombre_specialites || 0, color: C.blue },
            ].map((stat, i) => (
              <Box key={i} sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                p: '10px 16px',
                borderRadius: '12px',
                background: '#f8faff',
                border: '1.5px solid #dce8fd',
                minWidth: '72px',
                transition: 'all 0.2s',
                cursor: 'default',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 5px 16px rgba(30,110,245,0.12)',
                  background: '#eef4ff',
                },
              }}>
                <Typography sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontWeight: 800,
                  fontSize: '17px',
                  color: stat.color || C.navy,
                  lineHeight: 1,
                }}>
                  {stat.value}
                </Typography>
                <Typography sx={{ fontSize: '10px', color: C.textSoft, mt: 0.375, fontWeight: 500 }}>
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Card>

      {/* Info Grid */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        {/* Informations générales */}
        <Grid item xs={12} md={6}>
          <Card sx={{
            borderRadius: '18px',
            border: '1.5px solid ' + C.border,
            boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
            height: '100%',
          }}>
            <Box sx={{ p: '16px 22px', borderBottom: '1px solid ' + C.border, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.125 }}>
                <Box sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '8px',
                  background: '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                }}>
                  📋
                </Box>
                <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '14px', color: C.textDark }}>
                  Informations générales
                </Typography>
              </Box>
            </Box>
            <CardContent sx={{ p: '20px 22px' }}>
              <Grid container>
                {[
                  { label: 'Code', value: departement.code_departement },
                  { label: 'Établissement', value: departement.nom_etablissement || '-' },
                  { label: 'Niveaux', value: departement.nombre_niveaux || 0 },
                  { label: 'Spécialités', value: departement.nombre_specialites || 0 },
                  { label: 'Description', value: departement.description || '-', fullWidth: true },
                  { label: 'Date de création', value: departement.date_creation ? new Date(departement.date_creation).toLocaleDateString('fr-FR') : '-', fullWidth: true },
                ].map((item, i) => (
                  <Grid item xs={item.fullWidth ? 12 : 6} key={i}>
                    <Box sx={{ py: 1.5, pr: !item.fullWidth && i % 2 === 0 ? 2.25 : 0, pl: !item.fullWidth && i % 2 === 1 ? 2.25 : 0, borderBottom: i < 5 ? '1px solid #f8fafc' : 'none' }}>
                      <Typography sx={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.9px', textTransform: 'uppercase', color: C.textSoft, mb: 0.375, fontFamily: "'Bricolage Grotesque', sans-serif" }}>
                        {item.label}
                      </Typography>
                      <Typography sx={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: C.textDark,
                        fontFamily: "'Bricolage Grotesque', sans-serif",
                      }}>
                        {item.value}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Statistiques */}
        <Grid item xs={12} md={6}>
          <Card sx={{
            borderRadius: '18px',
            border: '1.5px solid ' + C.border,
            boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
            height: '100%',
          }}>
            <Box sx={{ p: '16px 22px', borderBottom: '1px solid ' + C.border }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.125 }}>
                <Box sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '8px',
                  background: C.blueL,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                }}>
                  📊
                </Box>
                <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: '14px', color: C.textDark }}>
                  Statistiques
                </Typography>
              </Box>
            </Box>
            <CardContent sx={{ p: '20px 22px' }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  { 
                    label: 'Effectif total', 
                    value: departement.nombre_etudiants || 0,
                    icon: '👥',
                    color: '#3B82F6',
                    bgColor: '#EFF6FF'
                  },
                  { 
                    label: 'Enseignants', 
                    value: departement.nombre_enseignants || 0,
                    icon: '👨‍🏫',
                    color: '#10B981',
                    bgColor: '#ECFDF5'
                  },
                  { 
                    label: 'Niveaux', 
                    value: departement.nombre_niveaux || 0,
                    icon: '📚',
                    color: '#F59E0B',
                    bgColor: '#FEF3C7'
                  },
                  { 
                    label: 'Spécialités', 
                    value: departement.nombre_specialites || 0,
                    icon: '🎯',
                    color: '#7C3AED',
                    bgColor: '#EDE9FE'
                  },
                ].map((item, i) => (
                  <Box key={i} sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 1.5,
                    p: 1.5,
                    borderRadius: '12px',
                    background: '#FAFBFF',
                    border: '1px solid #F1F5F9',
                    transition: 'all 0.2s',
                    '&:hover': {
                      background: item.bgColor,
                      borderColor: item.color + '30',
                    }
                  }}>
                    <Box sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '10px',
                      background: item.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      flexShrink: 0,
                    }}>
                      {item.icon}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontSize: '11px', color: C.textSoft, fontWeight: 600, mb: 0.5 }}>
                        {item.label}
                      </Typography>
                      <Typography sx={{ fontSize: '14px', fontWeight: 700, color: C.textDark }}>
                        {item.value}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {/* Tabs Card */}
      <Card sx={{
        borderRadius: '18px',
        border: '1.5px solid ' + C.border,
        boxShadow: '0 1px 3px rgba(15,23,42,0.06)',
        overflow: 'hidden',
      }}>
        <Box sx={{ borderBottom: '1px solid ' + C.border, background: '#fafbff', px: 2.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Tabs
            value={activeTab}
            onChange={(e, v) => setActiveTab(v)}
            sx={{
              minHeight: '48px',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontSize: '13px',
                fontWeight: 500,
                color: C.textSoft,
                minHeight: '48px',
                px: 2,
                gap: 0.5,
                '&.Mui-selected': {
                  color: C.blue,
                  fontWeight: 700,
                },
              },
              '& .MuiTabs-indicator': {
                height: '2.5px',
                backgroundColor: C.blue,
              },
            }}
          >
            <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><span>📚</span><span>Niveaux</span><Chip label={departement.nombre_niveaux || 0} size="small" sx={{ height: '18px', fontSize: '10px', fontWeight: 700, background: activeTab === 0 ? C.blue : C.blueL, color: activeTab === 0 ? '#fff' : C.blue, '& .MuiChip-label': { px: 0.875 } }} /></Box>} />
            <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><span>🎯</span><span>Spécialités</span><Chip label={departement.nombre_specialites || 0} size="small" sx={{ height: '18px', fontSize: '10px', fontWeight: 700, background: activeTab === 1 ? C.blue : C.blueL, color: activeTab === 1 ? '#fff' : C.blue, '& .MuiChip-label': { px: 0.875 } }} /></Box>} />
            <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><span>👨‍🏫</span><span>Enseignants</span><Chip label={departement.nombre_enseignants || 0} size="small" sx={{ height: '18px', fontSize: '10px', fontWeight: 700, background: activeTab === 2 ? C.blue : C.blueL, color: activeTab === 2 ? '#fff' : C.blue, '& .MuiChip-label': { px: 0.875 } }} /></Box>} />
          </Tabs>
        </Box>

        {/* Tab Content */}
        <Box>
          {/* Niveaux Tab */}
          {activeTab === 0 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: 'transparent' }}>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      CODE
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      NIVEAU
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      SPÉCIALITÉS
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      ÉTUDIANTS
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {niveaux.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography color="textSecondary">Aucun niveau trouvé</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    niveaux.map((niveau, index) => (
                      <TableRow key={index} sx={{ '&:hover': { background: '#fafbff' } }}>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Chip label={niveau.code_niveau} size="small" sx={{ background: C.blueL, color: C.blue, fontWeight: 700, fontSize: '11px' }} />
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontWeight: 600, fontSize: '13px', color: C.textDark }}>{niveau.nom_niveau}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.textMid }}>{niveau.nombre_specialites || 0}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.textMid }}>{niveau.nombre_etudiants || 0}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Spécialités Tab */}
          {activeTab === 1 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: 'transparent' }}>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      CODE
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      SPÉCIALITÉ
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      NIVEAU
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      ÉTUDIANTS
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingTab ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography>Chargement...</Typography>
                      </TableCell>
                    </TableRow>
                  ) : specialites.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography color="textSecondary">Aucune spécialité trouvée</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    specialites.map((spec, index) => (
                      <TableRow key={index} sx={{ '&:hover': { background: '#fafbff' } }}>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Chip label={spec.code_specialite} size="small" sx={{ background: C.purpleL, color: C.purple, fontWeight: 700, fontSize: '11px' }} />
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontWeight: 600, fontSize: '13px', color: C.textDark }}>{spec.nom_specialite}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.textMid }}>{spec.nom_niveau}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.textMid }}>{spec.nombre_etudiants || 0}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Enseignants Tab */}
          {activeTab === 2 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ background: 'transparent' }}>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      NOM
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      EMAIL
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      GRADE
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', py: 2 }}>
                      SPÉCIALITÉ
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingTab ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography>Chargement...</Typography>
                      </TableCell>
                    </TableRow>
                  ) : enseignants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                        <Typography color="textSecondary">Aucun enseignant trouvé</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    enseignants.map((ens, index) => (
                      <TableRow key={index} sx={{ '&:hover': { background: '#fafbff' } }}>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontWeight: 600, fontSize: '13px', color: C.textDark }}>{ens.nom} {ens.prenom}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.blue }}>{ens.email}</Typography>
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Chip label={ens.grade} size="small" sx={{ background: C.greenL, color: C.green, fontWeight: 700, fontSize: '11px' }} />
                        </TableCell>
                        <TableCell sx={{ borderBottom: '1px solid #F3F4F6', py: 2 }}>
                          <Typography sx={{ fontSize: '13px', color: C.textMid }}>{ens.specialite || '-'}</Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Card>
    </Box>
  );
};

export default DetailDepartement;
