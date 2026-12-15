CREATE TABLE "home_service_orders" (
  "id" UUID PRIMARY KEY,
  "userId" VARCHAR(255) NOT NULL,
  "workerId" INTEGER NOT NULL,
  "serviceId" INTEGER NOT NULL,
  "startsAt" TIMESTAMPTZ(3) NOT NULL,
  "endsAt" TIMESTAMPTZ(3) NOT NULL,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "status" VARCHAR(20) NOT NULL,
  "quantity" INTEGER NOT NULL,
  "price" INTEGER NOT NULL,
  "coupon" INTEGER,
  "discount" INTEGER NOT NULL DEFAULT 0,
  "extra" INTEGER NOT NULL DEFAULT 0,
  "payment" VARCHAR(20),
  "details" JSONB NOT NULL,
  "review" JSONB,
  "claim" JSONB,
  "startedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ("startsAt" < "endsAt" AND "price" > 0 AND "quantity" > 0)
);
CREATE INDEX "home_service_orders_userId_createdAt_idx" ON "home_service_orders" ("userId", "createdAt");
CREATE INDEX "home_service_orders_workerId_endsAt_idx" ON "home_service_orders" ("workerId", "endsAt");
COMMENT ON TABLE "home_service_orders" IS '橙邻到家预约订单';
COMMENT ON COLUMN "home_service_orders"."id" IS '订单编号';
COMMENT ON COLUMN "home_service_orders"."userId" IS '预约账户';
COMMENT ON COLUMN "home_service_orders"."workerId" IS '服务人员编号';
COMMENT ON COLUMN "home_service_orders"."serviceId" IS '服务项目';
COMMENT ON COLUMN "home_service_orders"."startsAt" IS '预约开始时间';
COMMENT ON COLUMN "home_service_orders"."endsAt" IS '预约结束时间';
COMMENT ON COLUMN "home_service_orders"."expiresAt" IS '支付截止时间';
COMMENT ON COLUMN "home_service_orders"."status" IS '订单状态';
COMMENT ON COLUMN "home_service_orders"."quantity" IS '数量';
COMMENT ON COLUMN "home_service_orders"."price" IS '单价（元）';
COMMENT ON COLUMN "home_service_orders"."coupon" IS '优惠券编号';
COMMENT ON COLUMN "home_service_orders"."discount" IS '优惠（元）';
COMMENT ON COLUMN "home_service_orders"."extra" IS '加时费（元）';
COMMENT ON COLUMN "home_service_orders"."payment" IS '模拟支付渠道';
COMMENT ON COLUMN "home_service_orders"."details" IS '服务信息快照';
COMMENT ON COLUMN "home_service_orders"."review" IS '服务评价';
COMMENT ON COLUMN "home_service_orders"."claim" IS '售后申请';
COMMENT ON COLUMN "home_service_orders"."startedAt" IS '实际服务开始时间';
COMMENT ON COLUMN "home_service_orders"."createdAt" IS '创建时间';
