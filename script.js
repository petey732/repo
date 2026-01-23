// 1. 初始化資料 (讀取緩存或預設值)
let products = JSON.parse(localStorage.getItem('muji_items')) || [
    { id: 1, name: "PP收納盒 / 大", price: 250, category: "家具", img: "📦" },
    { id: 2, name: "棉混法蘭絨襯衫", price: 400, category: "衣物", img: "👕" },
    { id: 3, name: "超音波芬香噴霧器", price: 900, category: "家電", img: "🌬️" }
];

// 獲取 DOM 元素
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const uploadBtn = document.querySelector('.upload-btn');
const modal = document.getElementById('uploadModal');
const uploadForm = document.getElementById('uploadForm');

// 2. 渲染函式
function render(data = products) {
    productGrid.innerHTML = data.map(item => `
        <div class="product-card">
            <div class="img-placeholder">${item.img}</div>
            <div class="product-info">
                <h3>${item.name}</h3>
                <p class="product-price">NT$ ${item.price}</p>
                <small style="color:#999">${item.category}</small>
                <button class="delete-btn" onclick="removeItem(${item.id})">移除物件</button>
            </div>
        </div>
    `).join('');
}

// 3. 儲存至 LocalStorage
const saveToLocal = () => localStorage.setItem('muji_items', JSON.stringify(products));

// 4. 搜尋與過濾邏輯
const handleFilter = () => {
    const term = searchInput.value.toLowerCase();
    const cat = categoryFilter.value;
    
    const filtered = products.filter(p => {
        return p.name.toLowerCase().includes(term) && 
               (cat === 'all' || p.category === cat);
    });
    render(filtered);
};

searchInput.addEventListener('input', handleFilter);
categoryFilter.addEventListener('change', handleFilter);

// 5. 彈窗控制
uploadBtn.onclick = (e) => { e.preventDefault(); modal.style.display = 'flex'; };
document.getElementById('closeBtn').onclick = () => modal.style.display = 'none';

// 6. 發布與表單驗證
uploadForm.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    const category = document.getElementById('itemCategory').value;
    const errorMsg = document.getElementById('errorMsg');

    if (name.trim().length < 2) {
        errorMsg.innerText = "請輸入完整的物件名稱";
        return;
    }

    const newItem = {
        id: Date.now(),
        name,
        price: parseInt(price),
        category,
        img: "✨"
    };

    products.unshift(newItem);
    saveToLocal();
    render();
    modal.style.display = 'none';
    uploadForm.reset();
    errorMsg.innerText = "";
};

// 7. 移除功能
window.removeItem = (id) => {
    if(confirm("確定要移除這個物件嗎？")) {
        products = products.filter(p => p.id !== id);
        saveToLocal();
        render();
    }
};

// 初始執行
render();