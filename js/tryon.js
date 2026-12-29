
import {
  FaceLandmarker,
  FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

// ========================================
// 1. ELEMEN HTML
// ========================================

const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");

const placeholder = document.getElementById("placeholder");
const statusText = document.getElementById("status");
const helpText = document.getElementById("helpText");

const startButton = document.getElementById("startCamera");
const stopButton = document.getElementById("stopCamera");
const captureButton = document.getElementById("capture");

const resultPanel = document.getElementById("resultPanel");
const resultImage = document.getElementById("resultImage");

const frameButtons = [
  ...document.querySelectorAll(".frame-option")
];

const zoomSlider = document.getElementById("glassesZoom");
const zoomValue = document.getElementById("zoomValue");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetZoomButton = document.getElementById("resetZoom");

// ========================================
// 2. DUA MODEL KACAMATA
// ========================================

const frames = {
  clear: {
    src: new URL(
      "../assets/glasses/clear.png",
      import.meta.url
    ).href,

    name: "Soera Clear Frame",

    scale: 2.20,
    xOffset: 0,
    yOffset: 0.05
  },

  leopard: {
    src: new URL(
      "../assets/glasses/leopard.png",
      import.meta.url
    ).href,

    name: "Artha Leopard Cat Eye",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  },

  black: {
    src: new URL(
      "../assets/glasses/black.png",
      import.meta.url
    ).href,

    name: "Simple Square Black",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  },

  daun: {
    src: new URL(
      "../assets/glasses/daun.png",
      import.meta.url
    ).href,

    name: "Cute Leaves",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  },

  love: {
    src: new URL(
      "../assets/glasses/love.png",
      import.meta.url
    ).href,

    name: "Love Pink",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  },

  silver: {
    src: new URL(
      "../assets/glasses/silver.png",
      import.meta.url
    ).href,

    name: "Classic Silver",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  },

  square: {
    src: new URL(
      "../assets/glasses/square.png",
      import.meta.url
    ).href,

    name: "Yana Black Square",

    scale: 2.35,
    xOffset: 0,
    yOffset: 0.05
  }
};

// ========================================
// 3. VARIABEL SISTEM
// ========================================

let selected = "clear";

let stream = null;
let landmarker = null;

let running = false;
let animationId = null;
let lastVideoTime = -1;

let currentZoom = 100;

const overlayImages = {};

// ========================================
// 4. MEMUAT GAMBAR KACAMATA
// ========================================

function loadGlassesImages() {
  return Promise.all(
    Object.entries(frames).map(([key, frame]) => {
      return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
          overlayImages[key] = img;

          console.log(
            "Gambar berhasil dimuat:",
            frame.name,
            img.naturalWidth,
            img.naturalHeight
          );

          resolve();
        };

        img.onerror = () => {
          console.error(
            "Gambar tidak ditemukan:",
            frame.src
          );

          reject(
            new Error("Gagal memuat " + frame.name)
          );
        };

        img.src = frame.src;
      });
    })
  );
}

// ========================================
// 5. PENGATURAN ZOOM
// ========================================

function updateZoom(value) {
  currentZoom = Math.max(
    70,
    Math.min(140, Number(value))
  );

  zoomSlider.value = currentZoom;
  zoomValue.textContent = currentZoom + "%";
}

zoomInButton.addEventListener("click", () => {
  updateZoom(currentZoom + 5);
});

zoomOutButton.addEventListener("click", () => {
  updateZoom(currentZoom - 5);
});

zoomSlider.addEventListener("input", () => {
  updateZoom(zoomSlider.value);
});

resetZoomButton.addEventListener("click", () => {
  updateZoom(100);
});

// ========================================
// 6. PILIH MODEL KACAMATA
// ========================================

function selectFrame(key) {
  if (!frames[key]) {
    console.error("Model tidak ditemukan:", key);
    return;
  }

  selected = key;

  frameButtons.forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.frame === key
    );
  });

  console.log("Model aktif:", frames[key].name);
}

frameButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectFrame(button.dataset.frame);
  });
});

// ========================================
// 7. MEMUAT MEDIAPIPE
// ========================================

async function loadFaceLandmarker() {
  if (landmarker) return landmarker;

  statusText.textContent =
    "Menyiapkan pendeteksi wajah...";

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
  );

  landmarker = await FaceLandmarker.createFromOptions(
    vision,
    {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",

        delegate: "GPU"
      },

      runningMode: "VIDEO",
      numFaces: 1
    }
  );

  return landmarker;
}

// ========================================
// 8. MENJALANKAN KAMERA
// ========================================

async function startCamera() {
  try {
    startButton.disabled = true;

    statusText.textContent =
      "Memuat gambar dan model wajah...";

    await loadGlassesImages();
    await loadFaceLandmarker();

    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,

      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });

    video.srcObject = stream;

    await video.play();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    running = true;
    lastVideoTime = -1;

    placeholder.hidden = true;

    stopButton.disabled = false;
    captureButton.disabled = false;

    statusText.textContent =
      "Arahkan wajah ke kamera";

    helpText.textContent =
      "Pastikan wajah terlihat jelas di depan kamera.";

    renderLoop();

  } catch (error) {
    console.error(error);

    stopCamera();

    startButton.disabled = false;

    statusText.textContent =
      "Gagal menjalankan kamera";

    helpText.textContent =
      "Periksa koneksi internet, izin kamera, dan nama file PNG.";

    alert(
      "Kamera atau gambar gagal dimuat. Tekan F12 lalu buka Console untuk melihat detail kesalahan."
    );
  }
}

// ========================================
// 9. DETEKSI WAJAH
// ========================================

function renderLoop() {
  if (!running) return;

  if (
    video.readyState >= 2 &&
    video.currentTime !== lastVideoTime
  ) {
    lastVideoTime = video.currentTime;

    const result = landmarker.detectForVideo(
      video,
      performance.now()
    );

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    if (
      result.faceLandmarks &&
      result.faceLandmarks.length > 0
    ) {
      statusText.textContent =
        "Wajah terdeteksi";

      drawGlasses(result.faceLandmarks[0]);

    } else {
      statusText.textContent =
        "Wajah belum terdeteksi";
    }
  }

  animationId = requestAnimationFrame(renderLoop);
}

// ========================================
// 10. MENGGAMBAR KACAMATA
// ========================================

function drawGlasses(points) {
  const frame = frames[selected];
  const img = overlayImages[selected];

  if (!img || !img.complete || !img.naturalWidth) {
    return;
  }

  // Landmark sisi luar mata
  const leftEye = points[33];
  const rightEye = points[263];

  // Landmark pangkal hidung
  const noseBridge = points[168];

  const leftX = leftEye.x * canvas.width;
  const leftY = leftEye.y * canvas.height;

  const rightX = rightEye.x * canvas.width;
  const rightY = rightEye.y * canvas.height;

  const noseY = noseBridge.y * canvas.height;

  // Jarak antara kedua mata
  const dx = rightX - leftX;
  const dy = rightY - leftY;

  const eyeDistance = Math.hypot(dx, dy);

  // Titik tengah mata
  const centerX = (leftX + rightX) / 2;
  const centerY = (leftY + rightY) / 2;

  // Ukuran berdasarkan wajah
  const baseWidth = eyeDistance * frame.scale;

  // Pengaturan zoom pengguna
  const glassesWidth =
    baseWidth * (currentZoom / 100);

  const glassesHeight =
    glassesWidth *
    (img.naturalHeight / img.naturalWidth);

  // Kemiringan mengikuti mata
  const angle = Math.atan2(dy, dx);

  // Penyesuaian posisi
  const adjustedX =
    centerX + eyeDistance * frame.xOffset;

  const adjustedY =
    centerY +
    (noseY - centerY) * frame.yOffset;

  ctx.save();

  ctx.translate(adjustedX, adjustedY);
  ctx.rotate(angle);

  ctx.drawImage(
    img,
    -glassesWidth / 2,
    -glassesHeight / 2,
    glassesWidth,
    glassesHeight
  );

  ctx.restore();
}

// ========================================
// 11. MENGHENTIKAN KAMERA
// ========================================

function stopCamera() {
  running = false;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }

  video.srcObject = null;

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  placeholder.hidden = false;

  statusText.textContent =
    "Kamera belum aktif";

  startButton.disabled = false;
  stopButton.disabled = true;
  captureButton.disabled = true;
}

// ========================================
// 12. MENGAMBIL FOTO
// ========================================

function capturePhoto() {
  if (!stream) return;

  const output = document.createElement("canvas");

  output.width = video.videoWidth;
  output.height = video.videoHeight;

  const out = output.getContext("2d");

  // Membalik video agar seperti tampilan kamera
  out.translate(output.width, 0);
  out.scale(-1, 1);

  out.drawImage(
    video,
    0,
    0,
    output.width,
    output.height
  );

  // Menggabungkan overlay kacamata
  out.setTransform(1, 0, 0, 1, 0, 0);

  out.translate(output.width, 0);
  out.scale(-1, 1);

  out.drawImage(
    canvas,
    0,
    0,
    output.width,
    output.height
  );

  resultImage.src =
    output.toDataURL("image/png");

  resultPanel.hidden = false;

  resultPanel.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

// ========================================
// 13. DOWNLOAD FOTO
// ========================================

function downloadPhoto() {
  if (!resultImage.src) return;

  const link = document.createElement("a");

  link.href = resultImage.src;
  link.download = "hasil-virtual-try-on.png";

  link.click();
}

// ========================================
// 14. COBA LAGI
// ========================================

function retakePhoto() {
  resultPanel.hidden = true;

  if (!stream) {
    startCamera();
  }
}

// ========================================
// 15. EVENT LISTENER
// ========================================

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
captureButton.addEventListener("click", capturePhoto);

document
  .getElementById("downloadPhoto")
  .addEventListener("click", downloadPhoto);

document
  .getElementById("retake")
  .addEventListener("click", retakePhoto);

// ========================================
// 16. MEMILIH FRAME DARI URL
// ========================================

const requestedFrame = new URLSearchParams(
  window.location.search
).get("frame");

if (requestedFrame && frames[requestedFrame]) {
  selectFrame(requestedFrame);
} else {
  selectFrame("clear");
}

// ========================================
// 17. MEMBERSIHKAN KAMERA
// ========================================

window.addEventListener("beforeunload", stopCamera);
