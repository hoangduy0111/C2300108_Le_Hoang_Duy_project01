import { createRouter, createWebHistory } from "vue-router";
import AdminLogin from "../views/AdminLogin.vue";
import AdminDashboard from "../views/AdminDashboard.vue";
import ProductAdd from "../views/ProductAdd.vue";
import ProductList from "../views/ProductList.vue";
import ProductEdit from "../views/ProductEdit.vue";
import UserList from "../views/UserList.vue";
import HomePage from "../views/HomePage.vue";
import UserRegister from "../views/UserRegister.vue";
import UserLogin from "../views/UserLogin.vue";
import BookCategoryPage from "../views/BookCategoryPage.vue";
import UserProfileEdit from "../views/UserProfileEdit.vue";
import BookSearchResultPage from "../views/BookSearchResultPage.vue";
import BookDetail from "../views/BookDetail.vue";
import CartPage from "../views/CartPage.vue";
import ContactPage from "../views/ContactPage.vue";
import PublisherManage from "../views/PublisherManage.vue";
import AdminContentManagement from "../views/AdminContentManagement.vue";
import AdminUserManagement from "../views/AdminUserManagement.vue";
import AdminBorrowManagement from "../views/AdminBorrowManagement.vue";
import UserBorrowHistory from "../views/UserBorrowHistory.vue";
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomePage,
    },
    {
      path: "/about",
      name: "about",
      component: () => import("../views/AboutView.vue"),
    },
    {
      path: "/admin/login",
      name: "admin-login",
      component: AdminLogin,
    },
    {
      path: "/admin/dashboard",
      name: "admin-dashboard",
      component: AdminDashboard,
    },
    {
      path: "/admin/products/add",
      name: "admin-product-add",
      component: ProductAdd,
    },
    {
      path: "/admin/products/edit/:id",
      name: "admin-product-edit",
      component: ProductEdit,
      props: true,
    },
    {
      path: "/admin/products/sach",
      name: "admin-products-sach",
      component: ProductList,
    },
    {
      path: "/admin/products/nxb",
      name: "admin-products-nxb",
      component: PublisherManage,
    },
    {
      path: "/admin/content-management",
      name: "admin-content-management",
      component: AdminContentManagement,
    },
    {
      path: "/admin/users",
      name: "admin-users",
      component: AdminUserManagement,
    },
    {
      path: "/admin/borrow-management",
      name: "admin-borrow-management",
      component: AdminBorrowManagement,
    },
    {
      path: "/register",
      name: "user-register",
      component: UserRegister,
    },
    {
      path: "/login",
      name: "user-login",
      component: UserLogin,
    },
    {
      path: "/category/:categoryName",
      name: "book-category",
      component: BookCategoryPage,
      props: true,
    },
    {
      path: "/profile",
      name: "user-profile",
      component: UserProfileEdit,
    },
    {
      path: "/history",
      name: "user-borrow-history",
      component: UserBorrowHistory,
    },
    {
      path: "/search/:searchTerm",
      name: "book-search-results",
      component: BookSearchResultPage,
      props: true,
    },
    {
      path: "/book/:id",
      name: "book-detail",
      component: BookDetail,
      props: true,
    },
    {
      path: "/cart",
      name: "cart-page",
      component: CartPage,
    },
    {
      path: "/contact",
      name: "contact-page",
      component: ContactPage,
    },
  ],
});

export default router;
