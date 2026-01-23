let products = JSON.parse(localStorage.getItem('muji_items')) || [];
let currentCompressedImage = "";

const productGrid = document.getElementById('productGrid');
const uploadForm = document.getElementById('uploadForm');
const imageInput = document.getElementById('itemImage');
const imagePreview = document.getElementById('imagePreview');

// --- 核心功能：圖片壓縮 ---
function compressImage(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 600; // 限制最大寬度以節省空間
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // 轉換成 Base64，並設定品質為 0.6 (60%)
                const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                resolve(dataUrl);
            };
        };
    });
}

// 監聽圖片選取
imageInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        currentCompressedImage = await compressImage(file);
        imagePreview.innerHTML = `<img src="${currentCompressedImage}">`;
    }
});

// 渲染
function render(data = products) {
    productGrid.innerHTML = data.map(item => `
        <div class="product-card">
            <div class="img-box"><img src="${item.img || 'https://via.placeholder.com/200'}"></div>
            <div class="product-info">
                <h3>${item.name}</h3>
                <p class="product-price">NT$ ${item.price}</p>
                <button class="delete-btn" onclick="removeItem(${item.id})">移除物件</button>
            </div>
        </div>
    `).join('');
}

// 儲存與刪除
const save = () => localStorage.setItem('muji_items', JSON.stringify(products));

window.removeItem = (id) => {
    if(confirm("確定移除？")) {
        products = products.filter(p => p.id !== id);
        save(); render();
    }
};

// 表單提交
uploadForm.onsubmit = async (e) => {
    e.preventDefault();
    const newItem = {
        id: Date.now(),
        name: document.getElementById('itemName').value,
        price: document.getElementById('itemPrice').value,
        category: document.getElementById('itemCategory').value,
        img: currentCompressedImage
    };

    products.unshift(newItem);
    save(); render();
    document.getElementById('uploadModal').style.display = 'none';
    uploadForm.reset();
    imagePreview.innerHTML = "";
    currentCompressedImage = "";
};

// 搜尋與過濾
document.getElementById('searchInput').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    render(products.filter(p => p.name.toLowerCase().includes(term)));
});

document.getElementById('categoryFilter').addEventListener('change', (e) => {
    const cat = e.target.value;
    render(cat === 'all' ? products : products.filter(p => p.category === cat));
});

// 彈窗控制
document.querySelector('.upload-btn').onclick = () => document.getElementById('uploadModal').style.display = 'flex';
document.getElementById('closeBtn').onclick = () => document.getElementById('uploadModal').style.display = 'none';

render();
