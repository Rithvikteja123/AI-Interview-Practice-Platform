#!/usr/bin/env node
/**
 * importProblems.js — Bulk import problems from JSON or CSV into the database.
 *
 * Usage:
 *   node server/scripts/importProblems.js --file server/data/problems_seed.json
 *   node server/scripts/importProblems.js --file problems.csv
 *   node server/scripts/importProblems.js --file problems.json --force   (overwrite existing)
 *
 * Supported fields in JSON/CSV:
 *   title (required), difficulty (required), pattern, category, source, sourceUrl,
 *   tags (comma-separated string in CSV, array in JSON), companies (same),
 *   estimatedTime, order, description
 *
 * If description is omitted, it stays null — lazy AI generation will handle it.
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load env from server directory
const serverDir = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(serverDir, '.env') });

const { sequelize } = require('../config/db');
const { Problem } = require('../models');

// ── CLI Args ─────────────────────────────────────────────────
const args = process.argv.slice(2);
const fileIdx = args.indexOf('--file');
const forceMode = args.includes('--force');

if (fileIdx === -1 || !args[fileIdx + 1]) {
  console.error('Usage: node importProblems.js --file <path-to-json-or-csv> [--force]');
  console.error('  --force  Overwrite existing problems (match by slug)');
  process.exit(1);
}

const filePath = path.resolve(args[fileIdx + 1]);

// ── Slug Generator ───────────────────────────────────────────
function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// ── CSV Parser (simple, handles quoted fields) ───────────────
function parseCSV(content) {
  const lines = content.split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === 0) continue;

    const record = {};
    headers.forEach((h, idx) => {
      record[h.trim()] = values[idx]?.trim() || '';
    });
    records.push(record);
  }

  return records;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

// ── Normalize a record from CSV or JSON into Problem fields ──
function normalizeRecord(raw) {
  const title = raw.title?.trim();
  if (!title) return null;

  const difficulty = (raw.difficulty || 'medium').toLowerCase();
  if (!['easy', 'medium', 'hard'].includes(difficulty)) {
    console.warn(`  ⚠ Skipping "${title}": invalid difficulty "${raw.difficulty}"`);
    return null;
  }

  // Handle tags/companies: could be array (JSON) or comma-string (CSV)
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : (raw.tags ? raw.tags.split(',').map(t => t.trim()).filter(Boolean) : []);

  const companies = Array.isArray(raw.companies)
    ? raw.companies
    : (raw.companies ? raw.companies.split(',').map(c => c.trim()).filter(Boolean) : []);

  return {
    title,
    slug: raw.slug || slugify(title),
    difficulty,
    pattern:       raw.pattern || null,
    category:      raw.category || null,
    source:        raw.source || null,
    sourceUrl:     raw.sourceUrl || raw.url || null,
    tags,
    companies,
    estimatedTime: raw.estimatedTime ? parseInt(raw.estimatedTime, 10) : null,
    order:         raw.order ? parseInt(raw.order, 10) : 0,
    // Content fields — leave null for lazy generation unless provided
    description:    raw.description || null,
    examples:       raw.examples || [],
    constraints:    raw.constraints || [],
    starterCode:    raw.starterCode || null,
    publicTestCases: raw.publicTestCases || [],
    hiddenTestCases: raw.hiddenTestCases || [],
    aiGenerated:    false,
  };
}

// ── Main ─────────────────────────────────────────────────────
async function main() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║       AceMock — Problem Importer             ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log();

  // 1. Read file
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const ext = path.extname(filePath).toLowerCase();
  const content = fs.readFileSync(filePath, 'utf-8');
  let rawRecords;

  if (ext === '.json') {
    try {
      rawRecords = JSON.parse(content);
      if (!Array.isArray(rawRecords)) {
        console.error('JSON file must contain an array of problem objects.');
        process.exit(1);
      }
    } catch (e) {
      console.error(`Invalid JSON: ${e.message}`);
      process.exit(1);
    }
  } else if (ext === '.csv') {
    rawRecords = parseCSV(content);
  } else {
    console.error(`Unsupported file format: ${ext}. Use .json or .csv`);
    process.exit(1);
  }

  console.log(`📂 File: ${filePath}`);
  console.log(`📊 Records found: ${rawRecords.length}`);
  console.log(`🔧 Force mode: ${forceMode ? 'ON (will overwrite)' : 'OFF (skip duplicates)'}`);
  console.log();

  // 2. Connect to database
  try {
    await sequelize.authenticate();
    console.log('✓ Database connected');
    // Sync only the Problem model (alter to add new columns)
    await Problem.sync({ alter: true });
    console.log('✓ Problem table synced');
  } catch (e) {
    console.error(`Database connection failed: ${e.message}`);
    process.exit(1);
  }

  // 3. Normalize and import
  let imported = 0;
  let skipped = 0;
  let updated = 0;
  let errors = 0;

  for (const raw of rawRecords) {
    const normalized = normalizeRecord(raw);
    if (!normalized) {
      errors++;
      continue;
    }

    try {
      const existing = await Problem.findOne({ where: { slug: normalized.slug } });

      if (existing) {
        if (forceMode) {
          // Update metadata fields but preserve existing content
          const updateFields = {
            title:         normalized.title,
            difficulty:    normalized.difficulty,
            pattern:       normalized.pattern,
            category:      normalized.category,
            source:        normalized.source,
            sourceUrl:     normalized.sourceUrl,
            tags:          normalized.tags,
            companies:     normalized.companies,
            estimatedTime: normalized.estimatedTime,
            order:         normalized.order,
          };

          // Only overwrite content if explicitly provided in the import
          if (normalized.description) {
            updateFields.description    = normalized.description;
            updateFields.examples       = normalized.examples;
            updateFields.constraints    = normalized.constraints;
            updateFields.starterCode    = normalized.starterCode;
            updateFields.publicTestCases = normalized.publicTestCases;
            updateFields.hiddenTestCases = normalized.hiddenTestCases;
          }

          await existing.update(updateFields);
          updated++;
          console.log(`  ↻ Updated: "${normalized.title}"`);
        } else {
          skipped++;
        }
      } else {
        await Problem.create(normalized);
        imported++;
        console.log(`  ✓ Imported: "${normalized.title}"`);
      }
    } catch (e) {
      errors++;
      console.error(`  ✗ Error importing "${normalized.title}": ${e.message}`);
    }
  }

  // 4. Summary
  console.log();
  console.log('────────────────────────────────────────────────');
  console.log(`  ✓ Imported: ${imported}`);
  if (updated > 0) console.log(`  ↻ Updated:  ${updated}`);
  console.log(`  ⊘ Skipped:  ${skipped} (already exist)`);
  if (errors > 0) console.log(`  ✗ Errors:   ${errors}`);
  console.log(`  Total:      ${rawRecords.length}`);
  console.log('────────────────────────────────────────────────');

  const totalInDB = await Problem.count();
  console.log(`\n📚 Total problems in database: ${totalInDB}`);

  await sequelize.close();
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
