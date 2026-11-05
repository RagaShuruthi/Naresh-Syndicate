import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET /api/categories
router.get('/', (req, res) => {
  const categories = db.prepare('SELECT * FROM machine_categories ORDER BY display_order ASC').all();
  
  // Attach machine count for each category
  const categoriesWithCounts = categories.map(cat => {
    const row = db.prepare(`
      SELECT COUNT(*) as count 
      FROM machines 
      WHERE category_id = ? AND is_published = 1 AND is_archived = 0
    `).get(cat.id);
    return {
      ...cat,
      activeMachineCount: row ? row.count : 0
    };
  });

  res.json({
    success: true,
    categories: categoriesWithCounts
  });
});

export default router;
