const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const verifyToken = require('../verifyToken');

router.get('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        a."CODEASSU" as id,
        a."RAISSOCI" as nom,
        a."ADREASSU" as adresse,
        a."TELEASSU" as telephone,
        a."SEXEASSU" as sexe,
        a."MAILASSU" as email,
        a."NUME_CIN" as num_cin,
        a."DATECREA" as date_naissance
      FROM "ASSURE" a
      WHERE a."CODEASSU" = $1
    `;
    
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Assuré non trouvé',
        data: null
      });
    }
    
    res.json({
      success: true,
      message: 'Assuré récupéré avec succès',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Erreur GET /api/assure/:id:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

module.exports = router;
