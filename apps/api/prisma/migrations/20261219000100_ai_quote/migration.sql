CREATE TABLE "quote_versions" (
  "project" UUID NOT NULL,
  "version" INTEGER NOT NULL CHECK ("version" > 0),
  "owner" VARCHAR(64) NOT NULL,
  "snapshot" JSONB NOT NULL,
  "reason" VARCHAR(160) NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "archivedAt" TIMESTAMPTZ(3),
  PRIMARY KEY ("project", "version")
);
CREATE INDEX "quote_versions_owner_createdAt_idx" ON "quote_versions" ("owner", "createdAt");
CREATE TABLE "quote_shares" (
  "id" UUID PRIMARY KEY,
  "project" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "protected" BOOLEAN NOT NULL,
  "download" BOOLEAN NOT NULL,
  "feedback" BOOLEAN NOT NULL,
  "expiresAt" TIMESTAMPTZ(3) NOT NULL,
  "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "disabledAt" TIMESTAMPTZ(3),
  "confirmedAt" TIMESTAMPTZ(3),
  "events" JSONB[] NOT NULL DEFAULT ARRAY[]::JSONB[],
  FOREIGN KEY ("project", "version") REFERENCES "quote_versions" ("project", "version") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "quote_shares_project_version_idx" ON "quote_shares" ("project", "version");
COMMENT ON TABLE "quote_versions" IS '智能报价版本';
COMMENT ON COLUMN "quote_versions"."project" IS '项目编号';
COMMENT ON COLUMN "quote_versions"."version" IS '修订版本号';
COMMENT ON COLUMN "quote_versions"."owner" IS '报价方独立工作区标识';
COMMENT ON COLUMN "quote_versions"."snapshot" IS '对外报价明细与条款快照，金额单位分';
COMMENT ON COLUMN "quote_versions"."reason" IS '内部版本说明';
COMMENT ON COLUMN "quote_versions"."createdAt" IS '生成时间';
COMMENT ON COLUMN "quote_versions"."archivedAt" IS '归档时间';
COMMENT ON TABLE "quote_shares" IS '报价分享链接';
COMMENT ON COLUMN "quote_shares"."id" IS '分享标识';
COMMENT ON COLUMN "quote_shares"."project" IS '项目编号';
COMMENT ON COLUMN "quote_shares"."version" IS '固定版本号';
COMMENT ON COLUMN "quote_shares"."protected" IS '是否启用访问码';
COMMENT ON COLUMN "quote_shares"."download" IS '允许下载长图';
COMMENT ON COLUMN "quote_shares"."feedback" IS '允许反馈意见';
COMMENT ON COLUMN "quote_shares"."expiresAt" IS '截止时间';
COMMENT ON COLUMN "quote_shares"."createdAt" IS '创建时间';
COMMENT ON COLUMN "quote_shares"."disabledAt" IS '停用时间';
COMMENT ON COLUMN "quote_shares"."confirmedAt" IS '客户确认时间';
COMMENT ON COLUMN "quote_shares"."events" IS '查看与反馈记录';
