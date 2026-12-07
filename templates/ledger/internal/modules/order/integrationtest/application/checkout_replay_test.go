package application_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/dujiao-next/internal/app/container"
	orderbootstrap "github.com/dujiao-next/internal/bootstrap/order"
	productstore "github.com/dujiao-next/internal/modules/catalog/product/store/gormstore"
	orderdomain "github.com/dujiao-next/internal/modules/order/domain"
	orderstore "github.com/dujiao-next/internal/modules/order/infrastructure/gormstore"
	paymentapp "github.com/dujiao-next/internal/modules/payment/application"
	paymentdomain "github.com/dujiao-next/internal/modules/payment/domain"
	paymentstore "github.com/dujiao-next/internal/modules/payment/infrastructure/gormstore"
	walletapp "github.com/dujiao-next/internal/modules/wallet/application"
	walletdomain "github.com/dujiao-next/internal/modules/wallet/domain"
	walletstore "github.com/dujiao-next/internal/modules/wallet/infrastructure/gormstore"
	"github.com/dujiao-next/internal/shared/money"
	"github.com/gin-gonic/gin"
	"github.com/shopspring/decimal"
	"github.com/stretchr/testify/require"
)

func TestMemberWalletCheckoutReplay(t *testing.T) {
	f := newCouponLimitRaceFixture(t, "checkout-replay", 20, 20)
	db := f.db
	require.NoError(t, db.AutoMigrate(&walletdomain.Account{}, &walletdomain.Transaction{}, &paymentdomain.Payment{}, &paymentdomain.PaymentChannel{}))
	user := f.users[0].ID
	require.NoError(t, db.Create(&walletdomain.Account{UserID: user, Balance: money.FromDecimal(decimal.NewFromInt(300))}).Error)
	wallets := walletstore.New(db)
	const secret = "test-guest-credential-secret-with-32-bytes"
	orders := f.service(f.couponRepo, f.usageRepo)
	payments := paymentapp.NewPaymentService(paymentapp.PaymentServiceOptions{
		OrderStore: orderstore.New(db, secret), ProductRepo: productstore.NewProductStore(db),
		ProductSKURepo: productstore.NewSKUStore(db), PaymentStore: paymentstore.New(db, secret),
		ChannelStore: paymentstore.NewChannelStore(db), WalletRepo: wallets,
		WalletService: walletapp.NewService(walletapp.Options{Repository: wallets, Transactions: wallets}),
	})
	handler := orderbootstrap.New(&container.Container{OrderService: orders, PaymentService: payments}).Create
	router := gin.New()
	router.POST("/checkout", func(c *gin.Context) { c.Set("user_id", user); handler.CreateOrderAndPay(c) })
	submit := func(key string) *httptest.ResponseRecorder {
		body := fmt.Sprintf(`{"items":[{"product_id":%d,"sku_id":%d,"quantity":1}],"use_balance":true,"checkout_id":"%s"}`, f.product.ID, f.sku.ID, key)
		req := httptest.NewRequest(http.MethodPost, "/checkout", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		rec := httptest.NewRecorder()
		router.ServeHTTP(rec, req)
		return rec
	}
	orderNo := func(rec *httptest.ResponseRecorder) string {
		t.Helper()
		var result struct {
			Code int `json:"status_code"`
			Data struct {
				OrderNo      string `json:"order_no"`
				PaymentError string `json:"payment_error"`
			} `json:"data"`
		}
		require.Equal(t, 200, rec.Code)
		require.NoError(t, json.Unmarshal(rec.Body.Bytes(), &result))
		require.Zero(t, result.Code, rec.Body.String())
		require.Empty(t, result.Data.PaymentError)
		require.NotEmpty(t, result.Data.OrderNo)
		return result.Data.OrderNo
	}
	const key = "12345678123456781234567812345678"
	const clicks = 8
	results := make(chan *httptest.ResponseRecorder, clicks)
	start := make(chan struct{})
	for range clicks {
		go func() { <-start; results <- submit(key) }()
	}
	close(start)
	first := orderNo(<-results)
	for i := 1; i < clicks; i++ {
		require.Equal(t, first, orderNo(<-results))
	}
	require.Equal(t, first, orderNo(submit(key))) // retry after the successful response was lost
	check := func(count int64, balance int64) {
		t.Helper()
		var n int64
		require.NoError(t, db.Model(&orderdomain.Order{}).Where("parent_id IS NULL").Count(&n).Error)
		require.Equal(t, count, n)
		require.NoError(t, db.Model(&paymentdomain.Payment{}).Count(&n).Error)
		require.Equal(t, count, n)
		require.NoError(t, db.Model(&walletdomain.Transaction{}).Where("user_id = ?", user).Count(&n).Error)
		require.Equal(t, count, n)
		var account walletdomain.Account
		require.NoError(t, db.Where("user_id = ?", user).First(&account).Error)
		require.True(t, account.Balance.Decimal.Equal(decimal.NewFromInt(balance)), account.Balance)
	}
	check(1, 200)
	require.NotEqual(t, first, orderNo(submit("22345678123456781234567812345678")))
	check(2, 100)
}
