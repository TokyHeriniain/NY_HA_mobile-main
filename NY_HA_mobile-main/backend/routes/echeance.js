const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const verifyToken = require('../verifyToken');

router.get('/client/:codeAssu', verifyToken, async (req, res) => {
  try {
    const { codeAssu } = req.params;
    
    const query = `
      SELECT 
        v.numero_police as id,
        v.code_inter,
        v.code_categorie,
        v.nom_client,
        v.categorie_nom as nom,
        v.inter_nom as sousTitre,
        v.duree,
        v.date_effet,
        v.date_echeance,
        CASE 
          WHEN v.date_echeance < CURRENT_DATE THEN 'echue'
          WHEN v.date_echeance <= CURRENT_DATE + INTERVAL '30 days' THEN 'a_echoir'
          ELSE 'active'
        END as statut_echeance,
        CASE 
          WHEN v.date_echeance::DATE >= CURRENT_DATE 
          THEN (v.date_echeance::DATE - CURRENT_DATE)::INTEGER
          ELSE 0 
        END as jours_restants
      FROM "V_POLICE_ASSURE" v
      WHERE v.code_assure = $1
        AND v.numero_police >= 0
        AND v.date_echeance >= CURRENT_DATE - INTERVAL '1 year'
      ORDER BY v.date_echeance ASC;
    `;
    
    const result = await pool.query(query, [codeAssu]);
    
    const toutes = result.rows;
    const echues = result.rows.filter(r => r.statut_echeance === 'echue');
    const aEchoir = result.rows.filter(r => r.statut_echeance === 'a_echoir');
    const actives = result.rows.filter(r => r.statut_echeance === 'active');
    
    res.json({
      success: true,
      message: 'Échéances récupérées',
      summary: {
        total: toutes.length,
        echues: echues.length,
        a_echoir: aEchoir.length,
        actives: actives.length
      },
      data: {
        toutes,
        echues,
        a_echoir: aEchoir,
        actives
      },
    });
  } catch (error) {
    console.error('Erreur GET échéances:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }       
});

router.get('/resume/:codeAssu', verifyToken, async (req, res) => {
  try {
    const { codeAssu } = req.params;

    const query = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN date_echeance < CURRENT_DATE THEN 1 END) as echues,
        COUNT(CASE WHEN date_echeance >= CURRENT_DATE AND date_echeance <= CURRENT_DATE + INTERVAL '30 days' THEN 1 END) as bientot,
        COUNT(CASE WHEN date_echeance > CURRENT_DATE + INTERVAL '30 days' THEN 1 END) as actives
      FROM "V_POLICE_ASSURE"
      WHERE code_assure = $1 AND numero_police >= 0;
    `;
    
    const result = await pool.query(query, [codeAssu]);
    
    res.json({
      success: true,
      message: 'Résumé des échéances',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur GET résumé:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

module.exports = router;
