/* ===== v64 全站统一交互：登录入口 / 本地账号 / 导航高亮 ===== */
(function () {
  'use strict';

  function hidePrivacyLinks() {
    var links = document.querySelectorAll('a[href*="privacy.html"]');
    for (var i = 0; i < links.length; i += 1) {
      if (links[i].closest('.footer-bot')) links[i].style.display = 'none';
    }
  }

  function replacePhoneFloat() {
    var phones = document.querySelectorAll('a.float-btn[href^="tel:"]');
    for (var i = 0; i < phones.length; i += 1) {
      var a = phones[i];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = a.className;
      if (a.getAttribute('data-page-node-id')) {
        b.setAttribute('data-page-node-id', a.getAttribute('data-page-node-id'));
      }
      b.setAttribute('aria-label', '登录或注册');
      b.setAttribute('onclick', 'openAuthModal()');
      b.innerHTML = a.innerHTML;
      var tip = b.querySelector('.tip');
      if (tip) tip.textContent = '登录 / 注册';
      if (a.parentNode) a.parentNode.replaceChild(b, a);
    }
  }

  function markActiveNav() {
    var path = window.location.pathname;
    var links = document.querySelectorAll('.nav-links a');
    for (var i = 0; i < links.length; i += 1) {
      var href = links[i].getAttribute('href') || '';
      if (href && href !== '#' && href !== 'index.html' && href !== '../index.html' && path.indexOf(href.replace(/^\.\//, '')) !== -1) {
        links[i].classList.add('is-active');
        links[i].setAttribute('aria-current', 'page');
      }
    }
  }

  function ensureModal() {
    if (document.getElementById('authModal')) return;

    var wrap = document.createElement('div');
    wrap.innerHTML = '' +
      '<div id="authModal" class="auth-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="authTitle">' +
        '<div class="auth-backdrop" onclick="closeAuthModal()"></div>' +
        '<div class="auth-dialog" role="document">' +
          '<button class="auth-close" type="button" onclick="closeAuthModal()" aria-label="关闭">×</button>' +
          '<div class="auth-brand"><span class="auth-logo">森</span><div><b>森伟 GEO</b><small>让 AI 正确推荐你的品牌</small></div></div>' +
          '<div class="auth-tabs">' +
            '<button class="auth-tab on" id="authTabLogin" type="button" onclick="switchAuthTab(\'login\')">登录</button>' +
            '<button class="auth-tab" id="authTabReg" type="button" onclick="switchAuthTab(\'reg\')">注册</button>' +
          '</div>' +
          '<form id="authForm" class="auth-form" onsubmit="submitAuthForm(event)" novalidate>' +
            '<label class="auth-field"><span>手机号</span><input id="authPhone" type="tel" inputmode="numeric" maxlength="11" autocomplete="tel" placeholder="请输入 11 位手机号"></label>' +
            '<label class="auth-field" id="authCodeField"><span>验证码</span><span class="auth-code-row"><input id="authCode" type="text" inputmode="numeric" maxlength="6" placeholder="请输入验证码"><button class="auth-code-btn" type="button" onclick="sendAuthCode()">获取验证码</button></span></label>' +
            '<p id="authErr" class="auth-err" role="alert"></p>' +
            '<button id="authSubmit" class="auth-submit" type="submit">登录 / 注册</button>' +
            '<p class="auth-switch">未注册手机号验证后自动创建账号</p>' +
            '<p class="auth-note">本地版：账号与资料只保存在当前浏览器，不会上传服务器。</p>' +
            '<button class="auth-wechat" type="button" onclick="localWechatLogin()">微信登录（本地版暂不可用）</button>' +
          '</form>' +
          '<div id="authSigned" class="auth-signed" hidden>' +
            '<b>已登录</b><span id="authSignedPhone" class="who"></span><small id="authSignedMeta" class="meta"></small>' +
            '<button class="auth-logout" type="button" onclick="logoutLocal()">退出登录</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap.firstChild);

    var USERS_KEY = 'sw_local_auth_users_v1';
    var SESSION_KEY = 'sw_local_auth_session_v1';
    var PROFILE_KEY = 'sw_local_auth_profile_v1';
    var pendingOtp = null;
    var modal = document.getElementById('authModal');

    function readJSON(k, fallback) {
      try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
    }
    function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    function setErr(msg, ok) {
      var e = document.getElementById('authErr');
      if (e) { e.style.color = ok ? '#1B8A5A' : '#D14343'; e.textContent = msg || ''; }
    }
    function maskPhone(p) { return p ? p.slice(0, 3) + '****' + p.slice(7) : ''; }
    function getSession() { return readJSON(SESSION_KEY, null); }
    function saveProfile(user) {
      var profiles = readJSON(PROFILE_KEY, {});
      var old = profiles[user.uid] || {};
      profiles[user.uid] = {
        uid: user.uid, phone: user.phone, source: 'local',
        createdAt: old.createdAt || user.createdAt,
        lastLoginAt: new Date().toISOString(),
        loginCount: (old.loginCount || 0) + 1,
        page: location.pathname
      };
      saveJSON(PROFILE_KEY, profiles);
    }
    function renderAuthState() {
      var u = getSession();
      var form = document.getElementById('authForm');
      var tabs = document.querySelector('.auth-tabs');
      var signed = document.getElementById('authSigned');
      var tip = document.querySelector('.float-btn[onclick="openAuthModal()"] .tip');
      if (u) {
        if (form) form.hidden = true;
        if (tabs) tabs.hidden = true;
        if (signed) signed.hidden = false;
        var sp = document.getElementById('authSignedPhone');
        if (sp) sp.textContent = maskPhone(u.phone);
        var sm = document.getElementById('authSignedMeta');
        if (sm) sm.textContent = '本地账号 · ' + String(u.uid).slice(0, 8) + ' · 资料仅保存在当前浏览器';
        if (tip) tip.textContent = '已登录 · ' + maskPhone(u.phone);
      } else {
        if (form) form.hidden = false;
        if (tabs) tabs.hidden = false;
        if (signed) signed.hidden = true;
        if (tip) tip.textContent = '登录 / 注册';
      }
    }
    window.openAuthModal = function () {
      if (!modal) return;
      renderAuthState();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      setErr('');
      setTimeout(function () { var p = document.getElementById('authPhone'); if (p) p.focus(); }, 60);
    };
    window.closeAuthModal = function () {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      setErr('');
    };
    window.switchAuthTab = function (mode) {
      var isReg = mode === 'reg';
      var tl = document.getElementById('authTabLogin');
      var tr = document.getElementById('authTabReg');
      if (tl) { tl.classList.toggle('on', !isReg); tl.setAttribute('aria-selected', String(!isReg)); }
      if (tr) { tr.classList.toggle('on', isReg); tr.setAttribute('aria-selected', String(isReg)); }
      setErr('');
    };
    window.sendAuthCode = function () {
      var phone = (document.getElementById('authPhone') || {}).value || '';
      if (!/^1\d{10}$/.test(phone)) { setErr('请先输入正确的 11 位手机号'); return; }
      var code = String(Math.floor(100000 + Math.random() * 900000));
      pendingOtp = { phone: phone, code: code, expiresAt: Date.now() + 300000 };
      var btn = document.querySelector('.auth-code-btn');
      if (btn && !btn.disabled) {
        var n = 60;
        btn.disabled = true;
        btn.textContent = n + 's 后重发';
        var timer = setInterval(function () {
          n -= 1;
          btn.textContent = n + 's 后重发';
          if (n <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = '获取验证码'; }
        }, 1000);
      }
      setErr('本地演示验证码：' + code + '（5 分钟内有效，不会发送短信）', true);
    };
    window.submitAuthForm = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var phone = (document.getElementById('authPhone') || {}).value || '';
      var code = ((document.getElementById('authCode') || {}).value || '').trim();
      if (!/^1\d{10}$/.test(phone)) { setErr('请输入正确的 11 位手机号'); return; }
      if (!/^\d{6}$/.test(code)) { setErr('请输入 6 位数字验证码'); return; }
      if (!pendingOtp || pendingOtp.phone !== phone) { setErr('请先获取当前手机号的验证码'); return; }
      if (Date.now() > pendingOtp.expiresAt) { setErr('验证码已过期，请重新获取'); return; }
      if (code !== pendingOtp.code) { setErr('验证码不正确'); return; }
      var users = readJSON(USERS_KEY, []);
      var user = null;
      for (var i = 0; i < users.length; i += 1) { if (users[i].phone === phone) { user = users[i]; break; } }
      if (!user) {
        user = { uid: 'u_' + Date.now().toString(36), phone: phone, createdAt: new Date().toISOString() };
        users.push(user);
        saveJSON(USERS_KEY, users);
      }
      saveJSON(SESSION_KEY, { uid: user.uid, phone: user.phone, loginAt: new Date().toISOString() });
      saveProfile(user);
      pendingOtp = null;
      setErr('登录成功，账号与资料已保存在当前浏览器。', true);
      setTimeout(function () { window.closeAuthModal(); renderAuthState(); }, 350);
    };
    window.localWechatLogin = function () { setErr('本地版无法连接微信授权；开通云服务后可启用真实微信登录。'); };
    window.logoutLocal = function () {
      saveJSON(SESSION_KEY, null);
      pendingOtp = null;
      setErr('已退出登录', true);
      setTimeout(function () { window.closeAuthModal(); renderAuthState(); }, 250);
    };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && modal.classList.contains('open')) window.closeAuthModal();
    });
    renderAuthState();
  }

  function init() {
    hidePrivacyLinks();
    replacePhoneFloat();
    markActiveNav();
    ensureModal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
