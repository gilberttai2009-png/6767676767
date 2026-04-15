// JavaScript source code
// 初始化 Supabase
const _supabase = supabase.createClient('https://pyeyqistxmbczavrtqpl.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5ZXlxaXN0eG1iY3phdnJ0cXBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyMjQ0MjMsImV4cCI6MjA5MTgwMDQyM30.RV1pitpi2hlAHe2fREUYtCKD995NVakHWqSAQyHyJEA')

// 發文功能 (含圖片上傳)
async function uploadPost() {
    const file = document.getElementById('imageInput').files[0];
    const content = document.getElementById('textContent').value;

    // 1. 上傳圖片
    const fileName = Date.now() + '_' + file.name;
    const { data: uploadData, error: uploadError } = await _supabase.storage
        .from('post-images')
        .upload(fileName, file);

    if (uploadError) return alert('圖片上傳失敗');

    // 2. 取得圖片網址
    const { data: { publicUrl } } = _supabase.storage
        .from('post-images')
        .getPublicUrl(fileName);

    // 3. 寫入資料庫
    const { error: dbError } = await _supabase
        .from('posts')
        .insert([{ content: content, image_url: publicUrl }]);

    if (dbError) alert('發文失敗');
    else alert('發文成功！');
}

// 頁面載入後自動執行抓取
window.onload = function () {
    fetchPosts();
};

async function fetchPosts() {
    // 從資料庫抓取所有貼文，按時間由新到舊排序
    const { data, error } = await _supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('抓取資料出錯:', error);
        return;
    }

    const container = document.getElementById('posts-container');
    container.innerHTML = ''; // 先清空舊內容

    // 將資料逐筆轉換成 HTML
    data.forEach(post => {
        const postElement = document.createElement('div');
        postElement.style.border = '1px solid #ddd';
        postElement.style.margin = '10px 0';
        postElement.style.padding = '10px';

        postElement.innerHTML = `
            <p>${post.content}</p>
            ${post.image_url ? `<img src="${post.image_url}" style="max-width: 300px; display: block; margin-top: 10px;">` : ''}
            <small>發布時間：${new Date(post.created_at).toLocaleString()}</small>
        `;
        container.appendChild(postElement);
    });
}

// --- 1. 註冊功能 ---
async function handleSignUp() {
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const { data, error } = await _supabase.auth.signUp({ email, password });

    if (error) alert("註冊失敗: " + error.message);
    else alert("註冊成功！請去信箱收驗證信（若有開啟驗證）");
}

// --- 2. 登入功能 ---
async function handleLogin() {
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const { data, error } = await _supabase.auth.signInWithPassword({ email, password });

    if (error) alert("登入失敗: " + error.message);
    else {
        alert("登入成功！");
        checkUser(); // 更新介面狀態
    }
}

// --- 3. 檢查登入狀態 ---
async function checkUser() {
    const { data: { user } } = await _supabase.auth.getUser();
    const statusText = document.getElementById('userStatus');
    const logoutBtn = document.getElementById('logoutBtn');

    if (user) {
        statusText.innerText = `目前狀態：已登入 (${user.email})`;
        logoutBtn.style.display = 'inline';
        // 登入後才顯示發文表單 (可選)
    } else {
        statusText.innerText = "目前狀態：未登入";
        logoutBtn.style.display = 'none';
    }
}

// --- 4. 登出功能 ---
async function handleLogout() {
    await _supabase.auth.signOut();
    alert("已登出");
    checkUser();
}

// 頁面載入時檢查一次狀態
window.addEventListener('load', () => {
    checkUser();
    fetchPosts(); // 你原本的抓取貼文函數
});
