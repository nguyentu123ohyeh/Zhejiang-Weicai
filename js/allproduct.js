// ==================== CẤU HÌNH & TIỆN ÍCH ====================
const PAGE_SIZE = 8;
let currentPage = 1;
let currentCategory = 'all';

function limitText(str, maxLength) {
    if (!str) return '';
    return str.length > maxLength ? str.slice(0, maxLength) + '...' : str;
}

function getFilteredProducts() {
    let list = currentCategory === 'all' 
        ? PRODUCTS 
        : PRODUCTS.filter(p => p.category === currentCategory);
    return list;
}

// ==================== 3. HÀM RENDER DANH SÁCH (SHOP PAGE) ====================
function renderProducts(page) {
    const productList = document.getElementById("product-list");
    if (!productList) return;

    const filteredProducts = getFilteredProducts();
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const productsToShow = filteredProducts.slice(start, end);

    if (productsToShow.length === 0) {
        productList.innerHTML = `<div class="col-12 text-center py-5"><h4>暂无商品 (No products found).</h4></div>`;
        return;
    }

    productList.innerHTML = productsToShow.map((product) => createProductHTML(product)).join('');
}

function createProductHTML(product) {
    // Xử lý Tag
    let tagHtml = '';
    if (product.tag && product.tag.toLowerCase().includes('hot')) {
         tagHtml = `<span class="label new">热的</span>`;
    } else if (product.tag && product.tag.toLowerCase().includes('sale')) {
         tagHtml = `<span class="label sale">销售</span>`;
    } else if (product.tag && product.tag.toLowerCase().includes('new')) {
         tagHtml = `<span class="label new">New</span>`;
    }

    // Subdesc hiển thị ngắn gọn ở danh sách
    const shortDesc = product.subdesc ? limitText(product.subdesc, 30) : '';

    return `
        <div class="col-lg-3 col-md-6 col-sm-6 mb-4">
            <div class="product__item">
                <div class="product__item__pic set-bg" style="background-image: url('${product.img}'); background-size: cover; height: 260px; position: relative; overflow: hidden;">
                    ${tagHtml}
                    <ul class="product__hover">
                        <li><a href="#"><img src="img/icon/heart.png" alt=""></a></li>
                        <li><a href="shop-details.html?id=${product.id}"><img src="img/icon/search.png" alt=""></a></li>
                    </ul>
                </div>
                <div class="product__item__text" style="padding-top: 15px;">
                    <h6 style="margin-bottom: 5px;">${limitText(product.name, 25)}</h6>
                    <p style="font-size: 13px; color: #888; margin-bottom: 10px; line-height: 1.4; height: 36px; overflow: hidden;">
                        ${shortDesc}
                    </p>
                    <a href="shop-details.html?id=${product.id}" class="add-cart" style="color: #e53637; font-weight: 700;">+ 查看详情</a>
                    <div class="rating">
                        <i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderPagination() {
    const pagination = document.getElementById("pagination");
    if (!pagination) return;

    const totalPages = Math.ceil(getFilteredProducts().length / PAGE_SIZE);
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let html = '';
    const createPageItem = (text, pageNum, isActive = false) => {
        const activeClass = isActive ? 'active' : '';
        const style = isActive ? 'background: #111; color: #fff; border-color: #111;' : '';
        return `<li class="${activeClass}"><a class="page-link" href="#" onclick="goToPage(${pageNum}); return false;" style="${style}">${text}</a></li>`;
    };

    if (currentPage > 1) html += createPageItem('<', currentPage - 1);
    for (let i = 1; i <= totalPages; i++) {
        html += createPageItem(i, i, i === currentPage);
    }
    if (currentPage < totalPages) html += createPageItem('>', currentPage + 1);

    pagination.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderProducts(currentPage);
    renderPagination();
    document.getElementById('product-list').scrollIntoView({ behavior: 'smooth' });
}

// ==================== 4. HÀM RENDER CHI TIẾT (DETAIL PAGE) ====================
function renderProductDetail() {
    const infoEl = document.getElementById('product-detail-info');
    
    // Tìm element để hiển thị Description dài ở dưới (Tab)
    // Giả sử trong HTML bạn có <p id="product-desc-bottom">...</p> ở phần tab Description
    const descBottomEl = document.getElementById('product-desc-bottom'); 

    if (!infoEl) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const product = PRODUCTS.find(p => p.id === id);

    const breadcrumbEl = document.getElementById('product-detail-breadcrumb');
    const imagesEl = document.getElementById('product-detail-images');

    if (!product) {
        infoEl.innerHTML = `<div class="text-center py-5"><h2>未找到产品 (Product Not Found)</h2><a href="shop.html" class="primary-btn mt-3">返回商城 (Back to Shop)</a></div>`;
        return;
    }

    // A. Render Breadcrumb
    if(breadcrumbEl) {
        breadcrumbEl.innerHTML = `
            <div class="col-lg-12">
                <div class="product__details__breadcrumb">
                    <a href="./index.html">首页</a>
                    <a href="./shop.html">商城</a>
                    <span>${product.name}</span>
                </div>
            </div>
        `;
    }

    // B. Render Images (Gallery đầy đủ)
    if(imagesEl) {
        let tabsNav = '';
        let tabsContent = '';
        const imagesList = (product.imgs && product.imgs.length > 0) ? product.imgs : [product.img];

        imagesList.forEach((imgUrl, index) => {
            const isActive = index === 0 ? 'active' : '';
            tabsNav += `
                <li class="nav-item">
                    <a class="nav-link ${isActive}" data-toggle="tab" href="#tabs-${index}" role="tab">
                        <div class="product__thumb__pic set-bg" style="background-image: url('${imgUrl}')"></div>
                    </a>
                </li>
            `;
            tabsContent += `
                <div class="tab-pane ${isActive}" id="tabs-${index}" role="tabpanel">
                    <div class="product__details__pic__item">
                        <img src="${imgUrl}" alt="${product.name}">
                    </div>
                </div>
            `;
        });

        imagesEl.innerHTML = `
            <div class="col-lg-3 col-md-3">
                <ul class="nav nav-tabs" role="tablist">${tabsNav}</ul>
            </div>
            <div class="col-lg-6 col-md-9">
                <div class="tab-content">${tabsContent}</div>
            </div>
        `;
    }

    // C. Render Info (Chỉ hiển thị Subdesc ở đây theo đúng ảnh mẫu)
    infoEl.innerHTML = `
        <div class="product__details__text" style="text-align: center;">
            <h4>${product.name}</h4>
            
            <p style="margin-bottom: 30px; font-size: 15px; color: #3d3d3d;">
                ${product.subdesc ? product.subdesc : '暂无简短描述'}
            </p>
            
            <div class="product__details__cart__option" style="justify-content: center; margin-bottom: 30px;">
                <div class="quantity">
                    <div class="pro-qty">
                        <input type="text" value="1">
                    </div>
                </div>
                <a href="contact.html" class="primary-btn" style="background: #000; color: #fff; letter-spacing: 2px; border: none;">联系购买</a>
            </div>
            
            <div class="product__details__last__option">
                <ul style="padding-left: 0; list-style: none;">
                    <li><span>分类:</span> ${product.category}</li>
                    <li><span>标签:</span> ${product.tag || 'Fashion'}</li>
                </ul>
            </div>
        </div>
    `;
    
    // D. Render Description (Mô tả dài) ở phần Tab bên dưới
    if (descBottomEl) {
        descBottomEl.innerText = product.desc ? product.desc : '暂无详细描述 (No description available).';
    }

    initProQty();
    renderRelatedProducts(product);
}

// ==================== 5. RENDER RELATED PRODUCTS ====================
function renderRelatedProducts(currentProduct) {
    const relatedListEl = document.getElementById('related-product-list');
    if (!relatedListEl) return;

    const relatedProducts = PRODUCTS.filter(p => 
        p.category === currentProduct.category && p.id !== currentProduct.id
    );

    const limit = 4;
    const productsToShow = relatedProducts.slice(0, limit);

    if (productsToShow.length === 0) {
        relatedListEl.innerHTML = '<div class="col-12 text-center"><p>暂无相关产品 (No related products).</p></div>';
        return;
    }

    relatedListEl.innerHTML = productsToShow.map(product => createProductHTML(product)).join('');
}

function initProQty() {
    var proQty = $('.pro-qty');
    if(proQty.find('.qtybtn').length > 0) return;

    proQty.prepend('<span class="fa fa-angle-up dec qtybtn"></span>');
    proQty.append('<span class="fa fa-angle-down inc qtybtn"></span>');
    proQty.on('click', '.qtybtn', function () {
        var $button = $(this);
        var oldValue = $button.parent().find('input').val();
        if ($button.hasClass('inc')) {
            var newVal = parseFloat(oldValue) + 1;
        } else {
            if (oldValue > 1) {
                var newVal = parseFloat(oldValue) - 1;
            } else {
                newVal = 1;
            }
        }
        $button.parent().find('input').val(newVal);
    });
}

// ==================== 7. RENDER TRANG CHỦ (HOME PAGE) ====================
function renderHomeProducts() {
    const homeProductContainer = document.querySelector('.product__filter');
    if (!homeProductContainer) return; // Nếu không phải trang chủ thì dừng

    // Xóa nội dung cũ (HTML cứng)
    homeProductContainer.innerHTML = '';

    // Lấy 8 sản phẩm đầu tiên (hoặc logic tùy ý)
    // Ở đây mình lấy ngẫu nhiên hoặc theo thứ tự trong file allproduct.js
    const homeProducts = PRODUCTS.slice(0, 8); 

    // Render HTML
    homeProducts.forEach(product => {
        // Xác định class cho Mixitup (filter) dựa trên tag
        // Nếu tag chứa 'Hot' -> class 'hot-sales'
        // Nếu tag chứa 'New' -> class 'new-arrivals'
        // Mặc định luôn có class 'mix'
        let mixClass = 'mix';
        if (product.tag && product.tag.toLowerCase().includes('new')) {
            mixClass += ' new-arrivals';
        }
        if (product.tag && product.tag.toLowerCase().includes('hot')) {
            mixClass += ' hot-sales';
        }
        if (product.tag && product.tag.toLowerCase().includes('sale')) {
            mixClass += ' hot-sales'; // Giả sử Sale cũng cho vào Hot Sales
        }

        // Tạo nhãn hiển thị trên ảnh
        let labelHtml = '';
        if (product.tag && product.tag.toLowerCase().includes('new')) {
            labelHtml = `<span class="label new">新品</span>`;
        } else if (product.tag && product.tag.toLowerCase().includes('sale')) {
            labelHtml = `<span class="label sale">特价</span>`;
        }

        const html = `
            <div class="col-lg-3 col-md-6 col-sm-6 col-md-6 col-sm-6 ${mixClass}">
                <div class="product__item">
                    <div class="product__item__pic set-bg" style="background-image: url('${product.img}'); background-size: cover;">
                        ${labelHtml}
                        <ul class="product__hover">
                            <li><a href="#"><img src="img/icon/heart.png" alt=""></a></li>
                            <li><a href="shop-details.html?id=${product.id}"><img src="img/icon/search.png" alt=""></a></li>
                        </ul>
                    </div>
                    <div class="product__item__text">
                        <h6>${product.name}</h6>
                        <a href="shop-details.html?id=${product.id}" class="add-cart" style="color: #e53637; font-weight: 700;">+ 查看详情</a>
                        <div class="rating">
                            <i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i><i class="fa fa-star-o"></i>
                        </div>
                    </div>
                </div>
            </div>
        `;
        homeProductContainer.insertAdjacentHTML('beforeend', html);
    });

    // QUAN TRỌNG: Khởi tạo lại Mixitup sau khi render xong HTML
    // Nếu template dùng jQuery Mixitup
    if ($('.product__filter').length > 0) {
        var containerEl = document.querySelector('.product__filter');
        var mixer = mixitup(containerEl);
    }
}

// ==================== 8. XỬ LÝ DEAL OF THE WEEK (TRANG CHỦ) ====================

// 1. Chọn 3 sản phẩm tiêu biểu từ danh sách PRODUCTS (Dựa vào ID)
// ID 6: Set đồ, ID 17: Quần nam, ID 1: Phụ kiện
const dealProductIds = [1, 13, 18, 2];
let dealProductsData = [];

function initDealSection() {
    // Tìm object sản phẩm dựa trên ID
    if (typeof PRODUCTS !== 'undefined') {
        dealProductsData = dealProductIds.map(id => PRODUCTS.find(p => p.id === id)).filter(item => item);
        
        // Nếu tìm thấy sản phẩm, hiển thị sản phẩm đầu tiên (Index 0)
        if (dealProductsData.length > 0) {
            changeDealProduct(0);
        }
    }
}

// 2. Hàm xử lý khi click vào danh mục bên trái
// Lưu ý: Cần gán hàm này vào window để HTML có thể gọi được (do module scope)
window.changeDealProduct = function(index) {
    const product = dealProductsData[index];
    if (!product) return;

    const imgEl = document.getElementById('deal-image');
    const nameEl = document.getElementById('deal-name');
    const linkEl = document.getElementById('deal-link');
    const listItems = document.querySelectorAll('.categories__list li');

    // Cập nhật Active Class cho danh sách
    listItems.forEach(item => item.classList.remove('active'));
    if (listItems[index]) {
        listItems[index].classList.add('active');
    }

    // Hiệu ứng Fade Out
    imgEl.classList.add('fade-out');
    nameEl.classList.add('fade-out');

    // Đợi 300ms rồi đổi dữ liệu
    setTimeout(() => {
        imgEl.src = product.img;
        nameEl.innerText = product.name;
        linkEl.href = `shop-details.html?id=${product.id}`;

        // Hiệu ứng Fade In
        imgEl.classList.remove('fade-out');
        nameEl.classList.remove('fade-out');
    }, 300);
};

// ==================== 6. MAIN INIT ====================
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('product-list')) {
        renderProducts(currentPage);
        renderPagination();
    }
    if (document.getElementById('product-detail-info')) {
        renderProductDetail();
    }
    if (document.querySelector('.product__filter')) {
        renderHomeProducts();
    }
    if (document.getElementById('deal-image')) {
        initDealSection();
    }
});