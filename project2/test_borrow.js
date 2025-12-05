// Test file để kiểm tra mượn sách
// Chạy các lệnh này trong browser console tại trang giỏ hàng

// ============ TEST 1: Kiểm tra Bootstrap ============
console.log("=== TEST 1: Bootstrap ===");
console.log("Bootstrap loaded:", typeof bootstrap !== "undefined");
console.log(
  "Modal element exists:",
  !!document.getElementById("borrowFormModal")
);

// ============ TEST 2: Kiểm tra User Data ============
console.log("=== TEST 2: User Data ===");
const userStr = localStorage.getItem("user");
console.log("User in localStorage:", userStr ? "YES" : "NO");
if (userStr) {
  const user = JSON.parse(userStr);
  console.log("User object:", user);
  console.log(
    "Has userId:",
    !!(user._id || user.id || user.maDocGia || user.maNhanVien)
  );
  console.log("Has hoTen:", !!(user.hoTen || user.HoTen));
  console.log("Has dienThoai:", !!(user.dienThoai || user.DienThoai));
}

// ============ TEST 3: Kiểm tra Cart Data ============
console.log("=== TEST 3: Cart Data ===");
const cartStr = localStorage.getItem("cart");
console.log("Cart exists:", cartStr ? "YES" : "NO");
if (cartStr) {
  const cart = JSON.parse(cartStr);
  console.log("Cart items count:", cart.length);
  console.log("Cart items:", cart);
}

// ============ TEST 4: Kiểm tra API ============
console.log("=== TEST 4: API Connection ===");
fetch("http://localhost:3000/api/admin/muontrasach", {
  method: "GET",
  headers: { "Content-Type": "application/json" },
})
  .then((res) => {
    console.log("API response status:", res.status);
    return res.json();
  })
  .then((data) => console.log("API works:", !!data))
  .catch((err) => console.log("API error:", err.message));

// ============ TEST 5: Test Mượn Sách Request ============
console.log("=== TEST 5: Simulate Borrow Request ===");
const testUser = JSON.parse(localStorage.getItem("user"));
const testCart = JSON.parse(localStorage.getItem("cart"));

if (testUser && testCart && testCart.length > 0) {
  const testPayload = {
    userId:
      testUser._id || testUser.id || testUser.maDocGia || testUser.maNhanVien,
    HoTenDG: testUser.hoTen || testUser.HoTen,
    DienThoai: testUser.dienThoai || testUser.DienThoai,
    MaSach: testCart[0].MaSach,
    TenSach: testCart[0].TenSach,
    NgayMuon: new Date().toISOString().split("T")[0],
    HanTra: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    SoLuongMuon: testCart[0].SoLuongMuon || 1,
    TrangThai: "Chờ duyệt",
  };

  console.log("Test payload:", testPayload);

  // Gửi test request
  fetch("http://localhost:3000/api/admin/muontrasach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(testPayload),
  })
    .then((res) => {
      console.log("Request status:", res.status);
      return res.json();
    })
    .then((data) => console.log("Response:", data))
    .catch((err) => console.log("Request error:", err.message));
} else {
  console.log("❌ Missing user or cart data");
  console.log("   - User:", testUser ? "✓" : "✗");
  console.log("   - Cart:", testCart && testCart.length > 0 ? "✓" : "✗");
}

// ============ SUMMARY ============
console.log("=== SUMMARY ===");
console.log("1. Kiểm tra console.log ở trên");
console.log("2. Nếu có lỗi, xem Network tab để kiểm tra API response");
console.log("3. Nếu API error, check backend server logs");
console.log("4. Nếu OK, thử click nút MƯỢN SÁCH");
