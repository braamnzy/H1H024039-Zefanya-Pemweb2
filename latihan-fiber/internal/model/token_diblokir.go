package model

import "time"

type TokenDiblokir struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	Token       string    `gorm:"type:text;not null" json:"-"`
	HashToken   string    `gorm:"size:64;uniqueIndex" json:"-"`
	Kedaluwarsa time.Time `gorm:"index" json:"kedaluwarsa"`
	CreatedAt   time.Time `json:"dibuat_pada"`
}