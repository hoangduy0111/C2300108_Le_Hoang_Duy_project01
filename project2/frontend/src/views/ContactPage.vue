<template>
  <div class="contact-page">
    <header class="main-header shadow-sm">
      <div
        class="container d-flex justify-content-between align-items-center py-2"
      >
        <router-link to="/" class="logo-link">
          <span class="logo-text">QUẢN LÝ THƯ VIỆN</span>
        </router-link>
        <nav class="main-nav d-none d-lg-block">
          <ul class="nav">
            <li class="nav-item">
              <router-link to="/" class="nav-link">TRANG CHỦ</router-link>
            </li>
            <li class="nav-item dropdown">
              <a
                class="nav-link dropdown-toggle"
                href="#"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                >THỂ LOẠI</a
              >
              <ul class="dropdown-menu">
                <li>
                  <router-link
                    :to="{
                      name: 'book-category',
                      params: { categoryName: 'TieuThuyet' },
                    }"
                    class="dropdown-item"
                    >Tiểu thuyết</router-link
                  >
                </li>
              </ul>
            </li>
            <li class="nav-item">
              <router-link to="/contact" class="nav-link active-link"
                >LIÊN HỆ</router-link
              >
            </li>
          </ul>
        </nav>
        <div class="d-flex align-items-center">
          <router-link to="/register" class="text-white nav-link account-link">
            <i class="bi bi-person-circle me-1"></i> Đăng ký
          </router-link>
        </div>
      </div>
    </header>

    <div class="container py-5 content-wrapper">
      <div class="row justify-content-center">
        <div class="col-md-10">
          <h3 class="mb-4 contact-header">LIÊN HỆ VỚI CHÚNG TÔI</h3>

          <div class="contact-info-box p-4 shadow-sm mb-5">
            <h5 class="info-title">Thông tin liên hệ</h5>
            <ul class="list-unstyled contact-list">
              <li>
                <i class="bi bi-telephone-fill me-2 contact-icon"></i> SĐT:
                0935678789
              </li>
              <li>
                <i class="bi bi-envelope-fill me-2 contact-icon"></i> Email:
                B190980_CT44@gmail.com
              </li>
              <li>
                <i class="bi bi-geo-alt-fill me-2 contact-icon"></i> Địa chỉ:
                Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ
              </li>
            </ul>
          </div>

          <h3 class="mb-4 location-header">ĐỊA CHỈ VĂN PHÒNG</h3>
          <div class="map-container shadow-lg">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3928.841520138948!2d105.76846177579893!3d10.029933672046274!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31a0895315ff9209%3A0x867332d7515b2e65!2zVHLGsOG7nW5nIMSQ4bqhaSBo4buNYyBD4bqnbiBUaMah!5e0!3m2!1svi!2sbd!4v1678893123456!5m2!1svi!2sbd"
              width="100%"
              height="450"
              style="border: 0"
              allowfullscreen=""
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            >
            </iframe>
          </div>
        </div>
      </div>
    </div>

    <footer class="contact-footer py-4 mt-5">
      <div class="container">
        <div class="row">
          <div class="col-md-4 mb-3">
            <h6 class="footer-header">Tiệm sách Hoàn Cảnh</h6>
            <ul class="list-unstyled footer-links">
              <li><router-link to="/">Trang chủ</router-link></li>
              <li><router-link to="/category/all">Sản phẩm</router-link></li>
              <li><a href="#">Giới thiệu</a></li>
            </ul>
          </div>
          <div class="col-md-4 mb-3">
            <h6 class="footer-header">ĐIỀU KHOẢN DỊCH VỤ</h6>
            <ul class="list-unstyled footer-links">
              <li><a href="#">Chính sách bảo mật</a></li>
              <li><a href="#">Mua hàng</a></li>
              <li><a href="#">Đổi trả</a></li>
            </ul>
          </div>
          <div class="col-md-4 mb-3">
            <h6 class="footer-header">Chi tiết liên hệ</h6>
            <ul class="list-unstyled contact-details">
              <li><i class="bi bi-geo-alt-fill me-2"></i> Đại học Cần Thơ</li>
              <li>
                <i class="bi bi-envelope-fill me-2"></i> B190980@gmail.com
              </li>
              <li><i class="bi bi-telephone-fill me-2"></i> +84 567 987 999</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
export default {
  name: "ContactPage",
};
</script>

<style scoped>
/* Tái sử dụng style Header từ HomePage.vue */
:root {
  --primary-color: #3b9b9b;
  --secondary-color: #ffc107;
}
.main-header {
  background-color: #3b9b9b;
  color: white;
  position: sticky;
  top: 0;
  z-index: 1000;
}
.logo-text {
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}
.main-nav .nav-link {
  color: white;
}
.active-link {
  border-bottom: 2px solid var(--secondary-color);
}
.content-wrapper {
  min-height: calc(100vh - 56px - 200px); /* Trừ chiều cao header và footer */
  background-color: #f8f9fa;
}

/* Nội dung */
.contact-header,
.location-header {
  font-weight: bold;
  color: #4caf50; /* Màu xanh lá nổi bật */
}

/* Hộp Thông tin Liên hệ */
.contact-info-box {
  background-color: white;
  border-radius: 8px;
  border-left: 5px solid #3b9b9b;
}
.info-title {
  font-weight: bold;
  color: #3b9b9b;
  margin-bottom: 15px;
  border-bottom: 1px dashed #ccc;
  padding-bottom: 5px;
}
.contact-list li {
  padding: 5px 0;
  font-size: 1.1rem;
  color: #333;
}
.contact-icon {
  color: #4caf50;
  font-size: 1.2rem;
}

/* Bản đồ */
.map-container {
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}
.map-container iframe {
  width: 100%;
  height: 100%;
}
.map-overlay {
  /* Giả lập lớp phủ theo mẫu */
  position: absolute;
  top: 10px;
  left: 10px;
  background: white;
  padding: 10px;
  border-radius: 5px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

/* Footer */
.contact-footer {
  background-color: #3b9b9b; /* Màu xanh ngọc đậm theo mẫu */
  color: white;
}
.footer-header {
  font-weight: bold;
  margin-bottom: 15px;
  color: #ffc107; /* Màu vàng cam */
}
.footer-links li a,
.contact-details li {
  color: #e0f7fa;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
}
.footer-links li a:hover {
  color: white;
}
.contact-details i {
  color: #ffc107;
}
</style>
