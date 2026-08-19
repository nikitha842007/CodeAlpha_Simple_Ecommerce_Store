// public/js/app.js
// Shared helpers used across all pages: API wrapper, header state, toast.

const api = async (url, options = {}) => {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong.");
  }
  return data;
};

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function formatPrice(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

// Populates the header's nav (login/logout state + cart count)
async function initHeader() {
  const authSlot = document.getElementById("auth-slot");
  const cartCountEl = document.getElementById("cart-count");

  try {
    const { user } = await api("/api/auth/me");
    if (authSlot) {
      authSlot.innerHTML = user
        ? `<a href="/orders.html">My Orders</a><a href="#" id="logout-link">Logout (${user.name.split(" ")[0]})</a>`
        : `<a href="/login.html">Login</a><a href="/register.html">Sign up</a>`;

      const logoutLink = document.getElementById("logout-link");
      if (logoutLink) {
        logoutLink.addEventListener("click", async (e) => {
          e.preventDefault();
          await api("/api/auth/logout", { method: "POST" });
          window.location.href = "/index.html";
        });
      }
    }

    if (cartCountEl && user) {
      const cart = await api("/api/cart");
      const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
      cartCountEl.textContent = count;
      cartCountEl.style.display = count > 0 ? "inline-flex" : "none";
    } else if (cartCountEl) {
      cartCountEl.style.display = "none";
    }

    return user;
  } catch (err) {
    console.error(err);
    return null;
  }
}
