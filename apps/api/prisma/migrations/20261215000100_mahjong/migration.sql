CREATE TABLE "mahjong_bookings" (
  "id" UUID PRIMARY KEY,
  "userId" VARCHAR(255) NOT NULL,
  "roomId" INTEGER NOT NULL,
  "rate" INTEGER NOT NULL CHECK ("rate" > 0),
  "startsAt" TIMESTAMPTZ(3) NOT NULL,
  "endsAt" TIMESTAMPTZ(3) NOT NULL,
  "cancelledAt" TIMESTAMPTZ(3),
  "openedAt" TIMESTAMPTZ(3),
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ("endsAt" > "startsAt")
);
CREATE INDEX "mahjong_bookings_userId_createdAt_idx" ON "mahjong_bookings" ("userId", "createdAt");
CREATE INDEX "mahjong_bookings_roomId_endsAt_idx" ON "mahjong_bookings" ("roomId", "endsAt");
COMMENT ON TABLE "mahjong_bookings" IS '雀喜包间预约';
COMMENT ON COLUMN "mahjong_bookings"."id" IS '预约编号';
COMMENT ON COLUMN "mahjong_bookings"."userId" IS '预约人';
COMMENT ON COLUMN "mahjong_bookings"."roomId" IS '跨门店唯一房间编号';
COMMENT ON COLUMN "mahjong_bookings"."rate" IS '下单时每小时单价（元）';
COMMENT ON COLUMN "mahjong_bookings"."startsAt" IS '入场时间';
COMMENT ON COLUMN "mahjong_bookings"."endsAt" IS '离场时间（含续时）';
COMMENT ON COLUMN "mahjong_bookings"."cancelledAt" IS '取消时间';
COMMENT ON COLUMN "mahjong_bookings"."openedAt" IS '最近模拟开门时间';
COMMENT ON COLUMN "mahjong_bookings"."createdAt" IS '下单时间';
