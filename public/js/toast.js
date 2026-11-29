let toastTimer = null;

// type: "success" (xanh) hoặc "warning" (cam); message: nội dung thông báo
function showToast(type = "success", message) {
    const id = type === "success" ? "#toast-success" : "#toast-warning";
    document.querySelector(`${id} .toast-message`).innerHTML = message;
    document.querySelector(id).classList.replace("hidden", "flex");

    // nếu đang có hẹn giờ cũ thì huỷ, để đếm lại 3 giây từ đầu
    if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
    }

    toastTimer = setTimeout(() => {
        hideToast(type);
    }, 3000);
}

function hideToast(type = "success") {
    if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
    }
    const id = type === "success" ? "#toast-success" : "#toast-warning";
    document.querySelector(id).classList.replace("flex", "hidden");
}
