import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'arogy_sathi.db');

export const db = new sqlite3.Database(dbPath);

// Promisified helper functions
export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

export const getOne = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

export const execute = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

// Safe helper to add a column if not present
async function addColumnIfNotExists(tableName, columnName, columnDefinition) {
  try {
    const tableInfo = await query(`PRAGMA table_info(${tableName})`);
    const exists = tableInfo.some((col) => col.name === columnName);
    if (!exists) {
      await execute(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDefinition}`);
    }
  } catch (err) {
    // Ignore if already added or table not ready
  }
}

export async function initDb() {
  // 1. Users Table
  await execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      mobile TEXT,
      role TEXT NOT NULL CHECK(role IN ('USER', 'SENIOR_CITIZEN', 'NGO', 'GOVERNMENT', 'ADMIN')),
      language TEXT DEFAULT 'en',
      locality TEXT DEFAULT 'Mira Road',
      city TEXT DEFAULT 'Mira-Bhayandar',
      state TEXT DEFAULT 'Maharashtra',
      age INTEGER,
      gender TEXT,
      status TEXT DEFAULT 'ACTIVE',
      reset_token TEXT,
      reset_token_expiry DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migrate additional user columns
  await addColumnIfNotExists('users', 'city', "TEXT DEFAULT 'Mira-Bhayandar'");
  await addColumnIfNotExists('users', 'state', "TEXT DEFAULT 'Maharashtra'");
  await addColumnIfNotExists('users', 'status', "TEXT DEFAULT 'ACTIVE'");
  await addColumnIfNotExists('users', 'reset_token', 'TEXT');
  await addColumnIfNotExists('users', 'reset_token_expiry', 'DATETIME');

  // 2. NGOs Table
  await execute(`
    CREATE TABLE IF NOT EXISTS ngos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      organization_name TEXT NOT NULL,
      registration_number TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      address TEXT,
      city TEXT DEFAULT 'Mira-Bhayandar',
      district TEXT DEFAULT 'Thane',
      state TEXT DEFAULT 'Maharashtra',
      website TEXT,
      purpose TEXT,
      area_of_work TEXT,
      documents TEXT,
      verification_status TEXT DEFAULT 'PENDING_VERIFICATION' CHECK(verification_status IN ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'SUSPENDED')),
      verification_notes TEXT,
      status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await addColumnIfNotExists('ngos', 'city', "TEXT DEFAULT 'Mira-Bhayandar'");
  await addColumnIfNotExists('ngos', 'district', "TEXT DEFAULT 'Thane'");
  await addColumnIfNotExists('ngos', 'state', "TEXT DEFAULT 'Maharashtra'");
  await addColumnIfNotExists('ngos', 'status', "TEXT DEFAULT 'ACTIVE'");

  // 3. Government Organizations Table
  await execute(`
    CREATE TABLE IF NOT EXISTS government_orgs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      organization_name TEXT NOT NULL,
      department TEXT NOT NULL,
      department_type TEXT DEFAULT 'Public Health',
      contact_person TEXT NOT NULL,
      official_email TEXT NOT NULL,
      mobile TEXT NOT NULL,
      jurisdiction TEXT DEFAULT 'Mira-Bhayandar Municipal Corporation (MBMC)',
      city TEXT DEFAULT 'Mira-Bhayandar',
      district TEXT DEFAULT 'Thane',
      state TEXT DEFAULT 'Maharashtra',
      documents TEXT,
      verification_status TEXT DEFAULT 'PENDING_VERIFICATION' CHECK(verification_status IN ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'SUSPENDED')),
      verification_notes TEXT,
      status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await addColumnIfNotExists('government_orgs', 'department_type', "TEXT DEFAULT 'Public Health'");
  await addColumnIfNotExists('government_orgs', 'jurisdiction', "TEXT DEFAULT 'Mira-Bhayandar Municipal Corporation (MBMC)'");
  await addColumnIfNotExists('government_orgs', 'city', "TEXT DEFAULT 'Mira-Bhayandar'");
  await addColumnIfNotExists('government_orgs', 'district', "TEXT DEFAULT 'Thane'");
  await addColumnIfNotExists('government_orgs', 'state', "TEXT DEFAULT 'Maharashtra'");
  await addColumnIfNotExists('government_orgs', 'documents', 'TEXT');
  await addColumnIfNotExists('government_orgs', 'status', "TEXT DEFAULT 'ACTIVE'");

  // 4. Events / Health Camps Table
  await execute(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      organizer_id INTEGER NOT NULL,
      organizer_type TEXT NOT NULL CHECK(organizer_type IN ('NGO', 'GOVERNMENT', 'ADMIN')),
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      venue TEXT NOT NULL,
      locality TEXT NOT NULL,
      city TEXT DEFAULT 'Mira-Bhayandar',
      district TEXT DEFAULT 'Thane',
      state TEXT DEFAULT 'Maharashtra',
      services TEXT DEFAULT 'General Health Checkup, Blood Pressure, Blood Sugar',
      eligibility TEXT DEFAULT 'Open for all citizens',
      registration_deadline TEXT,
      contact_phone TEXT,
      contact_email TEXT,
      banner_url TEXT,
      capacity INTEGER NOT NULL DEFAULT 50,
      registered_count INTEGER NOT NULL DEFAULT 0,
      status TEXT DEFAULT 'PENDING_APPROVAL',
      rejection_reason TEXT,
      original_lang TEXT DEFAULT 'en',
      title_mr TEXT,
      title_hi TEXT,
      title_gu TEXT,
      desc_mr TEXT,
      desc_hi TEXT,
      desc_gu TEXT,
      services_mr TEXT,
      services_hi TEXT,
      services_gu TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(organizer_id) REFERENCES users(id)
    )
  `);

  // Migrate any missing columns in events
  const eventColumns = [
    { name: 'city', def: "TEXT DEFAULT 'Mira-Bhayandar'" },
    { name: 'district', def: "TEXT DEFAULT 'Thane'" },
    { name: 'state', def: "TEXT DEFAULT 'Maharashtra'" },
    { name: 'services', def: "TEXT DEFAULT 'General Health Checkup, Blood Pressure, Blood Sugar'" },
    { name: 'eligibility', def: "TEXT DEFAULT 'Open for all citizens'" },
    { name: 'registration_deadline', def: 'TEXT' },
    { name: 'contact_phone', def: 'TEXT' },
    { name: 'contact_email', def: 'TEXT' },
    { name: 'banner_url', def: 'TEXT' },
    { name: 'rejection_reason', def: 'TEXT' },
    { name: 'original_lang', def: "TEXT DEFAULT 'en'" },
    { name: 'title_mr', def: 'TEXT' },
    { name: 'title_hi', def: 'TEXT' },
    { name: 'title_gu', def: 'TEXT' },
    { name: 'desc_mr', def: 'TEXT' },
    { name: 'desc_hi', def: 'TEXT' },
    { name: 'desc_gu', def: 'TEXT' },
    { name: 'services_mr', def: 'TEXT' },
    { name: 'services_hi', def: 'TEXT' },
    { name: 'services_gu', def: 'TEXT' },
  ];
  for (const col of eventColumns) {
    await addColumnIfNotExists('events', col.name, col.def);
  }

  // 5. Registrations Table
  await execute(`
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_code TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      event_id INTEGER NOT NULL,
      status TEXT DEFAULT 'CONFIRMED' CHECK(status IN ('CONFIRMED', 'WAITLISTED', 'CANCELLED')),
      qr_token TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      cancelled_at DATETIME,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(event_id) REFERENCES events(id)
    )
  `);

  // 6. Attendance Table
  await execute(`
    CREATE TABLE IF NOT EXISTS attendance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_id INTEGER UNIQUE NOT NULL,
      event_id INTEGER NOT NULL,
      checked_in INTEGER DEFAULT 1,
      checked_in_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      checked_in_by INTEGER NOT NULL,
      FOREIGN KEY(registration_id) REFERENCES registrations(id),
      FOREIGN KEY(event_id) REFERENCES events(id),
      FOREIGN KEY(checked_in_by) REFERENCES users(id)
    )
  `);

  // 7. Health Alerts Table
  await execute(`
    CREATE TABLE IF NOT EXISTS health_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      prevention TEXT,
      category TEXT NOT NULL,
      severity TEXT NOT NULL CHECK(severity IN ('INFORMATIONAL', 'MODERATE', 'URGENT')),
      locality TEXT DEFAULT 'Mira-Bhayandar',
      source TEXT NOT NULL,
      verification_status TEXT DEFAULT 'PENDING' CHECK(verification_status IN ('PENDING', 'ADMIN_VERIFIED', 'VERIFIED_NGO', 'VERIFIED_GOVT')),
      verified_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 8. Notifications Table
  await execute(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'general',
      read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // 9. Camp Requests Table
  await execute(`
    CREATE TABLE IF NOT EXISTS camp_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      locality TEXT NOT NULL,
      camp_type TEXT NOT NULL,
      expected_people INTEGER DEFAULT 30,
      preferred_date TEXT,
      requirements TEXT,
      status TEXT DEFAULT 'SUBMITTED' CHECK(status IN ('SUBMITTED', 'ACCEPTED', 'REJECTED', 'CONVERTED_TO_EVENT')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `);

  // 10. Audit Logs Table
  await execute(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      user_email TEXT,
      role TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      details TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 11. Camp Translations Table
  await execute(`
    CREATE TABLE IF NOT EXISTS camp_translations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      services TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE CASCADE,
      UNIQUE(event_id, language)
    )
  `);

  // Seed Initial Accounts & Camps
  await seedAccountsAndCamps();
}

async function seedAccountsAndCamps() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const demoDataEnabled = process.env.NODE_ENV !== 'production' && process.env.SEED_DEMO_DATA === 'true';

  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to seed the administrator account.');
  }
  if (adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }

  // 1. Seed Admin
  if (adminEmail) {
    const adminUser = await getOne('SELECT id FROM users WHERE email = ?', [adminEmail]);
    if (!adminUser) {
      if (adminPassword.length < 12) {
        throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
      }
      const hash = await bcrypt.hash(adminPassword, 10);
      await execute(
        'INSERT INTO users (name, email, password_hash, role, language, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ['System Administrator', adminEmail, hash, 'ADMIN', 'en', 'Mira Road', 'Mira-Bhayandar', 'Maharashtra']
      );
      console.log('[DB] Administrator account initialized from environment.');
    }
  }

  // 2. Seed Verified NGO
  const ngoEmail = 'seva.sathi@ngo.in';
  let ngoUser = await getOne('SELECT id FROM users WHERE email = ?', [ngoEmail]);
  if (!ngoUser && demoDataEnabled && process.env.DEMO_NGO_PASSWORD) {
    if (process.env.DEMO_NGO_PASSWORD.length < 8) throw new Error('DEMO_NGO_PASSWORD must be at least 8 characters long.');
    const hash = await bcrypt.hash(process.env.DEMO_NGO_PASSWORD, 10);
    const uRes = await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ['Seva Sathi Health Foundation', ngoEmail, hash, '9820112233', 'NGO', 'Bhayandar West', 'Mira-Bhayandar', 'Maharashtra']
    );
    ngoUser = { id: uRes.lastID };

    await execute(
      `INSERT INTO ngos (user_id, organization_name, registration_number, contact_person, email, mobile, address, city, district, state, purpose, area_of_work, verification_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ngoUser.id,
        'Seva Sathi Health Foundation',
        'MH/2018/0091823',
        'Dr. Rajesh Mehta',
        ngoEmail,
        '9820112233',
        'Shop 4, Anand Nagar, Bhayandar West',
        'Mira-Bhayandar',
        'Thane',
        'Maharashtra',
        'Providing free diagnostic and preventative community medical care',
        'Community Health, Geriatric & Pediatric Care',
        'VERIFIED',
      ]
    );
    console.log(`[DB] Verified NGO account seeded: ${ngoEmail}`);
  }

  // 3. Seed Verified Government Department
  const govtEmail = 'health.mbmc@gov.in';
  let govtUser = await getOne('SELECT id FROM users WHERE email = ?', [govtEmail]);
  if (!govtUser && demoDataEnabled && process.env.DEMO_GOVT_PASSWORD) {
    if (process.env.DEMO_GOVT_PASSWORD.length < 8) throw new Error('DEMO_GOVT_PASSWORD must be at least 8 characters long.');
    const hash = await bcrypt.hash(process.env.DEMO_GOVT_PASSWORD, 10);
    const gRes = await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, locality, city, state) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ['MBMC Public Health Department', govtEmail, hash, '02228114455', 'GOVERNMENT', 'Indralok', 'Mira-Bhayandar', 'Maharashtra']
    );
    govtUser = { id: gRes.lastID };

    await execute(
      `INSERT INTO government_orgs (user_id, organization_name, department, department_type, contact_person, official_email, mobile, jurisdiction, city, district, state, verification_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        govtUser.id,
        'Mira-Bhayandar Municipal Corporation',
        'Public Health & Sanitation Department',
        'Municipal Healthcare',
        'Dr. Sunita Patil (Chief Medical Officer)',
        govtEmail,
        '02228114455',
        'Mira-Bhayandar Municipal Corporation (MBMC)',
        'Mira-Bhayandar',
        'Thane',
        'Maharashtra',
        'VERIFIED',
      ]
    );
    console.log(`[DB] Verified Government account seeded: ${govtEmail}`);
  }

  // 4. Seed Standard Citizen
  const citizenEmail = 'citizen.namrata@example.com';
  let citizenUser = await getOne('SELECT id FROM users WHERE email = ?', [citizenEmail]);
  if (!citizenUser && demoDataEnabled && process.env.DEMO_CITIZEN_PASSWORD) {
    if (process.env.DEMO_CITIZEN_PASSWORD.length < 8) throw new Error('DEMO_CITIZEN_PASSWORD must be at least 8 characters long.');
    const hash = await bcrypt.hash(process.env.DEMO_CITIZEN_PASSWORD, 10);
    await execute(
      'INSERT INTO users (name, email, password_hash, mobile, role, language, locality, city, state, age, gender) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['Namrata Joshi', citizenEmail, hash, '9876543210', 'USER', 'en', 'Mira Road East', 'Mira-Bhayandar', 'Maharashtra', 28, 'Female']
    );
    console.log(`[DB] Citizen user account seeded: ${citizenEmail}`);
  }

  // 5. Seed Published Camps if none exist
  const existingEventsCount = await getOne('SELECT COUNT(*) as count FROM events');
  if (existingEventsCount.count === 0 && ngoUser && govtUser) {
    const campsToSeed = [
      {
        title: 'Comprehensive Senior Citizen Health & Vision Screening Camp',
        description:
          'Free geriatric health checkup including cataract evaluation, blood sugar tests, hypertension checks, bone density scan, and free prescription reading glasses for seniors aged 60+.',
        category: 'senior',
        organizer_id: ngoUser.id,
        organizer_type: 'NGO',
        date: '2026-10-25',
        start_time: '09:00 AM',
        end_time: '02:00 PM',
        venue: 'Bhayandar Community Hall, Station Road',
        locality: 'Bhayandar West',
        city: 'Mira-Bhayandar',
        district: 'Thane',
        state: 'Maharashtra',
        services: 'Vision Test, Cataract Screening, Blood Pressure, Blood Sugar, Bone Mineral Density, Doctor Consultation',
        eligibility: 'Seniors aged 60+ and their family caregivers',
        registration_deadline: '2026-10-24',
        contact_phone: '+91 98201 12233',
        contact_email: 'seva.sathi@ngo.in',
        banner_url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
        capacity: 150,
        registered_count: 24,
        status: 'PUBLISHED',
        original_lang: 'en',
        title_mr: 'ज्येष्ठ नागरिकांसाठी मोफत आरोग्य व दृष्टी तपासणी शिबिर',
        title_hi: 'वरिष्ठ नागरिकों के लिए निःशुल्क स्वास्थ्य एवं नेत्र जांच शिविर',
        title_gu: 'વરિષ્ઠ નાગરિકો માટે મફત આરોગ્ય અને નેત્ર તપાસ કેમ્પ',
        desc_mr: '६० वर्षे आणि त्याहून अधिक वयाच्या नागरिकांसाठी मोफत मोतीबिंदू तपासणी, रक्तदाब, मधुमेह व हाडांची घनता तपासणी.',
        desc_hi: '६० वर्ष और उससे अधिक आयु के नागरिकों के लिए निःशुल्क मोतियाबिंद, रक्तचाप, मधुमेह व अस्थि घनत्व जांच.',
        desc_gu: '૬૦ વર્ષ કે તેથી વધુ ઉંમરના નાગરિકો માટે મફત મોતિયાબિંદુ, બ્લડ પ્રેશર અને ડાયાબિટીસ તપાસ.',
      },
      {
        title: 'Municipal Free Child & Maternal Immunization Drive',
        description:
          'Official MBMC immunization program covering MR (Measles-Rubella), Polio, DPT boosters, Hepatitis-B, maternal antenatal care, and nutrition advice.',
        category: 'vaccination',
        organizer_id: govtUser.id,
        organizer_type: 'GOVERNMENT',
        date: '2026-10-26',
        start_time: '08:30 AM',
        end_time: '01:30 PM',
        venue: 'MBMC Urban Primary Health Center (UPHC), Indralok',
        locality: 'Indralok, Bhayandar East',
        city: 'Mira-Bhayandar',
        district: 'Thane',
        state: 'Maharashtra',
        services: 'MR Vaccine, Oral Polio Drops, DPT, Vitamin A, Antenatal Checkup, Growth Monitoring',
        eligibility: 'Children (0-5 years) and Expectant Mothers',
        registration_deadline: '2026-10-25',
        contact_phone: '022 2811 4455',
        contact_email: 'health.mbmc@gov.in',
        banner_url: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&auto=format&fit=crop&q=80',
        capacity: 200,
        registered_count: 52,
        status: 'PUBLISHED',
        original_lang: 'en',
        title_mr: 'महानगरपालिका मोफत बाल व माता लसीकरण मोहीम',
        title_hi: 'नगरपालिका निःशुल्क बाल एवं मातृ टीकाकरण अभियान',
        title_gu: 'મ્યુનિસિપલ મફત બાળ અને માતૃત્વ રસીકરણ ઝુંબેશ',
        desc_mr: '०-५ वयोगटातील बालकांसाठी आणि गर्भवती महिलांसाठी अधिकृत मनपा लसीकरण शिबिर.',
        desc_hi: '०-५ वर्ष के बच्चों और गर्भवती माताओं के लिए आधिकारिक नगर निगम टीकाकरण शिविर.',
        desc_gu: '૦-૫ વર્ષના બાળકો અને સગર્ભા માતાઓ માટે સત્તાવાર રસીકરણ કેમ્પ.',
      },
      {
        title: "Women's Wellness: Cervical & Breast Cancer Early Screening Camp",
        description:
          'Dedicated female healthcare camp with female medical officers providing clinical breast examinations, Pap smears, anemia detection, and ultrasound guidance.',
        category: 'women',
        organizer_id: ngoUser.id,
        organizer_type: 'NGO',
        date: '2026-10-28',
        start_time: '10:00 AM',
        end_time: '03:30 PM',
        venue: 'Shanti Park Community Center, Mira Road',
        locality: 'Shanti Park, Mira Road East',
        city: 'Mira-Bhayandar',
        district: 'Thane',
        state: 'Maharashtra',
        services: 'Breast Examination, Pap Smear Test, Hemoglobin Test, Gynecologist Consultation, Nutrition Counselling',
        eligibility: 'Women aged 18 and above',
        registration_deadline: '2026-10-27',
        contact_phone: '+91 98201 12233',
        contact_email: 'seva.sathi@ngo.in',
        banner_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&auto=format&fit=crop&q=80',
        capacity: 100,
        registered_count: 38,
        status: 'PUBLISHED',
        original_lang: 'en',
        title_mr: 'महिला आरोग्य: गर्भाशय व स्तन कर्करोग प्राथमिक तपासणी शिबिर',
        title_hi: 'महिला स्वास्थ्य: गर्भाशय ग्रीवा एवं स्तन कैंसर प्रारंभिक जांच शिविर',
        title_gu: 'મહિલા આરોગ્ય: કેન્સર સ્ક્રીનીંગ અને માતૃત્વ તપાસ કેમ્પ',
        desc_mr: 'महिलांसाठी विशेष वैद्यकीय तपासणी, पॅप स्मीअर व तज्ज्ञ स्त्रीरोगतज्ज्ञ सल्ला.',
        desc_hi: 'महिलाओं के लिए विशेष चिकित्सा जांच, पैप स्मीयर और स्त्री रोग विशेषज्ञ परामर्श.',
        desc_gu: 'મહિલાઓ માટે ખાસ તબીબી તપાસ, પેપ સ્મીયર અને સ્ત્રીરોગ નિષ્ણાત પરામર્શ.',
      },
      {
        title: 'Community Diabetes & Cardiac Health Screening Camp',
        description:
          'Cardiovascular risk assessment including HbA1c, Random Blood Sugar, 12-lead ECG for high-risk individuals, and physician consultations.',
        category: 'general',
        organizer_id: ngoUser.id,
        organizer_type: 'NGO',
        date: '2026-10-30',
        start_time: '09:00 AM',
        end_time: '02:00 PM',
        venue: 'Navghar Rotary Seva Kendra, Bhayandar East',
        locality: 'Navghar, Bhayandar East',
        city: 'Mira-Bhayandar',
        district: 'Thane',
        state: 'Maharashtra',
        services: 'HbA1c, Blood Sugar, Blood Pressure, 12-Lead ECG, BMI, Cardiologist Consultation',
        eligibility: 'All adults aged 25+',
        registration_deadline: '2026-10-29',
        contact_phone: '+91 98201 12233',
        contact_email: 'seva.sathi@ngo.in',
        banner_url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800&auto=format&fit=crop&q=80',
        capacity: 120,
        registered_count: 45,
        status: 'PUBLISHED',
        original_lang: 'en',
        title_mr: 'मधुमेह व हृदय आरोग्य तपासणी शिबिर',
        title_hi: 'मधुमेह एवं हृदय रोग जांच शिविर',
        title_gu: 'ડાયાબિટીસ અને હૃદય રોગ તપાસ કેમ્પ',
        desc_mr: 'ईसीजी, रक्तातील साखर, रक्तदाब आणि हृदयविकार तज्ज्ञांचे मार्गदर्शन.',
        desc_hi: 'ईसीजी, ब्लड शुगर, ब्लड प्रेशर और कार्डियोलॉजिस्ट परामर्श.',
        desc_gu: 'ઇસીજી, બ્લડ સુગર, બ્લડ પ્રેશર અને કાર્ડિયોલોજિસ્ટ પરામર્શ.',
      },
    ];

    for (const c of campsToSeed) {
      await execute(
        `INSERT INTO events (
          title, description, category, organizer_id, organizer_type, date, start_time, end_time, venue,
          locality, city, district, state, services, eligibility, registration_deadline, contact_phone,
          contact_email, banner_url, capacity, registered_count, status, original_lang,
          title_mr, title_hi, title_gu, desc_mr, desc_hi, desc_gu
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          c.title,
          c.description,
          c.category,
          c.organizer_id,
          c.organizer_type,
          c.date,
          c.start_time,
          c.end_time,
          c.venue,
          c.locality,
          c.city,
          c.district,
          c.state,
          c.services,
          c.eligibility,
          c.registration_deadline,
          c.contact_phone,
          c.contact_email,
          c.banner_url,
          c.capacity,
          c.registered_count,
          c.status,
          c.original_lang,
          c.title_mr,
          c.title_hi,
          c.title_gu,
          c.desc_mr,
          c.desc_hi,
          c.desc_gu,
        ]
      );
    }
    console.log(`[DB] Seeded ${campsToSeed.length} published healthcare camps into central database.`);
  }

  // 6. Seed health alerts if none exist
  const alertsCount = await getOne('SELECT COUNT(*) as count FROM health_alerts');
  if (alertsCount.count === 0 && govtUser) {
    const alertsToSeed = [
      {
        title: 'Monsoon Dengue & Malaria Preventive Advisory',
        description:
          'Increased mosquito breeding reported in stagnant water across Mira Road wards. Citizens are advised to empty coolers, eliminate standing water, and use mosquito nets.',
        prevention: 'Empty stagnant water; Use mosquito repellent; Seek immediate doctor consultation if high fever develops.',
        category: 'monsoon',
        severity: 'URGENT',
        locality: 'Mira-Bhayandar',
        source: 'MBMC Health Dept',
        verification_status: 'VERIFIED_GOVT',
        verified_by: 'MBMC Public Health Officer',
      },
      {
        title: 'Seasonal Influenza (H3N2) Precautionary Advisory',
        description:
          'Mild surge in respiratory infections observed. High-risk groups (seniors, toddlers, asthmatics) should wear masks in crowded places and maintain hand hygiene.',
        prevention: 'Wear masks in crowded markets; Wash hands frequently; Do not self-medicate with antibiotics.',
        category: 'disease',
        severity: 'MODERATE',
        locality: 'Mira-Bhayandar',
        source: 'MBMC Health Dept',
        verification_status: 'VERIFIED_GOVT',
        verified_by: 'MBMC Public Health Officer',
      },
    ];

    for (const a of alertsToSeed) {
      await execute(
        `INSERT INTO health_alerts (title, description, prevention, category, severity, locality, source, verification_status, verified_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.title, a.description, a.prevention, a.category, a.severity, a.locality, a.source, a.verification_status, a.verified_by]
      );
    }
    console.log(`[DB] Seeded ${alertsToSeed.length} health alerts into central database.`);
  }
}
