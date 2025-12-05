<template>
  <div class="admin-dashboard-page">
    <nav
      class="navbar navbar-expand-lg navbar-light"
      style="background-color: #fdf6f7"
    >
      <div class="container-fluid">
        <a class="navbar-brand" href="#">CHÀO MỪNG ĐẾN TRANG QUẢN TRỊ VIÊN</a>
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <router-link
                to="/admin/dashboard"
                class="nav-link active"
                aria-current="page"
                >Trang chủ</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/users" class="nav-link"
                >Quản lý người dùng</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/content-management" class="nav-link"
                >Quản lý nội dung</router-link
              >
            </li>
            <li class="nav-item">
              <router-link to="/admin/borrow-management" class="nav-link"
                >Quản lý mượn/trả</router-link
              >
            </li>
          </ul>
          <ul class="navbar-nav">
            <li class="nav-item">
              <a class="nav-link" href="#" @click.prevent="logout">Đăng xuất</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="container-fluid mt-4">
      <div
        class="welcome-box shadow p-4 text-center"
        style="background-color: #ffffff"
      >
        <img
          :src="welcomeImage"
          alt="Welcome to Admin Dashboard"
          class="img-fluid"
          style="
            max-height: 500px;
            width: 100%;
            object-fit: cover;
            border-radius: 10px;
          "
        />
      </div>

      <div class="row mt-4">
        <h4 class="text-secondary mb-3">Thống Kê Nhanh</h4>
        <div class="col-md-4">
          <div class="card text-white bg-primary mb-3">
            <div class="card-body">
              <h5 class="card-title">Tổng số Sách</h5>
              <p class="card-text fs-2">{{ stats.totalBooks }}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card text-white bg-success mb-3">
            <div class="card-body">
              <h5 class="card-title">Tổng số Độc giả</h5>
              <p class="card-text fs-2">{{ stats.totalReaders }}</p>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card text-white bg-warning mb-3">
            <div class="card-body">
              <h5 class="card-title">Sách đang Mượn</h5>
              <p class="card-text fs-2">{{ stats.borrowedBooks }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Cài Axios: npm install axios
import axios from "axios";

export default {
  name: "AdminDashboard",
  data() {
    return {
      // Thay đổi đường dẫn này thành ảnh 'Welcome' của bạn trong thư mục /public
      welcomeImage: "/welcome.jpg",
      stats: {
        totalBooks: 0,
        totalReaders: 0,
        borrowedBooks: 0,
      },
    };
  },
  methods: {
    // Giả lập hàm gọi API lấy thống kê
    async fetchStats() {
      try {
        // Trong dự án thực tế, bạn sẽ gọi API Node.js tại đây
        // const response = await axios.get('http://localhost:3000/api/admin/stats');
        // this.stats = response.data;

        // Dữ liệu mẫu (mock data)
        this.stats = {
          totalBooks: 1200,
          totalReaders: 550,
          borrowedBooks: 85,
        };
      } catch (error) {
        console.error("Không thể tải thống kê:", error);
      }
    },
    logout() {
      // Xử lý đăng xuất (xóa token/session)
      // Sau đó chuyển hướng về trang đăng nhập
      alert("Đã đăng xuất!");
      this.$router.push({ name: "admin-login" });
    },
  },
  mounted() {
    this.fetchStats();
  },
};
</script>

<style scoped>
/* Tái sử dụng các style tùy chỉnh từ trang Đăng nhập để đảm bảo tính nhất quán */
.navbar {
  background-color: #fdf6f7 !important; /* Màu hồng nhạt */
  border-bottom: 1px solid #eee;
}
.navbar-brand {
  color: #a78086 !important; /* Màu chữ hơi tối */
  font-weight: bold;
}
.navbar-nav .nav-link,
.dropdown-item {
  color: #a78086 !important; /* Màu chữ cho các mục menu */
}
/* Thiết lập màu cho link đang active */
.navbar-nav .nav-link.active {
  font-weight: bold;
  color: #5bc0de !important; /* Ví dụ: Màu xanh để nổi bật */
}
.welcome-box {
  /* Thêm shadow nhẹ */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

/* Tùy chỉnh màu Card thống kê nhanh */
.bg-primary {
  background-color: #5bc0de !important; /* Xanh dương */
}
.bg-success {
  background-color: #5cb85c !important; /* Xanh lá */
}
.bg-warning {
  background-color: #f0ad4e !important; /* Vàng cam */
}
.card-text.fs-2 {
  font-size: 2.5rem !important;
}
</style>
