// server/server.js
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb"); // Đã thêm ObjectId

const app = express();
const PORT = 3000;
const path = require("path");
const fs = require("fs");
const multer = require("multer");

// Cấu hình Middleware
app.use(cors());
app.use(express.json());

// Thiết lập thư mục lưu ảnh nếu chưa tồn tại
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Cấu hình multer để nhận file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});
const upload = multer({ storage });

// Serve static files từ folder uploads
app.use("/uploads", express.static(uploadsDir));

// Thông tin kết nối MongoDB (Thay thế bằng URI của bạn)
const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
let db;

// Hàm kết nối CSDL
async function connectToDatabase() {
  try {
    await client.connect();
    db = client.db("QuanLyThuVien");
    console.log("Kết nối MongoDB thành công!");
  } catch (e) {
    console.error("Lỗi kết nối MongoDB:", e);
    process.exit(1);
  }
}

// =======================================================
//                   API CHUNG
// =======================================================

// API 1: Đăng nhập Admin
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;

  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    const nhanvien = await db.collection("NhanVien").findOne({
      MSNV: username,
      Password: password,
    });

    if (nhanvien) {
      res.json({
        success: true,
        message: "Đăng nhập thành công!",
        user: { hoTen: nhanvien.HoTenNV, chucVu: nhanvien.Chucvu },
      });
    } else {
      res
        .status(401)
        .json({ success: false, message: "Sai tên đăng nhập hoặc mật khẩu." });
    }
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(500).json({ success: false, message: "Lỗi server." });
  }
});
// API MỚI: Đăng ký Tài khoản Quản trị viên (Admin Register)
// API này cho phép tạo tài khoản quản trị viên/nhân viên mới
app.post("/api/admin/register", async (req, res) => {
  const { MSNV, Password, HoTenNV, Email, Chucvu } = req.body;

  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  // 1. Kiểm tra dữ liệu bắt buộc
  if (!MSNV || !Password) {
    return res
      .status(400)
      .json({ success: false, message: "Thiếu MSNV hoặc Mật khẩu." });
  }

  try {
    // 2. Kiểm tra MSNV (Mã số nhân viên) đã tồn tại chưa
    const existingNhanVien = await db
      .collection("NhanVien")
      .findOne({ MSNV: MSNV });
    if (existingNhanVien) {
      return res.status(409).json({
        success: false,
        message: "MSNV (Tên đăng nhập Admin) đã tồn tại.",
      });
    }

    // 3. Thêm tài khoản Admin mới vào collection "NhanVien"
    const newNhanVien = {
      MSNV: MSNV,
      Password: Password, // LƯU Ý: Nên được mã hóa trong thực tế
      HoTenNV: HoTenNV || "Nhân Viên Mới",
      Email: Email || "",
      Chucvu: Chucvu || "Quản trị viên", // Gán chức vụ mặc định
      NgayTao: new Date(),
    };

    const result = await db.collection("NhanVien").insertOne(newNhanVien);

    res.status(201).json({
      success: true,
      message: "Tạo tài khoản Admin thành công!",
      maNhanVien: result.insertedId,
    });
  } catch (error) {
    console.error("Lỗi khi đăng ký Admin:", error);
    res
      .status(500)
      .json({ success: false, message: "Lỗi server khi đăng ký Admin." });
  }
});
// API: Lấy danh sách Admin (NhanVien)
app.get("/api/admin/list", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  try {
    const list = await db
      .collection("NhanVien")
      .find({}, { projection: { Password: 0 } })
      .toArray();
    res.json(list || []);
  } catch (err) {
    console.error("Lỗi lấy danh sách admin:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API 2: Đăng ký Độc giả (Khách hàng)
app.post("/api/user/register", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  const docGiaData = {
    ...req.body,
    NgayDangKy: new Date(),
  };

  try {
    const result = await db.collection("DocGia").insertOne(docGiaData);
    res.status(201).json({
      success: true,
      message: "Đăng ký thành công!",
      maDocGia: result.insertedId,
    });
  } catch (error) {
    console.error("Lỗi đăng ký độc giả:", error);
    res
      .status(500)
      .json({ success: false, message: "Lỗi server khi đăng ký." });
  }
});

// =======================================================
//                   API QUẢN LÝ SÁCH (CRUD)
// =======================================================

// API 3: Thêm Sách mới (CREATE) - nhận multipart/form-data với field 'hinhAnh'
app.post("/api/admin/sach", upload.single("hinhAnh"), async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  // NOTE: removed verbose debug logs to keep logs clean in production

  // Nếu gửi multipart/form-data, dữ liệu text nằm trong req.body và file trong req.file
  let newSach = { ...req.body };

  // Nếu có file upload, lưu đường dẫn tương đối để frontend có thể truy cập
  if (req.file) {
    // Build absolute URL so frontend (different origin) can load the image
    const fullUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;
    newSach.HinhAnh = fullUrl;
  }

  if (newSach.MaNXB) {
    // Nếu MaNXB là chuỗi rỗng, skip
    if (newSach.MaNXB === "") {
      // Empty string, skip
    } else if (newSach.MaNXB.match(/^[0-9a-fA-F]{24}$/)) {
      // Nếu là ObjectId hợp lệ (24 hex chars), convert thành ObjectId
      try {
        newSach.MaNXB = new ObjectId(newSach.MaNXB);
      } catch (e) {
        return res
          .status(400)
          .json({ message: "Mã Nhà Xuất Bản không hợp lệ." });
      }
    } else {
      // Nếu là tên NXB, query database để lấy _id
      try {
        const nxb = await db
          .collection("NhaXuatBan")
          .findOne({ TenNXB: newSach.MaNXB });
        if (nxb) {
          newSach.MaNXB = nxb._id;
        } else {
          // Nếu không tìm thấy NXB, lưu nguyên tên (để sau này có thể fix)
          console.warn(`NXB "${newSach.MaNXB}" không tìm thấy trong database`);
        }
      } catch (e) {
        console.error("Lỗi khi query NXB:", e);
        // Giữ nguyên tên NXB nếu có lỗi query
      }
    }
  }

  // Convert các trường số nếu được gửi
  if (newSach.DonGia !== undefined && newSach.DonGia !== "") {
    newSach.DonGia = Number(newSach.DonGia);
    if (isNaN(newSach.DonGia))
      return res.status(400).json({ message: "DonGia không hợp lệ." });
  }
  if (newSach.NamXuatBan !== undefined && newSach.NamXuatBan !== "") {
    newSach.NamXuatBan = Number(newSach.NamXuatBan);
    if (isNaN(newSach.NamXuatBan))
      return res.status(400).json({ message: "NamXuatBan không hợp lệ." });
  }
  if (newSach.SoQuyen !== undefined && newSach.SoQuyen !== "") {
    newSach.SoQuyen = Number(newSach.SoQuyen);
    if (isNaN(newSach.SoQuyen))
      return res.status(400).json({ message: "SoQuyen không hợp lệ." });
  }

  try {
    const result = await db.collection("Sach").insertOne(newSach);
    res.status(201).json({
      message: "Thêm sách thành công",
      id: result.insertedId,
      HinhAnh: newSach.HinhAnh || null,
    });
  } catch (error) {
    console.error("Lỗi khi thêm sách:", error);
    res.status(500).json({ message: "Lỗi server khi thêm sách." });
  }
});

// API 4: Lấy danh sách Sách (READ ALL)
app.get("/api/sach", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    const sachList = await db.collection("Sach").find({}).toArray();
    res.json(sachList);
  } catch (error) {
    console.error("Lỗi lấy danh sách sách:", error);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API 7: Xóa Sách theo ID (DELETE)
app.delete("/api/admin/sach/:id", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  const sachId = req.params.id;

  try {
    const result = await db.collection("Sach").deleteOne({
      _id: new ObjectId(sachId),
    });

    if (result.deletedCount === 1) {
      res.status(200).json({ message: "Xóa sách thành công." });
    } else {
      res.status(404).json({ message: "Không tìm thấy sách để xóa." });
    }
  } catch (error) {
    console.error("Lỗi khi xóa sách:", error);
    res.status(500).json({ message: "ID sách không hợp lệ hoặc lỗi server." });
  }
});

// =======================================================
//                 API QUẢN LÝ NHÀ XUẤT BẢN (CRUD)
// =======================================================

// API 5: Thêm Nhà Xuất Bản mới (CREATE)
app.post("/api/admin/nxb", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    const result = await db.collection("NhaXuatBan").insertOne(req.body);
    res.status(201).json({
      message: "Thêm Nhà Xuất Bản thành công",
      id: result.insertedId,
    });
  } catch (error) {
    console.error("Lỗi khi thêm NXB:", error);
    res.status(500).json({ message: "Lỗi server khi thêm NXB." });
  }
});

// API 6: Lấy danh sách Nhà Xuất Bản (READ ALL)
app.get("/api/nxb", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    const nxbList = await db.collection("NhaXuatBan").find({}).toArray();
    res.json(nxbList);
  } catch (error) {
    console.error("Lỗi lấy danh sách NXB:", error);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API 6b: Cập nhật Nhà Xuất Bản (UPDATE)
app.put("/api/admin/nxb/:id", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  const nxbId = req.params.id;
  let updateData = req.body;
  delete updateData._id;

  try {
    const result = await db
      .collection("NhaXuatBan")
      .updateOne({ _id: new ObjectId(nxbId) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy nhà xuất bản để cập nhật." });
    }

    res.status(200).json({
      message: "Cập nhật nhà xuất bản thành công.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Lỗi cập nhật NXB:", error);
    res.status(500).json({ message: "ID không hợp lệ hoặc lỗi server." });
  }
});

// API 6c: Xóa Nhà Xuất Bản (DELETE)
app.delete("/api/admin/nxb/:id", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  const nxbId = req.params.id;

  try {
    const result = await db.collection("NhaXuatBan").deleteOne({
      _id: new ObjectId(nxbId),
    });

    if (result.deletedCount === 1) {
      res.status(200).json({ message: "Xóa nhà xuất bản thành công." });
    } else {
      res.status(404).json({ message: "Không tìm thấy nhà xuất bản để xóa." });
    }
  } catch (error) {
    console.error("Lỗi xóa NXB:", error);
    res.status(500).json({ message: "ID không hợp lệ hoặc lỗi server." });
  }
});

// Debug endpoint: trả về tổng số và mẫu tài liệu NhaXuatBan (dùng để kiểm tra)
app.get("/debug/nxb", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });

  try {
    const cursor = db.collection("NhaXuatBan").find({});
    const docs = await cursor.limit(50).toArray();
    // Chuyển _id về chuỗi để dễ đọc
    const docsSafe = docs.map((d) => ({
      ...d,
      _id: d._id ? d._id.toString() : d._id,
    }));
    res.json({ count: docs.length, sample: docsSafe });
  } catch (err) {
    console.error("DEBUG /debug/nxb error:", err);
    res
      .status(500)
      .json({ message: "Lỗi khi đọc NhaXuatBan.", error: String(err) });
  }
});

// API 8: Lấy chi tiết 1 Sách theo ID (READ ONE)
app.get("/api/sach/:id", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  const sachId = req.params.id;

  try {
    const sach = await db
      .collection("Sach")
      .findOne({ _id: new ObjectId(sachId) });

    if (sach) {
      res.json(sach);
    } else {
      res.status(404).json({ message: "Không tìm thấy sách." });
    }
  } catch (error) {
    console.error("Lỗi lấy chi tiết sách:", error);
    res.status(500).json({ message: "ID sách không hợp lệ hoặc lỗi server." });
  }
});

// API 9: Cập nhật Sách theo ID (UPDATE)
// Allow file upload when editing a book (field name: 'hinhAnh')
app.put("/api/admin/sach/:id", upload.single("hinhAnh"), async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }
  const sachId = req.params.id;

  // If multipart/form-data, text fields are in req.body and file in req.file
  let updateData = { ...req.body };

  // If a new image was uploaded, set HinhAnh to the uploaded path
  if (req.file) {
    const fullUrl = `${req.protocol}://${req.get("host")}/uploads/${
      req.file.filename
    }`;
    updateData.HinhAnh = fullUrl;
  }

  // Remove _id if present
  delete updateData._id;

  // Convert MaNXB to ObjectId if provided and not empty
  if (updateData.MaNXB) {
    // Nếu MaNXB là chuỗi rỗng, skip
    if (updateData.MaNXB === "") {
      // Empty string, skip
    } else if (updateData.MaNXB.match(/^[0-9a-fA-F]{24}$/)) {
      // Nếu là ObjectId hợp lệ (24 hex chars), convert thành ObjectId
      try {
        updateData.MaNXB = new ObjectId(updateData.MaNXB);
      } catch (e) {
        return res
          .status(400)
          .json({ message: "Mã Nhà Xuất Bản không hợp lệ." });
      }
    } else {
      // Nếu là tên NXB, query database để lấy _id
      try {
        const nxb = await db
          .collection("NhaXuatBan")
          .findOne({ TenNXB: updateData.MaNXB });
        if (nxb) {
          updateData.MaNXB = nxb._id;
        } else {
          console.warn(
            `NXB "${updateData.MaNXB}" không tìm thấy trong database`
          );
        }
      } catch (e) {
        console.error("Lỗi khi query NXB:", e);
      }
    }
  }

  // Convert number fields only if provided and not empty
  if (updateData.DonGia !== undefined && updateData.DonGia !== "") {
    updateData.DonGia = Number(updateData.DonGia);
    if (isNaN(updateData.DonGia))
      return res.status(400).json({ message: "DonGia không hợp lệ." });
  }
  if (updateData.NamXuatBan !== undefined && updateData.NamXuatBan !== "") {
    updateData.NamXuatBan = Number(updateData.NamXuatBan);
    if (isNaN(updateData.NamXuatBan))
      return res.status(400).json({ message: "NamXuatBan không hợp lệ." });
  }
  if (updateData.SoQuyen !== undefined && updateData.SoQuyen !== "") {
    updateData.SoQuyen = Number(updateData.SoQuyen);
    if (isNaN(updateData.SoQuyen))
      return res.status(400).json({ message: "SoQuyen không hợp lệ." });
  }

  try {
    const result = await db
      .collection("Sach")
      .updateOne({ _id: new ObjectId(sachId) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy sách để cập nhật." });
    }

    res.status(200).json({
      message: "Cập nhật sách thành công.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật sách:", error);
    res.status(500).json({ message: "ID sách không hợp lệ hoặc lỗi server." });
  }
});

// API 10: Lấy danh sách Độc Giả (Khách hàng)
app.get("/api/admin/docgia", async (req, res) => {
  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    // Lấy tất cả độc giả.
    // Cần loại trừ trường Password trước khi gửi đi để bảo mật
    const docGiaList = await db
      .collection("DocGia")
      .find({})
      .project({ Password: 0 }) // Loại bỏ trường Password
      .toArray();

    // Giả lập thêm trường 'IsAdmin' cho mục đích hiển thị
    // (Thực tế, độc giả không phải Admin, nhưng ta giả lập để khớp mẫu)
    const formattedList = docGiaList.map((dg) => ({
      ...dg,
      IsAdmin: false, // Độc giả luôn là false
    }));

    res.json(formattedList);
  } catch (error) {
    console.error("Lỗi lấy danh sách độc giả:", error);
    res.status(500).json({ message: "Lỗi server." });
  }
});
// API 11: Đăng nhập Độc giả (User)
app.post("/api/user/login", async (req, res) => {
  const { DienThoai, Password } = req.body;

  if (!db) {
    return res.status(500).json({ message: "Database chưa kết nối." });
  }

  try {
    // Kiểm tra đăng nhập admin trước
    const nhanvien = await db.collection("NhanVien").findOne({
      MSNV: DienThoai,
      Password: Password,
    });
    if (nhanvien) {
      return res.json({
        success: true,
        message: "Đăng nhập admin thành công!",
        user: {
          hoTen: nhanvien.HoTenNV,
          maNhanVien: nhanvien._id,
          dienThoai: nhanvien.MSNV,
          isAdmin: true,
        },
      });
    }
    // Nếu không phải admin, kiểm tra độc giả
    const docgia = await db.collection("DocGia").findOne({
      DienThoai: DienThoai,
      Password: Password,
    });
    if (docgia) {
      return res.json({
        success: true,
        message: "Đăng nhập độc giả thành công!",
        user: {
          hoTen: docgia.HoTenDG,
          maDocGia: docgia._id,
          dienThoai: docgia.DienThoai,
          isAdmin: false,
        },
      });
    } else {
      return res
        .status(401)
        .json({ success: false, message: "Sai số điện thoại hoặc mật khẩu." });
    }
  } catch (error) {
    console.error("Lỗi đăng nhập độc giả:", error);
    res.status(500).json({ success: false, message: "Lỗi server." });
  }
});
// API 12: Lấy chi tiết 1 Độc giả theo ID (READ ONE)
app.get("/api/user/:id", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });

  const docGiaId = req.params.id;

  try {
    const docGia = await db
      .collection("DocGia")
      .findOne({ _id: new ObjectId(docGiaId) });

    if (docGia) {
      // Loại bỏ Password trước khi gửi đi
      delete docGia.Password;
      res.json(docGia);
    } else {
      res.status(404).json({ message: "Không tìm thấy người dùng." });
    }
  } catch (error) {
    console.error("Lỗi lấy chi tiết người dùng:", error);
    res
      .status(500)
      .json({ message: "ID người dùng không hợp lệ hoặc lỗi server." });
  }
});

// API 13: Cập nhật thông tin Độc giả theo ID (UPDATE)
app.put("/api/user/:id", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });

  const docGiaId = req.params.id;
  let updateData = req.body;

  // Xóa _id nếu nó tồn tại
  delete updateData._id;

  try {
    const result = await db
      .collection("DocGia")
      .updateOne({ _id: new ObjectId(docGiaId) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy người dùng để cập nhật." });
    }

    res.status(200).json({
      message: "Cập nhật thông tin thành công.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật người dùng:", error);
    res.status(500).json({ message: "ID không hợp lệ hoặc lỗi server." });
  }
});

// API: Lấy lịch sử mượn/trả của một Độc giả theo ID
app.get("/api/user/:id/borrowhistory", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  const docGiaId = req.params.id;
  try {
    // Tìm các bản ghi MuonTra có MaDocGia hoặc userId tương ứng
    let query = {
      $or: [{ MaDocGia: docGiaId }, { userId: docGiaId }],
    };

    // Nếu docGiaId là ObjectId, cũng thử convert
    try {
      const objId = new ObjectId(docGiaId);
      query = {
        $or: [
          { MaDocGia: docGiaId },
          { MaDocGia: objId },
          { userId: docGiaId },
          { userId: objId },
        ],
      };
    } catch (e) {
      // giữ nguyên query với chuỗi
    }

    const list = await db.collection("MuonTra").find(query).toArray();

    console.log(`Found ${list.length} borrow records for user ${docGiaId}`);

    // Thêm thông tin sách (TenSach, HinhAnh nếu có) cho mỗi bản ghi nếu MaSach tham chiếu tới collection Sach
    for (let rec of list) {
      try {
        if (rec.MaSach) {
          let sach = null;
          // Nếu MaSach đã lưu là ObjectId object
          if (
            typeof rec.MaSach === "object" &&
            rec.MaSach !== null &&
            rec.MaSach._bsontype === "ObjectID"
          ) {
            sach = await db.collection("Sach").findOne({ _id: rec.MaSach });
          } else {
            // Nếu MaSach là chuỗi ObjectId
            try {
              sach = await db
                .collection("Sach")
                .findOne({ _id: new ObjectId(rec.MaSach) });
            } catch (e) {
              // không phải ObjectId -> thử khớp bằng tên sách
              try {
                sach = await db
                  .collection("Sach")
                  .findOne({ TenSach: rec.MaSach });
              } catch (ee) {
                sach = null;
              }
            }
          }

          if (sach) {
            rec.TenSach =
              rec.TenSach || sach.TenSach || sach.Ten || rec.TenSach;
            if (sach.HinhAnh) rec.HinhAnh = rec.HinhAnh || sach.HinhAnh;
          }
        }
      } catch (e) {
        console.warn("Không thể lấy thông tin sách cho bản ghi MuonTra:", e);
      }
    }

    res.json(list);
  } catch (error) {
    console.error("Lỗi lấy lịch sử mượn của người dùng:", error);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// =======================================================
//                API QUẢN LÝ MƯỢN / TRẢ SÁCH
// =======================================================

// Lưu ý: collection tên 'MuonTra' sẽ lưu các yêu cầu mượn
// Trường mẫu: { MaSach, TenSach, MaDocGia, HoTenDG, DienThoai, SoLuong, NgayMuon, HanTra, NgayTra, TrangThai, GhiChu }

// API: Tạo yêu cầu mượn sách mới
app.post("/api/admin/muontrasach", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });

  try {
    const {
      userId,
      HoTenDG,
      DienThoai,
      MaSach,
      TenSach,
      NgayMuon,
      HanTra,
      SoLuongMuon,
      TrangThai = "Chờ duyệt",
    } = req.body;

    console.log("Received borrow request:", req.body);

    // Kiểm tra các trường bắt buộc
    if (!HoTenDG || !MaSach || !TenSach || !NgayMuon || !HanTra) {
      console.log("Missing required fields");
      return res.status(400).json({
        message: "Vui lòng cung cấp tất cả thông tin bắt buộc.",
        received: req.body,
      });
    }

    // Xử lý MaSach - nếu là string, cố gắng convert thành ObjectId
    let maSachValue = MaSach;
    try {
      // Nếu MaSach là string 24 ký tự hex, thử convert thành ObjectId
      if (typeof MaSach === "string" && MaSach.length === 24) {
        maSachValue = new ObjectId(MaSach);
      }
    } catch (e) {
      // Giữ nguyên MaSach nếu không thể convert
      maSachValue = MaSach;
    }

    // Tạo document mượn sách mới
    const borrowRecord = {
      userId: userId || null,
      MaDocGia: userId || null, // Lưu cả userId và MaDocGia để query dễ dàng
      HoTenDG,
      DienThoai: DienThoai || "",
      MaSach: maSachValue,
      TenSach,
      NgayMuon: new Date(NgayMuon),
      HanTra: new Date(HanTra),
      SoLuong: SoLuongMuon || 1,
      TrangThai,
      NgayTao: new Date(),
      GhiChu: "",
    };

    console.log("Creating borrow record:", borrowRecord);

    const result = await db.collection("MuonTra").insertOne(borrowRecord);

    console.log("Inserted record with ID:", result.insertedId);

    res.status(201).json({
      message: "Yêu cầu mượn sách đã được tạo thành công.",
      _id: result.insertedId,
    });
  } catch (err) {
    console.error("Lỗi tạo yêu cầu mượn:", err);
    res.status(500).json({ message: "Lỗi server: " + err.message });
  }
});

// API: Lấy tất cả bản ghi mượn/trả
app.get("/api/admin/muontrasach", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  try {
    const list = await db.collection("MuonTra").find({}).toArray();

    // populate TenSach/HinhAnh for each record when possible
    for (let rec of list) {
      try {
        if (rec.MaSach) {
          let sach = null;
          if (
            typeof rec.MaSach === "object" &&
            rec.MaSach !== null &&
            rec.MaSach._bsontype === "ObjectID"
          ) {
            sach = await db.collection("Sach").findOne({ _id: rec.MaSach });
          } else {
            try {
              sach = await db
                .collection("Sach")
                .findOne({ _id: new ObjectId(rec.MaSach) });
            } catch (e) {
              sach = await db
                .collection("Sach")
                .findOne({ TenSach: rec.MaSach });
            }
          }
          if (sach) {
            rec.TenSach =
              rec.TenSach || sach.TenSach || sach.Ten || rec.TenSach;
            if (sach.HinhAnh) rec.HinhAnh = rec.HinhAnh || sach.HinhAnh;
          }
        }
      } catch (e) {
        console.warn("Không thể lấy thông tin sách cho bản ghi MuonTra:", e);
      }
    }

    res.json(list);
  } catch (err) {
    console.error("Lỗi lấy danh sách mượn/trả:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API: Lấy các yêu cầu chờ duyệt
app.get("/api/admin/muontrasach/pending", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  try {
    const pending = await db
      .collection("MuonTra")
      .find({ TrangThai: "Chờ duyệt" })
      .toArray();

    for (let rec of pending) {
      try {
        if (rec.MaSach) {
          let sach = null;
          if (
            typeof rec.MaSach === "object" &&
            rec.MaSach !== null &&
            rec.MaSach._bsontype === "ObjectID"
          ) {
            sach = await db.collection("Sach").findOne({ _id: rec.MaSach });
          } else {
            try {
              sach = await db
                .collection("Sach")
                .findOne({ _id: new ObjectId(rec.MaSach) });
            } catch (e) {
              sach = await db
                .collection("Sach")
                .findOne({ TenSach: rec.MaSach });
            }
          }
          if (sach) {
            rec.TenSach =
              rec.TenSach || sach.TenSach || sach.Ten || rec.TenSach;
            if (sach.HinhAnh) rec.HinhAnh = rec.HinhAnh || sach.HinhAnh;
          }
        }
      } catch (e) {
        console.warn("Không thể lấy thông tin sách cho bản ghi MuonTra:", e);
      }
    }

    res.json(pending);
  } catch (err) {
    console.error("Lỗi lấy yêu cầu chờ duyệt:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API: Duyệt yêu cầu mượn (approve)
app.put("/api/admin/muontrasach/:id/approve", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  const id = req.params.id;
  try {
    const reqDoc = await db
      .collection("MuonTra")
      .findOne({ _id: new ObjectId(id) });
    if (!reqDoc)
      return res.status(404).json({ message: "Không tìm thấy yêu cầu." });

    // Kiểm tra tồn kho sách
    if (reqDoc.MaSach) {
      const sach = await db
        .collection("Sach")
        .findOne({ _id: new ObjectId(reqDoc.MaSach) });
      const qty = Number(reqDoc.SoLuong || 1);
      if (sach && typeof sach.SoQuyen === "number" && sach.SoQuyen < qty) {
        return res
          .status(400)
          .json({ message: `Không đủ sách trong kho. Tồn: ${sach.SoQuyen}` });
      }
      // Trừ tồn kho
      if (sach) {
        await db
          .collection("Sach")
          .updateOne({ _id: sach._id }, { $inc: { SoQuyen: -qty } });
      }
    }

    const now = new Date();
    const hanTra = reqDoc.HanTra
      ? new Date(reqDoc.HanTra)
      : new Date(now.getTime() + 14 * 24 * 3600 * 1000);

    const update = {
      TrangThai: "Đang mượn",
      NgayMuon: reqDoc.NgayMuon || now,
      HanTra: hanTra,
    };

    await db
      .collection("MuonTra")
      .updateOne({ _id: new ObjectId(id) }, { $set: update });
    res.json({ message: "Duyệt yêu cầu mượn thành công." });
  } catch (err) {
    console.error("Lỗi duyệt yêu cầu mượn:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API: Từ chối yêu cầu mượn (reject)
app.put("/api/admin/muontrasach/:id/reject", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  const id = req.params.id;
  try {
    const result = await db
      .collection("MuonTra")
      .updateOne({ _id: new ObjectId(id) }, { $set: { TrangThai: "Từ chối" } });
    if (result.matchedCount === 0)
      return res.status(404).json({ message: "Không tìm thấy yêu cầu." });
    res.json({ message: "Từ chối yêu cầu mượn thành công." });
  } catch (err) {
    console.error("Lỗi từ chối yêu cầu:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});

// API: Đánh dấu trả sách (return)
app.put("/api/admin/muontrasach/:id/return", async (req, res) => {
  if (!db) return res.status(500).json({ message: "Database chưa kết nối." });
  const id = req.params.id;
  try {
    const reqDoc = await db
      .collection("MuonTra")
      .findOne({ _id: new ObjectId(id) });
    if (!reqDoc)
      return res.status(404).json({ message: "Không tìm thấy bản ghi." });

    // Tăng tồn kho sách nếu có MaSach
    if (reqDoc.MaSach) {
      const qty = Number(reqDoc.SoLuong || 1);
      try {
        await db
          .collection("Sach")
          .updateOne(
            { _id: new ObjectId(reqDoc.MaSach) },
            { $inc: { SoQuyen: qty } }
          );
      } catch (e) {
        console.warn("Không thể cập nhật tồn kho (có thể MaSach là tên):", e);
      }
    }

    await db
      .collection("MuonTra")
      .updateOne(
        { _id: new ObjectId(id) },
        { $set: { TrangThai: "Đã trả", NgayTra: new Date() } }
      );
    res.json({ message: "Đã đánh dấu trả sách." });
  } catch (err) {
    console.error("Lỗi trả sách:", err);
    res.status(500).json({ message: "Lỗi server." });
  }
});
// Khởi chạy Server
connectToDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
  });
});

// Graceful shutdown: đóng kết nối MongoDB khi process kết thúc
async function shutdown() {
  try {
    console.log("Shutting down server...");
    await client.close();
    console.log("MongoDB connection closed.");
    process.exit(0);
  } catch (err) {
    console.error("Error during shutdown:", err);
    process.exit(1);
  }
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
