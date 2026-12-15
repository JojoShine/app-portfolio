CREATE TABLE "catalog_images" (
  "app" VARCHAR(40) NOT NULL,
  "slot" VARCHAR(64) NOT NULL,
  "object_key" VARCHAR(500) NOT NULL,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "catalog_images_pkey" PRIMARY KEY ("app", "slot")
);

COMMENT ON TABLE "catalog_images" IS '独立应用可公开展示的业务配图配置';
COMMENT ON COLUMN "catalog_images"."app" IS '所属应用标识';
COMMENT ON COLUMN "catalog_images"."slot" IS '图片用途和业务编号';
COMMENT ON COLUMN "catalog_images"."object_key" IS '该应用私有 OSS 配图目录中的对象路径';
COMMENT ON COLUMN "catalog_images"."updated_at" IS '最近配置时间';
