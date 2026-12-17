CREATE TABLE "mahjong_welcome_coupons" (
  "userId" VARCHAR(255) PRIMARY KEY,
  "claimedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "mahjong_bookings" ADD COLUMN "discount" INTEGER NOT NULL DEFAULT 0 CHECK ("discount" >= 0);
-- 取消后保留历史金额，同时允许在另一间房重新使用新人券。
CREATE UNIQUE INDEX "mahjong_welcome_redemption" ON "mahjong_bookings" ("userId")
  WHERE "discount" > 0 AND "cancelledAt" IS NULL;
COMMENT ON TABLE "mahjong_welcome_coupons" IS '雀喜新人券领取记录';
COMMENT ON COLUMN "mahjong_welcome_coupons"."userId" IS '领取人';
COMMENT ON COLUMN "mahjong_welcome_coupons"."claimedAt" IS '领取时间';
COMMENT ON COLUMN "mahjong_bookings"."discount" IS '下单时新人券抵扣金额（元）';
