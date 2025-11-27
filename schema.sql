-- schema.sql
-- Crear base de datos y tablas
CREATE DATABASE IF NOT EXISTS inventario_canje CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventario_canje;

-- Componentes
CREATE TABLE IF NOT EXISTS componentes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(120),
  tipo VARCHAR(120),
  nombre VARCHAR(255) NOT NULL,
  precio_aprox DECIMAL(10,2) DEFAULT 0,
  existencias_iniciales INT DEFAULT 0,
  salidas INT DEFAULT 0,
  entradas INT DEFAULT 0,
  existencias_totales INT DEFAULT 0,
  repisa VARCHAR(64),
  columna VARCHAR(64),
  nota TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX(nombre),
  INDEX(codigo)
);

-- Movimientos de entradas/salidas
CREATE TABLE IF NOT EXISTS movimientos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo ENUM('entrada','salida') NOT NULL,
  fecha DATE,
  codigo VARCHAR(120),
  nombre VARCHAR(255),
  cantidad INT NOT NULL,
  nota TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(tipo), INDEX(fecha), INDEX(codigo)
);

-- Libros
CREATE TABLE IF NOT EXISTS libros (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipo VARCHAR(64),
  titulo VARCHAR(512) NOT NULL,
  cantidad INT DEFAULT 0,
  repisa VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(titulo)
);

-- Trigger opcional para actualizar existencias_totales según movimientos
DELIMITER //
CREATE TRIGGER trg_movimiento_ai AFTER INSERT ON movimientos
FOR EACH ROW
BEGIN
  IF NEW.tipo = 'entrada' THEN
    UPDATE componentes SET entradas = entradas + NEW.cantidad, existencias_totales = existencias_totales + NEW.cantidad
    WHERE codigo = NEW.codigo OR nombre = NEW.nombre;
  ELSEIF NEW.tipo = 'salida' THEN
    UPDATE componentes SET salidas = salidas + NEW.cantidad, existencias_totales = GREATEST(existencias_totales - NEW.cantidad, 0)
    WHERE codigo = NEW.codigo OR nombre = NEW.nombre;
  END IF;
END//
DELIMITER ;
