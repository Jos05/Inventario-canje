# Inventario de Canje — MySQL + Node.js + JavaScript

Este proyecto crea una **base de datos MySQL** y una **interfaz web** en JavaScript (Node.js + Express) usando tu archivo Excel como fuente de datos.

## 1) Requisitos
- MySQL 8+
- Node.js 18+
- Habilitar `local_infile` (opcional si usas el importador JS).

## 2) Instalación
```bash
# 1. Crea la BD y tablas
mysql -u root -p < schema.sql

# 2.a Opción A: Cargar CSVs con LOAD DATA (ajusta la ruta de los archivos)
mysql --local-infile=1 -u root -p inventario_canje < seed.sql

# 2.b Opción B (recomendada): importar con Node
npm install
node scripts/import_csv.js
```

## 3) Ejecutar el servidor
```bash
# Variables (ajusta si es necesario)
set DB_USER=root
set DB_PASS=tu_password
set DB_HOST=localhost
set DB_NAME=inventario_canje

# Windows PowerShell: $env:DB_USER="root" etc.

npm start
# Abre: http://localhost:3000
```

## 4) Estructura
- `schema.sql`: crea las tablas `componentes`, `movimientos`, `libros`.
- `data_*.csv`: datos limpios exportados desde tu Excel.
- `app.js`: API REST y servidor estático.
- `public/index.html`: interfaz web básica CRUD.
- `scripts/import_csv.js`: importador alterno a LOAD DATA.

## 5) Notas
- El trigger `trg_movimiento_ai` actualiza las existencias al insertar un movimiento.
- La coincidencia de componentes por `codigo` o `nombre` puede refinarse si agregas un código único por pieza.
- Puedes proteger el servidor con un proxy, CORS, y autenticación (JWT) si lo deseas.
