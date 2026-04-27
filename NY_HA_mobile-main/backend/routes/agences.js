const express = require('express');
const router = express.Router();
const pool = require('../config/database');

router.get('/', async (req, res) => {
  try {      
    const query = `
      SELECT 
        i."CODEINTE" as id,
        i."RAISOCIN" as nom,
        i."ADREINTE" as adresse,
        i."TELEINTE" as telephone
      FROM "INTERMEDIAIRE" i
    `;
    
    const result = await pool.query(query);
       
    res.json({
      success: true,
      message: 'Agence récupéré avec succès',
      data: result.rows
    });
  } catch (error) {
    console.error('Erreur GET agences', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    });
  }
});

module.exports = router;