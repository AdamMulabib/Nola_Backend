-- CreateTable
CREATE TABLE "vocabulary_drawers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vocabulary_drawers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vocabulary_drawer_items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "drawer_id" UUID NOT NULL,
    "vocabulary_id" UUID NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vocabulary_drawer_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vocabulary_drawers_user_name_unique" ON "vocabulary_drawers"("user_id", "name");

-- CreateIndex
CREATE INDEX "vocabulary_drawer_items_vocabulary_id_idx" ON "vocabulary_drawer_items"("vocabulary_id");

-- CreateIndex
CREATE UNIQUE INDEX "vocabulary_drawer_items_unique" ON "vocabulary_drawer_items"("drawer_id", "vocabulary_id");

-- AddForeignKey
ALTER TABLE "vocabulary_drawers" ADD CONSTRAINT "fk_vocabulary_drawers_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocabulary_drawer_items" ADD CONSTRAINT "fk_vocabulary_drawer_items_drawer" FOREIGN KEY ("drawer_id") REFERENCES "vocabulary_drawers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vocabulary_drawer_items" ADD CONSTRAINT "fk_vocabulary_drawer_items_word" FOREIGN KEY ("vocabulary_id") REFERENCES "vocabulary_words"("id") ON DELETE CASCADE ON UPDATE CASCADE;
