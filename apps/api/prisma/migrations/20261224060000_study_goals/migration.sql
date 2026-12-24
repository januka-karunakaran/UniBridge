-- CreateTable
CREATE TABLE "study_goals" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "module_id" UUID,
    "title" VARCHAR(200) NOT NULL,
    "target_hours" INTEGER NOT NULL DEFAULT 2,
    "due_at" TIMESTAMPTZ(6),
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "study_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "study_goals_user_id_idx" ON "study_goals"("user_id");
