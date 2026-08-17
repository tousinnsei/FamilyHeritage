'use strict';
const express = require('express');
const { db } = require('../db/connection');
const router = express.Router();

const count = (sql, ...p) => db.prepare(sql).get(...p).c;

// 家族统计总览
router.get('/', (req, res) => {
  const personWhere = "WHERE status='approved'";
  const stats = {
    persons: count(`SELECT COUNT(*) c FROM persons ${personWhere}`),
    persons_alive: count(`SELECT COUNT(*) c FROM persons ${personWhere} AND is_alive=1`),
    persons_deceased: count(`SELECT COUNT(*) c FROM persons ${personWhere} AND is_deceased=1`),
    generations: count('SELECT COUNT(*) c FROM generations'),
    branches: count('SELECT COUNT(*) c FROM branches'),
    relationships: count("SELECT COUNT(*) c FROM person_relationships WHERE status='approved'"),
    events: count("SELECT COUNT(*) c FROM family_events WHERE status='approved'"),
    eras: count('SELECT COUNT(*) c FROM eras'),
    photos: count("SELECT COUNT(*) c FROM photos WHERE status='approved'"),
    videos: count("SELECT COUNT(*) c FROM videos WHERE status='approved'"),
    audios: count("SELECT COUNT(*) c FROM audios WHERE status='approved'"),
    documents: count("SELECT COUNT(*) c FROM documents WHERE status='approved'"),
    stories: count("SELECT COUNT(*) c FROM stories WHERE status='approved'"),
    oral_histories: count("SELECT COUNT(*) c FROM oral_histories WHERE status='approved'"),
    objects: count("SELECT COUNT(*) c FROM family_objects WHERE status='approved'"),
    locations: count("SELECT COUNT(*) c FROM locations WHERE status='approved'"),
    houses: count("SELECT COUNT(*) c FROM family_houses WHERE status='approved'"),
    sites: count("SELECT COUNT(*) c FROM heritage_sites WHERE status='approved'"),
    memorials: count('SELECT COUNT(*) c FROM memorials'),
    cemeteries: count("SELECT COUNT(*) c FROM cemeteries WHERE status='approved'"),
    memorial_messages: count('SELECT COUNT(*) c FROM memorial_messages'),
    migrations: count("SELECT COUNT(*) c FROM migration_records WHERE status='approved'"),
    users: count('SELECT COUNT(*) c FROM users'),
    contributions: count('SELECT COUNT(*) c FROM contributions')
  };

  const perGeneration = db.prepare(`SELECT g.no, g.label, g.char, COUNT(p.id) c
    FROM generations g LEFT JOIN persons p ON p.generation_no=g.no AND p.status='approved'
    GROUP BY g.id ORDER BY g.no`).all().map((r) => ({ no: r.no, label: r.label, char: r.char, count: r.c }));

  const perBranch = db.prepare(`SELECT b.id, b.name, COUNT(p.id) c
    FROM branches b LEFT JOIN persons p ON p.branch_id=b.id AND p.status='approved'
    GROUP BY b.id ORDER BY b.sort_order`).all().map((r) => ({ name: r.name, count: r.c }));

  const perOccupation = db.prepare(`SELECT occupation_category AS category, COUNT(*) c FROM persons
    WHERE status='approved' AND occupation_category IS NOT NULL AND occupation_category!='' GROUP BY occupation_category ORDER BY c DESC`).all();

  const gender = {
    male: count(`SELECT COUNT(*) c FROM persons WHERE status='approved' AND gender='男'`),
    female: count(`SELECT COUNT(*) c FROM persons WHERE status='approved' AND gender='女'`),
    unknown: count(`SELECT COUNT(*) c FROM persons WHERE status='approved' AND gender NOT IN ('男','女')`)
  };

  const eventTypes = db.prepare(`SELECT event_type, COUNT(*) c FROM family_events WHERE status='approved' GROUP BY event_type ORDER BY c DESC`).all();

  res.json({ stats, perGeneration, perBranch, perOccupation, gender, eventTypes });
});

// 分布统计（世代/房支/事件类型）
router.get('/distribution', (req, res) => {
  const byGeneration = db.prepare(`SELECT COALESCE(NULLIF(CAST(g.no AS TEXT),''),'未标注') AS label, COUNT(p.id) AS count
    FROM persons p LEFT JOIN generations g ON g.no=p.generation_no
    WHERE p.status='approved' GROUP BY g.no ORDER BY g.no`).all();
  const byBranch = db.prepare(`SELECT COALESCE(NULLIF(b.name,''),'未标注') AS label, COUNT(p.id) AS count
    FROM persons p LEFT JOIN branches b ON b.id=p.branch_id
    WHERE p.status='approved' GROUP BY b.id ORDER BY COUNT(p.id) DESC`).all();
  const byEventType = db.prepare(`SELECT COALESCE(NULLIF(event_type,''),'其他') AS label, COUNT(*) AS count
    FROM family_events WHERE status='approved' GROUP BY event_type ORDER BY COUNT(*) DESC`).all();
  res.json({ by_generation: byGeneration, by_branch: byBranch, by_event_type: byEventType });
});

// 今日家族记忆
router.get('/today', (req, res) => {
  const d = new Date();
  const y = d.getFullYear();
  const mmdd = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const items = [];

  // 历史事件（月日相同）
  const events = db.prepare(`SELECT id,title,event_date,event_year,event_type,event_place FROM family_events
    WHERE status='approved' AND event_date IS NOT NULL AND event_date!='' AND substr(event_date,6,5)=?`).all(mmdd);
  for (const e of events) items.push({ kind: 'event', title: e.title, year: e.event_year, date: e.event_date, place: e.event_place, type: e.event_type });

  // 生日（在世）
  const birthdays = db.prepare(`SELECT id,name,birth_date FROM persons WHERE status='approved' AND is_alive=1 AND birth_date IS NOT NULL AND substr(birth_date,6,5)=?`).all(mmdd);
  for (const p of birthdays) items.push({ kind: 'birthday', title: `${p.name} 的生日`, year: y, date: p.birth_date, person_id: p.id });

  // 逝者纪念日
  const deaths = db.prepare(`SELECT id,name,death_date FROM persons WHERE status='approved' AND is_deceased=1 AND death_date IS NOT NULL AND substr(death_date,6,5)=?`).all(mmdd);
  for (const p of deaths) {
    const deathYear = Number(String(p.death_date).slice(0, 4));
    const anni = Number.isFinite(deathYear) ? y - deathYear : null;
    items.push({
      kind: 'memorial',
      title: `${p.name} 逝世${anni ? anni + '周年' : ''}`,
      year: deathYear,
      date: p.death_date,
      person_id: p.id
    });
  }

  // 迁徙记录（月日）
  const migrations = db.prepare(`SELECT id,title,from_place,to_place,migrate_date,migrate_year FROM migration_records
    WHERE status='approved' AND migrate_date IS NOT NULL AND substr(migrate_date,6,5)=?`).all(mmdd);
  for (const m of migrations) items.push({ kind: 'migration', title: `${m.from_place} → ${m.to_place}`, year: m.migrate_year, date: m.migrate_date });

  items.sort((a, b) => (a.year || 0) - (b.year || 0));
  res.json({ date: `${y}-${mmdd}`, items });
});

module.exports = router;
