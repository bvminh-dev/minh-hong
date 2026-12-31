import dns from "node:dns";
import { MongoClient, ObjectId } from "mongodb";

// Một số máy Windows cấu hình DNS khiến Node không tra được địa chỉ mongodb+srv.
if (process.env.DNS_SERVERS) {
  const servers = process.env.DNS_SERVERS.split(",");
  dns.setServers(servers);
  dns.promises.setServers(servers);
}

// Giữ một kết nối dùng lại giữa các request.
export async function entries() {
  if (!process.env.MONGODB_URI) throw new Error("Thiếu MONGODB_URI");
  if (!globalThis._mongo) {
    globalThis._mongo = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
      .connect()
      .catch((err) => {
        globalThis._mongo = null;
        throw err;
      });
  }
  return (await globalThis._mongo).db().collection("entries");
}

export { ObjectId };
