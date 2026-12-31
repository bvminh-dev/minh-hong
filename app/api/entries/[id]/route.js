import { UTApi } from "uploadthing/server";
import { entries, ObjectId } from "@/lib/db";
import { isAdmin, fail } from "@/lib/server";

export async function DELETE(req, { params }) {
  if (!isAdmin(req)) return fail("Sai mã quản lý", 401);
  const { id } = await params;
  if (!ObjectId.isValid(id)) return fail("Mã không hợp lệ");

  try {
    const col = await entries();
    const doc = await col.findOne({ _id: new ObjectId(id) });
    if (!doc) return fail("Không tìm thấy", 404);
    if (doc.key) await new UTApi().deleteFiles(doc.key);
    await col.deleteOne({ _id: doc._id });
    return Response.json({ ok: true });
  } catch (err) {
    console.error(err);
    return fail("Chưa xóa được", 500);
  }
}
