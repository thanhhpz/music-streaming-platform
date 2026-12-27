-- AlterTable
ALTER TABLE "Album" ALTER COLUMN "searchVector" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Artist" ALTER COLUMN "searchVector" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Song" ALTER COLUMN "searchVector" DROP DEFAULT;
