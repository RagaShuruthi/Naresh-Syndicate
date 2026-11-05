import express from 'express';
import db from '../db/database.js';

const router = express.Router();

// GET /api/machines - Public catalogue listing
router.get('/', (req, res) => {
  const {
    search = '',
    category = 'all',
    availability = 'all',
    sort = 'newest',
    page = 1,
    limit = 12
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const offset = (pageNum - 1) * limitNum;

  const conditions = ['is_published = 1', 'is_archived = 0'];
  const params = [];

  if (search.trim()) {
    conditions.push('(name LIKE ? OR model_no LIKE ? OR description LIKE ? OR detailed_description LIKE ?)');
    const term = `%${search.trim()}%`;
    params.push(term, term, term, term);
  }

  if (category && category !== 'all') {
    conditions.push('category_id = ?');
    params.push(category);
  }

  if (availability && availability !== 'all') {
    conditions.push('availability = ?');
    params.push(availability);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Sort order
  let orderBy = 'ORDER BY is_featured DESC, created_at DESC';
  if (sort === 'price_asc') orderBy = 'ORDER BY price ASC NULLS LAST, created_at DESC';
  if (sort === 'price_desc') orderBy = 'ORDER BY price DESC NULLS LAST, created_at DESC';
  if (sort === 'name_asc') orderBy = 'ORDER BY name ASC';
  if (sort === 'name_desc') orderBy = 'ORDER BY name DESC';
  if (sort === 'oldest') orderBy = 'ORDER BY created_at ASC';

  // Count total matching
  const countSql = `SELECT COUNT(*) as total FROM machines ${whereClause}`;
  const totalCount = db.prepare(countSql).get(...params).total;

  // Retrieve machines
  const listSql = `
    SELECT id, slug, name, model_no, category_id, category_name, description, 
           manufacturer, price, price_display, availability, inventory_count, 
           is_featured, created_at
    FROM machines
    ${whereClause}
    ${orderBy}
    LIMIT ? OFFSET ?
  `;
  const machines = db.prepare(listSql).all(...params, limitNum, offset);

  // Attach primary image and top specs for each machine
  const machinesWithDetails = machines.map(m => {
    const primaryImg = db.prepare(`
      SELECT image_url FROM machine_images 
      WHERE machine_id = ? 
      ORDER BY is_primary DESC, display_order ASC 
      LIMIT 1
    `).get(m.id);

    const specs = db.prepare(`
      SELECT spec_title, spec_value FROM machine_specs 
      WHERE machine_id = ? 
      ORDER BY display_order ASC 
      LIMIT 4
    `).all(m.id);

    return {
      ...m,
      image: primaryImg ? primaryImg.image_url : '/assets/products/singer-machine.jpg',
      specs: specs.map(s => s.spec_value)
    };
  });

  res.json({
    success: true,
    data: machinesWithDetails,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNum)
    }
  });
});

// GET /api/machines/:slugOrId - Public single machine detail
router.get('/:slugOrId', (req, res) => {
  const { slugOrId } = req.params;

  const machine = db.prepare(`
    SELECT * FROM machines 
    WHERE (slug = ? OR id = ?) AND is_archived = 0
  `).get(slugOrId, slugOrId);

  if (!machine) {
    return res.status(404).json({ success: false, message: 'Garment machine not found or listing has been retired.' });
  }

  // Retrieve all images
  const images = db.prepare(`
    SELECT id, image_url, is_primary, display_order 
    FROM machine_images 
    WHERE machine_id = ? 
    ORDER BY is_primary DESC, display_order ASC
  `).all(machine.id);

  // Retrieve all specs
  const specs = db.prepare(`
    SELECT id, spec_title, spec_value, display_order 
    FROM machine_specs 
    WHERE machine_id = ? 
    ORDER BY display_order ASC
  `).all(machine.id);

  // Retrieve related machines from same category
  const related = db.prepare(`
    SELECT id, slug, name, category_name, description, price_display, availability
    FROM machines 
    WHERE category_id = ? AND id != ? AND is_published = 1 AND is_archived = 0
    LIMIT 3
  `).all(machine.category_id, machine.id);

  const relatedWithImages = related.map(rel => {
    const img = db.prepare(`
      SELECT image_url FROM machine_images 
      WHERE machine_id = ? 
      ORDER BY is_primary DESC, display_order ASC 
      LIMIT 1
    `).get(rel.id);
    return {
      ...rel,
      image: img ? img.image_url : '/assets/products/singer-machine.jpg'
    };
  });

  res.json({
    success: true,
    machine: {
      ...machine,
      images: images.length > 0 ? images : [{ id: 0, image_url: '/assets/products/singer-machine.jpg', is_primary: 1 }],
      specs,
      related: relatedWithImages
    }
  });
});

export default router;
