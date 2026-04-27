const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

router.post('/login', async (req, res) => {
  try {
    const { telephone, nom } = req.body;
    
    if (!telephone || !nom) {
      return res.status(400).json({
        success: false,
        error: 'Champs requis manquants',
        message: 'Veuillez fournir le numéro de téléphone et le nom'
      });
    }
  
    const telNormalized = telephone.replace(/\D/g, ''); 
    const clientNom = nom.trim().toUpperCase();
    
    const query = `
      SELECT 
        c."CODEASSU" as id,
        c."RAISSOCI" as nom,
        c."ADREASSU" as adresse,
        c."TELEASSU" as telephone,
        c."SEXEASSU" as sexe,
        c."MAILASSU" as email
      FROM "ASSURE" c
      WHERE REGEXP_REPLACE(c."TELEASSU", '\\D', '', 'g') = $1 
        AND TRIM(UPPER(c."RAISSOCI")) = $2;
    `;
    
    const result = await pool.query(query, [telNormalized, clientNom]);

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        error: 'Échec de connexion',
        message: 'Numéro de téléphone ou nom incorrect'
      });
    }
    
    const client = result.rows[0];
    
    const token = jwt.sign(
      { 
        id: client.id, 
        email: client.email,
        nom: client.nom,
        telephone: client.telephone
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        token,
        client: {
          id: client.id,
          nom: client.nom,
          adresse: client.adresse,
          telephone: client.telephone,
          sexe: client.sexe,
          email: client.email
        }
      }
    });
  } catch (error) {
    console.error('Erreur login:', error);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Token requis',
        message: 'Veuillez fournir un token d\'authentification'
      });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const query = `
      SELECT 
        c."CODEASSU" as id,
        c."RAISSOCI" as nom,
        c."ADREASSU" as adresse,
        c."TELEASSU" as telephone,
        c."SEXEASSU" as sexe,
        c."MAILASSU" as email
      FROM "ASSURE" c
      WHERE c."CODEASSU" = $1
    `;
    
    const result = await pool.query(query, [decoded.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Client non trouvé',
        message: 'Le client associé à ce token n\'existe plus'
      });
    }
    
    res.json({
      success: true,
      message: 'Token valide',
      data: {
        client: result.rows[0]
      }
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expiré',
        message: 'Veuillez vous reconnecter'
      });
    }
    
    res.status(401).json({
      success: false,
      error: 'Token invalide',
      message: 'Le token fourni est invalide ou expiré'
    });
  }
});

module.exports = router;
