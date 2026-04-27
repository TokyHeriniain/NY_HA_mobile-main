const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const verifyToken = require('../verifyToken');

router.get('/client/:codeAssu',verifyToken, async (req, res) => {
  try {
    const { codeAssu } = req.params;
    
    const query = `
      SELECT 
        v.numero_police,
        v.code_assure,
        v.categorie_nom,
        V.inter_nom,
        v.duree,
        v.code_categorie,
        v.date_effet,
        v.date_echeance
      FROM "V_POLICE_ASSURE" v
          WHERE v.code_assure = $1
          AND v."numero_police" >= 0
          AND v.date_echeance >= CURRENT_DATE - INTERVAL '1 year'  
      ORDER BY v.code_categorie ASC;
    `;
    

    const result = await pool.query(query, [codeAssu]);
    
    res.json({
      success: true,
      message: 'Assurances du client récupérées',
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Erreur GET assurances by client:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

router.get('/:numeroPolice', verifyToken, async (req, res) => {
  try {
    const { numeroPolice } = req.params;
    
    const query = `
      SELECT 
        p."NUMEPOLI" as id,
        p."CODEINTE" as code_police,
        a."RAISSOCI" as nom_client,
        a."CODEASSU" as code_assure,
        p."DATEEFFE" as date_effet,
        p."DATEECHE" as date_echeance,
        p."MONTANT" as montant,
        p."STATUT" as statut
      FROM "POLICE" p
      JOIN "ASSURE" a ON a."CODEASSU" = p."CODEASSU"
      WHERE p."NUMEPOLI" = $1;
    `;
    
    const result = await pool.query(query, [numeroPolice]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assurance non trouvée',
        data: null
      });
    }
    
    res.json({
      success: true,
      message: 'Assurance récupérée',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur GET assurance by ID:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

router.get('/',verifyToken, async (req, res) => {
  try {
    const query = `
       SELECT 
        p."CODEINTE",
        p."NUMEPOLI", 
        p."DATEEFFE" as date_effet,
        p."DATEECHE" as date_echeance
      FROM "POLICE" p
      WHERE p."CODEINTE" IN (200, 299)
      AND p."NUMEPOLI" >= 0
      ORDER BY p."NUMEPOLI" ASC;
    `;
    
    const result = await pool.query(query);
    
    res.json({
      success: true,
      message: 'Assurances récupérées',
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Erreur GET all assurances:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

module.exports = router;

