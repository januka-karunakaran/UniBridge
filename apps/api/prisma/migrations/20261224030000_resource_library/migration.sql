-- CreateEnum
CREATE TYPE "ResourceVisibility" AS ENUM ('PRIVATE', 'MODULE', 'LINK_RESTRICTED');

-- CreateTable
CREATE TABLE "module_resources" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "owner_id" UUID NOT NULL,
    "module_id" UUID NOT NULL,
    "asset_id" UUID,
    "title" VARCHAR(200) NOT NULL,
    "kind" VARCHAR(40) NOT NULL,
    "visibility" "ResourceVisibility" NOT NULL DEFAULT 'PRIVATE',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "module_resources_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "module_resources_module_id_visibility_idx" ON "module_resources"("module_id", "visibility");

-- CreateIndex
CREATE INDEX "module_resources_owner_id_idx" ON "module_resources"("owner_id");
