-- CreateTable
CREATE TABLE "toefl_tests" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT,
    "duration_minutes" INTEGER NOT NULL DEFAULT 60,
    "passing_score" DECIMAL(5,2) NOT NULL DEFAULT 70,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "toefl_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "toefl_questions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "test_id" UUID NOT NULL,
    "question_text" TEXT NOT NULL,
    "option_a" TEXT NOT NULL,
    "option_b" TEXT NOT NULL,
    "option_c" TEXT NOT NULL,
    "option_d" TEXT NOT NULL,
    "correct_option" VARCHAR(1) NOT NULL,
    "explanation" TEXT,
    "question_order" SMALLINT NOT NULL,
    "points" DECIMAL(5,2) NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "toefl_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "toefl_attempts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "test_id" UUID NOT NULL,
    "attempt_number" SMALLINT NOT NULL DEFAULT 1,
    "score" DECIMAL(5,2),
    "total_questions" INTEGER NOT NULL DEFAULT 0,
    "correct_answers" INTEGER NOT NULL DEFAULT 0,
    "wrong_answers" INTEGER NOT NULL DEFAULT 0,
    "status" VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
    "started_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(6),
    "completed_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "toefl_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "toefl_attempt_answers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "attempt_id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "user_answer" VARCHAR(1),
    "is_correct" BOOLEAN,
    "points_earned" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "answered_at" TIMESTAMP(6),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "toefl_attempt_answers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "toefl_questions_test_id_idx" ON "toefl_questions"("test_id");

-- CreateIndex
CREATE UNIQUE INDEX "toefl_questions_unique_order" ON "toefl_questions"("test_id", "question_order");

-- CreateIndex
CREATE INDEX "toefl_attempts_test_id_idx" ON "toefl_attempts"("test_id");

-- CreateIndex
CREATE INDEX "toefl_attempts_user_id_started_at_idx" ON "toefl_attempts"("user_id", "started_at");

-- CreateIndex
CREATE UNIQUE INDEX "toefl_attempts_unique_number" ON "toefl_attempts"("user_id", "test_id", "attempt_number");

-- CreateIndex
CREATE INDEX "toefl_attempt_answers_question_id_idx" ON "toefl_attempt_answers"("question_id");

-- CreateIndex
CREATE UNIQUE INDEX "toefl_attempt_answers_unique" ON "toefl_attempt_answers"("attempt_id", "question_id");

-- AddForeignKey
ALTER TABLE "toefl_questions" ADD CONSTRAINT "fk_toefl_questions_test" FOREIGN KEY ("test_id") REFERENCES "toefl_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "toefl_attempts" ADD CONSTRAINT "fk_toefl_attempts_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "toefl_attempts" ADD CONSTRAINT "fk_toefl_attempts_test" FOREIGN KEY ("test_id") REFERENCES "toefl_tests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "toefl_attempt_answers" ADD CONSTRAINT "fk_toefl_answers_attempt" FOREIGN KEY ("attempt_id") REFERENCES "toefl_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "toefl_attempt_answers" ADD CONSTRAINT "fk_toefl_answers_question" FOREIGN KEY ("question_id") REFERENCES "toefl_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
