-- seed.sql
-- Cargar datos desde CSV usando LOAD DATA LOCAL INFILE
-- Asegúrate de habilitar --local-infile en el cliente MySQL.
USE inventario_canje;

-- Rutas ejemplo (ajusta a tu equipo)
-- SET GLOBAL local_infile=1;
-- mysql --local-infile=1 -u root -p

-- Carga de componentes
LOAD DATA INFILE 'C:/Users/PEPEKUN/OneDrive/Documentos/xampp/mysql/data/inventario_canje/data_components.csv'
INTO TABLE componentes
FIELDS TERMINATED BY ',' ENCLOSED BY '"' ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(codigo,tipo,nombre,precio_aprox,existencias_iniciales,salidas,entradas,existencias_totales,repisa,columna)
SET precio_aprox = IFNULL(NULLIF(precio_aprox,''),0),
    existencias_iniciales = IFNULL(NULLIF(existencias_iniciales,''),0),
    salidas = IFNULL(NULLIF(salidas,''),0),
    entradas = IFNULL(NULLIF(entradas,''),0),
    existencias_totales = IFNULL(NULLIF(existencias_totales,''),0);

LOAD DATA LOCAL INFILE 'C:/Users/PEPEKUN/OneDrive/Documentos/inventario_mysql_js_proyecto/data_components.csv'
INTO TABLE componentes
FIELDS TERMINATED BY ',' ENCLOSED BY '"' ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(codigo,tipo,nombre,precio_aprox,existencias_iniciales,salidas,entradas,existencias_totales,repisa,columna)
SET precio_aprox = IFNULL(NULLIF(precio_aprox,''),0),
    existencias_iniciales = IFNULL(NULLIF(existencias_iniciales,''),0),
    salidas = IFNULL(NULLIF(salidas,''),0),
    entradas = IFNULL(NULLIF(entradas,''),0),
    existencias_totales = IFNULL(NULLIF(existencias_totales,''),0);

-- Carga de entradas
LOAD DATA INFILE 'C:/Users/PEPEKUN/OneDrive/Documentos/xampp/mysql/data/inventario_canje/data_entradas.csv'
INTO TABLE movimientos
FIELDS TERMINATED BY ',' ENCLOSED BY '"' ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@fecha,codigo,nombre,cantidad,nota)
SET tipo='entrada', fecha = STR_TO_DATE(@fecha,'%Y-%m-%d');

-- Carga de salidas
LOAD DATA INFILE 'C:/Users/PEPEKUN/OneDrive/Documentos/xampp/mysql/data/inventario_canje/data_salidas.csv'
INTO TABLE movimientos
FIELDS TERMINATED BY ',' ENCLOSED BY '"' ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(@fecha,codigo,nombre,cantidad,nota, @nota2)
SET tipo='salida', fecha = STR_TO_DATE(@fecha,'%Y-%m-%d');

-- Carga de libros
LOAD DATA INFILE 'C:/Users/PEPEKUN/OneDrive/Documentos/xampp/mysql/data/inventario_canje/data_libros.csv'
INTO TABLE libros
FIELDS TERMINATED BY ',' ENCLOSED BY '"' ESCAPED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 ROWS
(tipo,titulo,cantidad,repisa);
