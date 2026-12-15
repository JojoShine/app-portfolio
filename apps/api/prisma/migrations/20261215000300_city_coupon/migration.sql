UPDATE "apps" SET "name" = '消费券-专项场景', "updated_at" = CURRENT_TIMESTAMP WHERE "path" = '/coupon' AND "name" = '消费券';
CREATE TABLE "city_coupons" (
  "id" UUID PRIMARY KEY,
  "owner" VARCHAR(64) NOT NULL,
  "kind" INTEGER NOT NULL,
  "day" DATE NOT NULL,
  "batch" TIMESTAMPTZ(3) NOT NULL,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "claimedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "usedAt" TIMESTAMPTZ(3),
  "shop" INTEGER,
  "amount" INTEGER,
  CHECK ("expiresAt" > "claimedAt" AND ("amount" IS NULL OR "amount" > 0))
);
CREATE UNIQUE INDEX "city_coupons_owner_day_kind_key" ON "city_coupons" ("owner", "day", "kind");
CREATE INDEX "city_coupons_batch_kind_idx" ON "city_coupons" ("batch", "kind");
COMMENT ON TABLE "city_coupons" IS '城市通用消费券体验记录';
COMMENT ON COLUMN "city_coupons"."id" IS '领券编号';
COMMENT ON COLUMN "city_coupons"."owner" IS '所属账户标识摘要';
COMMENT ON COLUMN "city_coupons"."kind" IS '券种编号';
COMMENT ON COLUMN "city_coupons"."day" IS '领取日（北京时间）';
COMMENT ON COLUMN "city_coupons"."batch" IS '场次开始时间';
COMMENT ON COLUMN "city_coupons"."expiresAt" IS '失效时间';
COMMENT ON COLUMN "city_coupons"."claimedAt" IS '领取时间';
COMMENT ON COLUMN "city_coupons"."usedAt" IS '模拟核销时间';
COMMENT ON COLUMN "city_coupons"."shop" IS '模拟商户编号';
COMMENT ON COLUMN "city_coupons"."amount" IS '模拟消费金额（分）';
