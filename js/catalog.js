
document.addEventListener("DOMContentLoaded", () => {
  console.log("Kala Eyewear berhasil dijalankan.");

  // Menandai menu sesuai halaman yang sedang dibuka
  const currentPage = window.location.pathname.split("/").pop();

  document.querySelectorAll(".nav-links a").forEach(link => {
    const linkPage = link.getAttribute("href").split("#")[0];

    if (linkPage === currentPage) {
      link.classList.add("active");
    }
  });
});
