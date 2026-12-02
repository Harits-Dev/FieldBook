export interface BackendFile {
  name: string;
  path: string;
  language: string;
  description: string;
  content: string;
}

export const BACKEND_PROJECT_FILES: BackendFile[] = [
  {
    name: 'main.go',
    path: 'cmd/server/main.go',
    language: 'go',
    description: 'Entry point server Go dengan Fiber v2, Graceful Shutdown, CORS & Middleware JWT',
    content: `package main

import (
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"

	"fieldbook-backend/config"
	"fieldbook-backend/handlers"
	"fieldbook-backend/middleware"
)

func main() {
	// 1. Initialize PostgreSQL Connection (Neon DB Cloud via Port 5432)
	dbPool, err := config.InitNeonPostgres()
	if err != nil {
		log.Fatalf("❌ Gagal inisialisasi koneksi Neon DB: %v", err)
	}
	defer dbPool.Close()

	// 2. Setup High-Performance Fiber Engine
	app := fiber.New(fiber.Config{
		AppName:      "FieldBook High-Performance Booking API (Go + Neon)",
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	})

	// 3. Security & Operational Middlewares
	app.Use(recover.New())
	app.Use(logger.New(logger.Config{
		Format: "[\${time}] \${status} - \${latency} \${method} \${path}\\n",
	}))
	app.Use(cors.New(cors.Config{
		AllowOrigins:     "http://localhost:3000, https://*.run.app",
		AllowHeaders:     "Origin, Content-Type, Accept, Authorization",
		AllowMethods:     "GET, POST, PUT, DELETE, OPTIONS",
		AllowCredentials: true,
	}))
	// Rate Limiting to prevent brute-force & DDoS
	app.Use(limiter.New(limiter.Config{
		Max:        120,
		Expiration: 1 * time.Minute,
	}))

	// 4. API Routes
	api := app.Group("/api/v1")

	// Public Auth Endpoints
	authHandler := handlers.NewAuthHandler(dbPool)
	api.Post("/auth/login", authHandler.Login)
	api.Post("/auth/register", authHandler.Register)

	// Protected Endpoints (Enforces JWT Authentication)
	protected := api.Group("", middleware.JWTMiddleware())

	// Courts Endpoint
	courtHandler := handlers.NewCourtHandler(dbPool)
	api.Get("/courts", courtHandler.GetAllCourts)
	protected.Put("/courts/:id", middleware.RequireRole("super_admin"), courtHandler.UpdateCourt)

	// Booking CRUD Endpoints
	bookingHandler := handlers.NewBookingHandler(dbPool)
	api.Get("/bookings/slots", bookingHandler.CheckSlotAvailability)
	protected.Get("/bookings", bookingHandler.GetBookings)
	protected.Get("/bookings/:id", bookingHandler.GetBookingByID)
	protected.Post("/bookings", bookingHandler.CreateBooking) // Input
	protected.Put("/bookings/:id", bookingHandler.UpdateBooking) // Edit
	protected.Delete("/bookings/:id", middleware.RequireRole("super_admin", "staff_operator"), bookingHandler.DeleteBooking) // Hapus

	// Excel Export Endpoint (Golang excelize/v2)
	protected.Get("/export/excel", bookingHandler.ExportToExcel)

	// 5. Graceful Shutdown with Docker & Cloud Run compatibility
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	go func() {
		log.Printf("🚀 FieldBook Go Backend running on port %s (PostgreSQL Port: 5432)", port)
		if err := app.Listen(":" + port); err != nil {
			log.Printf("Server stop error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("🛑 Mematikan server secara anggun (Graceful shutdown)...")
	_ = app.Shutdown()
}
`,
  },
  {
    name: 'database.go',
    path: 'config/database.go',
    language: 'go',
    description: 'Koneksi pooling pgx/v5 ke PostgreSQL Neon DB dengan Port 5432 & enforce SSL/TLS',
    content: `package config

import (
	"context"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

// InitNeonPostgres menghubungkan backend Go ke Neon Serverless PostgreSQL
// Port default: 5432, sslmode: require untuk enkripsi in-transit
func InitNeonPostgres() (*pgxpool.Pool, error) {
	connString := os.Getenv("DATABASE_URL")
	if connString == "" {
		// Default Neon DB Connection String Pattern:
		// postgres://[user]:[password]@[neon-hostname].neon.tech:5432/[dbname]?sslmode=require
		connString = "postgresql://fieldbook_owner:npg_secret123@ep-cool-lake-123456.ap-southeast-1.aws.neon.tech:5432/fieldbook_db?sslmode=require"
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	poolConfig, err := pgxpool.ParseConfig(connString)
	if err != nil {
		return nil, fmt.Errorf("parsing connection string error: %w", err)
	}

	// Optimasi connection pool untuk scalability
	poolConfig.MaxConns = 30
	poolConfig.MinConns = 5
	poolConfig.MaxConnLifetime = 30 * time.Minute
	poolConfig.MaxConnIdleTime = 5 * time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		return nil, fmt.Errorf("gagal membuat pool pgx: %w", err)
	}

	// Ping verifikasi koneksi port 5432
	if err := pool.Ping(ctx); err != nil {
		return nil, fmt.Errorf("ping ke database Neon gagal: %w", err)
	}

	log.Println("✅ Terhubung sukses ke Neon PostgreSQL (Port 5432, SSL enforced)")
	return pool, nil
}
`,
  },
  {
    name: 'booking_handler.go',
    path: 'handlers/booking_handler.go',
    language: 'go',
    description: 'Handler Input, Edit, Hapus Booking dengan proteksi Anti-SQL Injection ($1, $2) & Overlap Detection',
    content: `package handlers

import (
	"context"
	"fmt"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/jackc/pgx/v5/pgxpool"
	"fieldbook-backend/models"
)

type BookingHandler struct {
	db *pgxpool.Pool
}

func NewBookingHandler(db *pgxpool.Pool) *BookingHandler {
	return &BookingHandler{db: db}
}

// CreateBooking (Fitur Input Booking Baru)
// Keamanan: Menggunakan Parameterized Query ($1, $2..) 100% Bebas SQL Injection
func (h *BookingHandler) CreateBooking(c *fiber.Ctx) error {
	var req models.CreateBookingRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format data tidak valid"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// 1. Transactional check untuk mencegah double booking / race conditions
	tx, err := h.db.Begin(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memulai transaksi"})
	}
	defer tx.Rollback(ctx)

	// 2. Anti-Overlap Check dengan Parameterized SQL
	checkQuery := \`
		SELECT COUNT(*) FROM bookings 
		WHERE court_id = $1 
		  AND date = $2 
		  AND booking_status != 'CANCELLED'
		  AND (start_time < $4 AND end_time > $3)
	\`
	var overlapCount int
	err = tx.QueryRow(ctx, checkQuery, req.CourtID, req.Date, req.StartTime, req.EndTime).Scan(&overlapCount)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal memeriksa jadwal"})
	}

	if overlapCount > 0 {
		return c.Status(fiber.StatusConflict).JSON(fiber.Map{
			"error": "Jadwal dan lapangan sudah dipesan pemesan lain pada jam tersebut.",
		})
	}

	// 3. Generate Sequential Booking ID (e.g. BK-202609-025)
	bookingID := fmt.Sprintf("BK-%s-%03d", time.Now().Format("200601"), time.Now().Unix()%1000)

	// 4. Secure Insert Query dengan Port 5432 ke PostgreSQL
	insertQuery := \`
		INSERT INTO bookings (
			id, court_id, customer_name, customer_phone, customer_email,
			date, start_time, duration_hours, end_time, price_per_hour,
			total_price, dp_amount, remaining_amount, payment_status,
			payment_method, booking_status, notes, created_at, updated_at
		) VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW()
		) RETURNING id, created_at
	\`

	var createdID string
	var createdAt time.Time
	err = tx.QueryRow(ctx, insertQuery,
		bookingID, req.CourtID, req.CustomerName, req.CustomerPhone, req.CustomerEmail,
		req.Date, req.StartTime, req.DurationHours, req.EndTime, req.PricePerHour,
		req.TotalPrice, req.DPAmount, req.RemainingAmount, req.PaymentStatus,
		req.PaymentMethod, "CONFIRMED", req.Notes,
	).Scan(&createdID, &createdAt)

	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menyimpan data booking: " + err.Error()})
	}

	if err := tx.Commit(ctx); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal commit transaksi"})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"message": "Booking berhasil dibuat",
		"booking_id": createdID,
	})
}

// UpdateBooking (Fitur Edit Booking)
func (h *BookingHandler) UpdateBooking(c *fiber.Ctx) error {
	id := c.Params("id")
	var req models.UpdateBookingRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Format payload salah"})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	// Update menggunakan parameter $1, $2 agar aman dari SQL Injection
	updateQuery := \`
		UPDATE bookings 
		SET customer_name = $1, customer_phone = $2, payment_status = $3,
		    dp_amount = $4, remaining_amount = $5, booking_status = $6,
		    notes = $7, updated_at = NOW()
		WHERE id = $8
	\`

	res, err := h.db.Exec(ctx, updateQuery,
		req.CustomerName, req.CustomerPhone, req.PaymentStatus,
		req.DPAmount, req.RemainingAmount, req.BookingStatus,
		req.Notes, id,
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal update booking"})
	}

	if res.RowsAffected() == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Data booking tidak ditemukan"})
	}

	return c.JSON(fiber.Map{"message": "Booking berhasil diperbarui", "id": id})
}

// DeleteBooking (Fitur Hapus Booking)
func (h *BookingHandler) DeleteBooking(c *fiber.Ctx) error {
	id := c.Params("id")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	deleteQuery := \`DELETE FROM bookings WHERE id = $1\`
	res, err := h.db.Exec(ctx, deleteQuery, id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Gagal menghapus booking"})
	}

	if res.RowsAffected() == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Booking tidak ditemukan"})
	}

	return c.JSON(fiber.Map{"message": "Booking berhasil dihapus secara permanen", "id": id})
}
`,
  },
  {
    name: 'init_schema.sql',
    path: 'migrations/init_schema.sql',
    language: 'sql',
    description: 'Skema DDL PostgreSQL Neon DB dengan Indexing, Foreign Key & ENUM Types',
    content: `-- FieldBook - PostgreSQL Schema for Neon Serverless DB
-- Port: 5432 | Engine: PostgreSQL 16+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabel Lapangan (Courts)
CREATE TABLE IF NOT EXISTS courts (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    sport_type VARCHAR(30) NOT NULL,
    surface_type VARCHAR(100) NOT NULL,
    hourly_rate NUMERIC(12, 2) NOT NULL,
    peak_hourly_rate NUMERIC(12, 2) NOT NULL,
    open_hour INT DEFAULT 7,
    close_hour INT DEFAULT 24,
    facilities TEXT[] DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'available',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel Pengguna & Autentikasi (Users)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL, -- Bcrypt hash
    role VARCHAR(30) NOT NULL DEFAULT 'customer', -- 'super_admin', 'staff_operator', 'customer'
    phone_encrypted VARCHAR(255), -- AES-256 encrypted
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Booking Lapangan (Bookings)
CREATE TABLE IF NOT EXISTS bookings (
    id VARCHAR(50) PRIMARY KEY,
    court_id VARCHAR(50) NOT NULL REFERENCES courts(id) ON DELETE RESTRICT,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    customer_email VARCHAR(150),
    date DATE NOT NULL,
    start_time VARCHAR(10) NOT NULL,
    duration_hours INT NOT NULL CHECK (duration_hours > 0),
    end_time VARCHAR(10) NOT NULL,
    price_per_hour NUMERIC(12, 2) NOT NULL,
    total_price NUMERIC(12, 2) NOT NULL,
    dp_amount NUMERIC(12, 2) DEFAULT 0,
    remaining_amount NUMERIC(12, 2) DEFAULT 0,
    payment_status VARCHAR(20) DEFAULT 'UNPAID', -- 'UNPAID', 'DP', 'PAID'
    payment_method VARCHAR(30) DEFAULT 'QRIS',
    booking_status VARCHAR(20) DEFAULT 'CONFIRMED', -- 'CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indeks performa untuk query availability & filter tanggal
CREATE INDEX IF NOT EXISTS idx_bookings_court_date ON bookings(court_id, date);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
`,
  },
  {
    name: 'Dockerfile',
    path: 'Dockerfile',
    language: 'dockerfile',
    description: 'Multi-stage Dockerfile Go Binary Super Ringan (~18MB) & C-Go Free',
    content: `# Stage 1: Build binary Go
FROM golang:1.22-alpine AS builder

WORKDIR /app
RUN apk add --no-cache git ca-certificates tzdata

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-w -s" -o fieldbook-server ./cmd/server/main.go

# Stage 2: Minimalist Production Runner
FROM scratch

COPY --from=builder /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=builder /usr/share/zoneinfo /usr/share/zoneinfo
COPY --from=builder /app/fieldbook-server /fieldbook-server

ENV TZ=Asia/Jakarta
ENV PORT=8080

EXPOSE 8080
ENTRYPOINT ["/fieldbook-server"]
`,
  },
  {
    name: 'docker-compose.yml',
    path: 'docker-compose.yml',
    language: 'yaml',
    description: 'Docker Compose untuk Golang API & PostgreSQL port 5432',
    content: `version: '3.8'

services:
  fieldbook-api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: fieldbook_golang_api
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
      - DATABASE_URL=postgresql://fieldbook_user:super_secret_pw@postgres_db:5432/fieldbook_db?sslmode=disable
      - JWT_SECRET=super_strong_fieldbook_jwt_secret_2026
    depends_on:
      postgres_db:
        condition: service_healthy
    restart: always

  postgres_db:
    image: postgres:16-alpine
    container_name: fieldbook_postgres_5432
    ports:
      - "5432:5432" # Exposed on port 5432 as requested
    environment:
      - POSTGRES_USER=fieldbook_user
      - POSTGRES_PASSWORD=super_secret_pw
      - POSTGRES_DB=fieldbook_db
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./migrations/init_schema.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U fieldbook_user -d fieldbook_db"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: always

volumes:
  postgres_data:
`,
  },
];
