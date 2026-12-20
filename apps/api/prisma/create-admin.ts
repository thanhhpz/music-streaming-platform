import 'dotenv/config';
import * as argon2 from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const [email, username, password] = process.argv.slice(2);
  if (!email || !username || !password) {
    console.error('Cách dùng: pnpm create-admin <email> <username> <password>');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Mat khau phai toi thieu 8 ky tu a');
    process.exit(1);
  }

  const passwordHash = await argon2.hash(password);
  // Đã có email này thì nâng lên ADMIN và đặt lại mật khẩu; chưa có thì tạo mới
  const user = await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN', passwordHash },
    create: { email, username, passwordHash, role: 'ADMIN' },
  });
  console.log(`Da tao/cap nhat tai khoan admin: ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());