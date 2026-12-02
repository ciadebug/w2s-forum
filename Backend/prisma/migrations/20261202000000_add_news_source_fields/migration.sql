-- AlterTable
ALTER TABLE "news" ADD COLUMN     "external_id" VARCHAR(255),
ADD COLUMN     "source" VARCHAR(100);

-- CreateIndex
CREATE UNIQUE INDEX "news_source_external_id_key" ON "news"("source", "external_id");

