package middleware

import (
	"github.com/gofiber/fiber/v3"
	"latihan-fiber-api/internal/config"
)

// KunciApi adalah middleware yang memeriksa keberadaan dan kebenaran
// header "X-Api-Key". Jika nilainya tidak cocok dengan konfigurasi
// (API_KEY pada berkas .env), permintaan ditolak dengan status 401.
//
// Registrasi: app.Use(middleware.KunciApi())
func KunciApi() fiber.Handler {
	return func(c fiber.Ctx) error {
		konf := config.Muat()
		kiriman := c.Get("X-Api-Key")
		if konf.KunciApi == "" || kiriman != konf.KunciApi {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"sukses": false,
				"pesan":  "Kunci API tidak sah atau tidak ditemukan",
			})
		}
		return c.Next()
	}
}
