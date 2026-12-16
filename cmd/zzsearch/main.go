package main

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"uuid"

	"github.com/tahminator/cal/internal/domain"
	"github.com/tahminator/cal/internal/repository/postgres"
	"github.com/tahminator/cal/internal/service"
)

func main() {
	ctx := context.Background()
	pool, _ := pgxpool.New(ctx, "postgres://postgres@/cal?host=/tmp/pg&port=5433")
	repo := postgres.NewEventRepository(pool)
	uid := uuid.MustParse("00000000-0000-7000-8000-000000000001")
	for _, q := range []string{"", "standup"} {
		for _, past := range []bool{false, true} {
			items, err := repo.Search(ctx, uid, domain.EventSearchQuery{Search: service.ParseEventSearch(q), Past: past, Now: time.Now(), Limit: 26})
			fmt.Printf("%q past=%v n=%d err=%v\n", q, past, len(items), err)
			if len(items) > 25 {
				last := items[24]
				c := domain.EventCursor{Start: last.Start, ID: last.ID}
				items2, err := repo.Search(ctx, uid, domain.EventSearchQuery{Search: service.ParseEventSearch(q), Past: past, Now: time.Now(), Limit: 26, Cursor: &c})
				fmt.Printf("  page2 n=%d err=%v\n", len(items2), err)
			}
		}
	}
}
