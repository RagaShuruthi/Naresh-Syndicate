import bcrypt from 'bcryptjs';
import db, { initDatabase } from './database.js';
import { PRODUCT_CATEGORIES, PRODUCTS } from '../../src/data/products.js';

export function seedDatabase() {
  initDatabase();

  const now = new Date().toISOString();

  // 1. Seed Admin User
  const existingAdmin = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');
  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('Admin@Naresh2026!', salt);
    db.prepare(`
      INSERT INTO admin_users (username, email, password_hash, name, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run('admin', 'admin@nareshsyndicate.com', passwordHash, 'Naresh Syndicate Administrator', 'superadmin', now, now);
    console.log('Admin user created: admin / Admin@Naresh2026!');
  }

  // 2. Seed Categories
  const catCount = db.prepare('SELECT COUNT(*) as count FROM machine_categories').get().count;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO machine_categories (id, name, description, image, item_count, display_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    PRODUCT_CATEGORIES.forEach((cat, index) => {
      insertCat.run(cat.id, cat.name, cat.description, cat.image, cat.itemCount, index + 1);
    });
    console.log(`Seeded ${PRODUCT_CATEGORIES.length} machine categories`);
  }

  // 3. Seed Machines
  const machineCount = db.prepare('SELECT COUNT(*) as count FROM machines').get().count;
  if (machineCount === 0) {
    const insertMachine = db.prepare(`
      INSERT INTO machines (
        id, slug, name, model_no, category_id, category_name, description, 
        detailed_description, manufacturer, price, price_display, availability,
        inventory_count, is_featured, is_published, is_archived, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertImage = db.prepare(`
      INSERT INTO machine_images (machine_id, image_url, is_primary, display_order, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertSpec = db.prepare(`
      INSERT INTO machine_specs (machine_id, spec_title, spec_value, display_order)
      VALUES (?, ?, ?, ?)
    `);

    PRODUCTS.forEach((prod) => {
      const detailedDesc = `${prod.description} Standard industrial packaging with factory warranty, precision servo motors, vibration dampening, and Tirupur-based technician installation support.`;
      const modelNo = prod.id.toUpperCase().replace(/-/g, '-');

      insertMachine.run(
        prod.id,
        prod.id,
        prod.name,
        modelNo,
        prod.category,
        prod.categoryName,
        prod.description,
        detailedDesc,
        'Naresh Syndicate Certified',
        null,
        'Contact for Price',
        'Available',
        2,
        prod.featured ? 1 : 0,
        1,
        0,
        now,
        now
      );

      // Primary image
      insertImage.run(prod.id, prod.image, 1, 1, now);
      // Secondary image for gallery
      insertImage.run(prod.id, '/assets/hero/slide-1.jpg', 0, 2, now);

      // Specs
      if (prod.specs && Array.isArray(prod.specs)) {
        prod.specs.forEach((spec, sIdx) => {
          insertSpec.run(prod.id, `Feature ${sIdx + 1}`, spec, sIdx + 1);
        });
      }
    });

    console.log(`Seeded ${PRODUCTS.length} machines with images & specifications`);
  }

  // 4. Seed Visiting Hours Configuration (Mon - Sat open 09:00 - 18:00, Sun closed)
  const hoursCount = db.prepare('SELECT COUNT(*) as count FROM visiting_hours_config').get().count;
  if (hoursCount === 0) {
    const days = [
      { day: 0, name: 'Sunday', isOpen: 0, open: '09:00', close: '18:00' },
      { day: 1, name: 'Monday', isOpen: 1, open: '09:00', close: '18:00' },
      { day: 2, name: 'Tuesday', isOpen: 1, open: '09:00', close: '18:00' },
      { day: 3, name: 'Wednesday', isOpen: 1, open: '09:00', close: '18:00' },
      { day: 4, name: 'Thursday', isOpen: 1, open: '09:00', close: '18:00' },
      { day: 5, name: 'Friday', isOpen: 1, open: '09:00', close: '18:00' },
      { day: 6, name: 'Saturday', isOpen: 1, open: '09:00', close: '18:00' }
    ];

    const insertHours = db.prepare(`
      INSERT INTO visiting_hours_config (day_of_week, day_name, is_open, open_time, close_time, slot_duration_mins, max_capacity_per_slot)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    days.forEach(d => {
      insertHours.run(d.day, d.name, d.isOpen, d.open, d.close, 60, 2);
    });
    console.log('Seeded visiting hours configuration (Mon-Sat, 9AM - 6PM)');
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase();
  console.log('Database seeded successfully.');
}
