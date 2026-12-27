const MAX_TOKENS = 8;
const MAX_TOKEN_LENGTH = 40;

// "  Sơn  Tùng!! "  ->  "sơn:* & tùng:*"
// Trả null nếu không còn token nào (ví dụ chỉ gồm dấu chấm than)
export function buildTsQuery(input: string): string | null {
  const tokens = input
    .normalize('NFC') // chữ có dấu dạng tổ hợp (a + dấu rời) đưa về dạng một ký tự, để \p{L} nhận đúng
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u) // mọi thứ không phải chữ/số đều là dấu phân cách
    .filter(Boolean)
    .slice(0, MAX_TOKENS) // chặn câu truy vấn quá dài
    .map((t) => t.slice(0, MAX_TOKEN_LENGTH));

  if (tokens.length === 0) return null;
  // Token chỉ chứa chữ và số nên không thể chứa toán tử của tsquery (& | ! ( ) :).
  // ":*" là khớp tiền tố, để gõ dở từ vẫn tìm ra.
  return tokens.map((t) => `${t}:*`).join(' & ');
}

// Prisma `where: { id: { in: ids } }` KHÔNG giữ thứ tự của `ids`.
// Hàm này xếp các bản ghi lại đúng thứ tự xếp hạng (dùng Map nên O(n)).
export function orderByIds<T extends { id: string }>(ids: string[], items: T[]): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}