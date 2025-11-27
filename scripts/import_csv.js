// scripts/import_csv.js
// Importador simple desde CSV a MySQL
const fs = require('fs');
const path = require('path');
const csv = require('csv-parse/sync');
const mysql = require('mysql2/promise');

async function main(){
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1:3307",
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'inventario_canje',
    multipleStatements: true
  });

  const componentsCsv = path.join(__dirname, '..', 'data_components.csv');
  if (fs.existsSync(componentsCsv)) {
    const text = fs.readFileSync(componentsCsv, 'utf8');
    const rows = csv.parse(text, { columns: true });
    for (const r of rows) {
      await conn.execute(
        `INSERT INTO componentes (codigo,tipo,nombre,precio_aprox,existencias_iniciales,salidas,entradas,existencias_totales,repisa,columna,nota)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [r.codigo||null, r.tipo||null, r.nombre, Number(r.precio_aprox||0), parseInt(r.existencias_iniciales||0),
         parseInt(r.salidas||0), parseInt(r.entradas||0), parseInt(r.existencias_totales||0), r.repisa||null, r.columna||null, r.nota||null]
      );
    }
    console.log('Componentes importados:', rows.length);
  }

  const entradasCsv = path.join(__dirname, '..', 'data_entradas.csv');
  if (fs.existsSync(entradasCsv)) {
    const text = fs.readFileSync(entradasCsv, 'utf8');
    const rows = csv.parse(text, { columns: true });
    for (const r of rows) {
      await conn.execute(
        `INSERT INTO movimientos (tipo,fecha,codigo,nombre,cantidad,nota) VALUES ('entrada',?,?,?,?,?)`,
        [r.fecha || null, r.codigo || null, r.nombre || null, parseInt(r.cantidad||0), r.nota || null]
      );
    }
    console.log('Entradas importadas:', rows.length);
  }

  const salidasCsv = path.join(__dirname, '..', 'data_salidas.csv');
  if (fs.existsSync(salidasCsv)) {
    const text = fs.readFileSync(salidasCsv, 'utf8');
    const rows = csv.parse(text, { columns: true });
    for (const r of rows) {
      await conn.execute(
        `INSERT INTO movimientos (tipo,fecha,codigo,nombre,cantidad,nota) VALUES ('salida',?,?,?,?,?)`,
        [r.fecha || null, r.codigo || null, r.nombre || null, parseInt(r.cantidad||0), (r.nota || r.nota2 || null)]
      );
    }
    console.log('Salidas importadas:', rows.length);
  }

  const librosCsv = path.join(__dirname, '..', 'data_libros.csv');
  if (fs.existsSync(librosCsv)) {
    const text = fs.readFileSync(librosCsv, 'utf8');
    const rows = csv.parse(text, { columns: true });
    for (const r of rows) {
      await conn.execute(
        `INSERT INTO libros (tipo,titulo,cantidad,repisa) VALUES (?,?,?,?)`,
        [r.tipo || null, r.titulo || null, parseInt(r.cantidad||0), r.repisa || null]
      );
    }
    console.log('Libros importados:', rows.length);
  }

  await conn.end();
}

main().catch(e => { console.error(e); process.exit(1); });
