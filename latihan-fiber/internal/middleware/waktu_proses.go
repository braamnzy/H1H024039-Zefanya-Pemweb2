package middleware

import (
	"strconv"
	"time"

	"github.com/gofiber/fiber/v3"
)

// WaktuProses adalah middleware yang mengukur durasi pemrosesan
// permintaan dan menuliskannya ke header respons X-Waktu-Proses-Ms.
func WaktuProses() fiber.Handler {
	return func(c fiber.Ctx) error {
		mulai := time.Now()
		err := c.Next()
		durasi := time.Since(mulai)
		c.Set("X-Waktu-Proses-Ms", strconv.FormatInt(durasi.Milliseconds(), 10))
		return err
	}
}
