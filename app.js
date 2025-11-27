// app.js
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

const dbConfig = {
  host: process.env.DB_HOST || "127.0.0.1",
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'inventario_canje',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3307,
  multipleStatements: true
};

async function getPool() {
  if (!app.locals.pool) {
    app.locals.pool = await mysql.createPool({ ...dbConfig, connectionLimit: 10 });
  }
  return app.locals.pool;
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Listar componentes con búsqueda y paginación
app.get('/api/componentes', async (req, res) => {
  try {
    const pool = await getPool();
    const q = (req.query.q || '').trim();
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const offset = (page - 1) * limit;
    const like = `%${q}%`;

    const [rows] = await pool.execute(
      `SELECT SQL_CALC_FOUND_ROWS * FROM componentes
       WHERE (? = '' OR nombre LIKE ? OR codigo LIKE ? OR tipo LIKE ?)
       ORDER BY nombre ASC
       LIMIT ? OFFSET ?`, [q, like, like, like, limit, offset]
    );
    const [[{ 'FOUND_ROWS()': total }]] = await pool.query('SELECT FOUND_ROWS()');
    res.json({ data: rows, page, limit, total });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Crear componente
app.post('/api/componentes', async (req, res) => {
  try {
    const pool = await getPool();
    const payload = req.body;
    const [r] = await pool.execute(
      `INSERT INTO componentes (codigo,tipo,nombre,precio_aprox,existencias_iniciales,salidas,entradas,existencias_totales,repisa,columna,nota)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [payload.codigo, payload.tipo, payload.nombre, payload.precio_aprox || 0, payload.existencias_iniciales || 0,
       payload.salidas || 0, payload.entradas || 0, payload.existencias_totales || 0, payload.repisa, payload.columna, payload.nota]
    );
    res.json({ id: r.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Actualizar componente
app.put('/api/componentes/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const id = parseInt(req.params.id);
    const payload = req.body;
    const fields = ['codigo','tipo','nombre','precio_aprox','existencias_iniciales','salidas','entradas','existencias_totales','repisa','columna','nota'];
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => payload[f]);
    values.push(id);
    await pool.execute(`UPDATE componentes SET ${setClause} WHERE id = ?`, values);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Borrar componente
app.delete('/api/componentes/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const id = parseInt(req.params.id);
    await pool.execute('DELETE FROM componentes WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Movimientos
app.get('/api/movimientos', async (req, res) => {
  try {
    const pool = await getPool();
    const tipo = (req.query.tipo || '').trim();
    const [rows] = await pool.execute(
      `SELECT * FROM movimientos WHERE (? = '' OR tipo = ?) ORDER BY fecha DESC, id DESC LIMIT 200`,
      [tipo, tipo]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/movimientos', async (req, res) => {
  try {
    const pool = await getPool();
    const { tipo, fecha, codigo, nombre, cantidad, nota } = req.body;
    const [r] = await pool.execute(
      'INSERT INTO movimientos (tipo, fecha, codigo, nombre, cantidad, nota) VALUES (?,?,?,?,?,?)',
      [tipo, fecha, codigo, nombre, cantidad, nota]
    );
    res.json({ id: r.insertId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Libros
app.get('/api/libros', async (req, res) => {
  try {
    const pool = await getPool();
    const q = (req.query.q || '').trim();
    const like = `%${q}%`;
    const [rows] = await pool.execute(
      `SELECT * FROM libros WHERE (? = '' OR titulo LIKE ? OR tipo LIKE ?) ORDER BY titulo LIMIT 200`,
      [q, like, like]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/libros', async (req, res) => {
  try {
    const pool = await getPool();
    const { tipo, titulo, cantidad, repisa } = req.body;
    const [r] = await pool.execute(
      'INSERT INTO libros (tipo,titulo,cantidad,repisa) VALUES (?,?,?,?)',
      [tipo, titulo, cantidad || 0, repisa]
    );
    res.json({ id: r.insertId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/libros/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const id = parseInt(req.params.id);
    const { tipo, titulo, cantidad, repisa } = req.body;
    await pool.execute('UPDATE libros SET tipo=?, titulo=?, cantidad=?, repisa=? WHERE id=?',
      [tipo, titulo, cantidad, repisa, id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Borrar componente con validación de existencia
// Borrar componente con reajuste de IDs
app.delete('/api/componentes/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const id = parseInt(req.params.id);

    // Verificar si el componente existe
    const [rows] = await pool.execute('SELECT id FROM componentes WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Componente no encontrado' });
    }

    // Eliminar el componente
    await pool.execute('DELETE FROM componentes WHERE id = ?', [id]);

    // Reajustar los IDs para que sean consecutivos
    await pool.query(`
      SET @count = 0;
      UPDATE componentes SET id = (@count := @count + 1) ORDER BY id;
      ALTER TABLE componentes AUTO_INCREMENT = 1;
    `);

    res.json({ ok: true, message: 'Componente eliminado y IDs reajustados' });
  } catch (e) {
    console.error('Error al eliminar o reajustar IDs:', e);
    res.status(500).json({ error: e.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Servidor en http://localhost:${port}`));
