// AI Ninja Sidebar 2.0 - Core Script

document.addEventListener('DOMContentLoaded', () => {
  console.log('AI Ninja Sidebar 2.0 initialized.');

  const aiServiceFrame = document.getElementById('aiServiceFrame');
  const aiServiceSelector = document.getElementById('aiServiceSelector');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const fallbackScreen = document.getElementById('fallbackScreen');

  // Custom Dropdown Elements
  const customSelectTrigger = document.getElementById('customSelectTrigger');
  const customSelectMenu = document.getElementById('customSelectMenu');
  const triggerIcon = document.getElementById('triggerIcon');
  const triggerModelName = document.getElementById('triggerModelName');
  const triggerNinjaTitle = document.getElementById('triggerNinjaTitle');
  const menuItems = document.querySelectorAll('#customSelectMenu .menu-item');

  // Toolbar & Favorites Elements
  const favoriteModelsBtn = document.getElementById('favoriteModelsBtn');
  const favoritesBar = document.getElementById('favoritesBar');
  const favPills = document.querySelectorAll('.fav-pill');

  const refreshFrameBtn = document.getElementById('refreshFrameBtn');
  const togglePromptLibBtn = document.getElementById('togglePromptLibBtn');
  const openInNewTabButton = document.getElementById('openInNewTabButton');

  // User Prompt Vault Drawer Elements
  const promptLibraryDrawer = document.getElementById('promptLibraryDrawer');
  const closePromptDrawerBtn = document.getElementById('closePromptDrawerBtn');
  const userPromptsContainer = document.getElementById('userPromptsContainer');
  const promptSearchInput = document.getElementById('promptSearchInput');

  // Add/Edit Prompt Form Elements
  const addPromptBtn = document.getElementById('addPromptBtn');
  const addPromptForm = document.getElementById('addPromptForm');
  const formTitle = document.getElementById('formTitle');
  const newPromptTitleInput = document.getElementById('newPromptTitleInput');
  const newPromptTextInput = document.getElementById('newPromptTextInput');
  const savePromptBtn = document.getElementById('savePromptBtn');
  const cancelPromptBtn = document.getElementById('cancelPromptBtn');

  // Fallback Screen Action Buttons
  const openLoginTabBtn = document.getElementById('openLoginTabBtn');
  const retryFrameBtn = document.getElementById('retryFrameBtn');

  // Toast Element
  const ninjaToast = document.getElementById('ninjaToast');
  const toastMsg = document.getElementById('toastMsg');

  const STORAGE_KEY_SERVICE = 'lastAiNinjaService';
  const STORAGE_KEY_PROMPTS = 'ninjaUserPrompts';
  let loadingTimeout = null;

  // Default User Prompts if empty
  const DEFAULT_PROMPTS = [
    { id: 'p1', title: 'شرح كود برمجي', icon: '💡', text: 'اشرح لي هذا الكود بالتفصيل خطوة بخطوة وبطريقة سهلة ومبسطة:\n' },
    { id: 'p2', title: 'فحص وإصلاح الأخطاء', icon: '🛠️', text: 'افحص هذا الكود، اكتشف الأخطاء والثغرات المحتملة، وقم بإعادة صياغته (Refactor) بأفضل الممارسات:\n' },
    { id: 'p3', title: 'تلخيص في نقاط', icon: '📌', text: 'قم بتلخيص هذا النص في 5 نقاط رئيسية واضحة ومباشرة:\n' },
    { id: 'p4', title: 'إعادة صياغة احترافية', icon: '✍️', text: 'أعد صياغة هذا النص بلغة عربية احترافية، بليغة، وخالية من الأخطاء اللغوية:\n' }
  ];

  let userPrompts = [];
  let editingPromptId = null;

  // --- 1. Service Selector & Frame Loading ---

  function loadService(url) {
    if (!aiServiceFrame) return;

    showLoading();
    hideFallback();

    aiServiceFrame.src = 'about:blank';

    setTimeout(() => {
      aiServiceFrame.src = url;
    }, 40);

    chrome.storage?.local?.set({ [STORAGE_KEY_SERVICE]: url }, () => {
      console.log('Saved Ninja AI service:', url);
    });
  }

  function showLoading() {
    if (loadingIndicator) {
      loadingIndicator.style.opacity = '1';
      loadingIndicator.style.visibility = 'visible';
    }

    clearTimeout(loadingTimeout);
    loadingTimeout = setTimeout(() => {
      if (loadingIndicator && loadingIndicator.style.visibility !== 'hidden') {
        hideLoading();
        showFallback();
      }
    }, 18000);
  }

  function hideLoading() {
    if (loadingIndicator) {
      loadingIndicator.style.opacity = '0';
      loadingIndicator.style.visibility = 'hidden';
    }
    clearTimeout(loadingTimeout);
  }

  function showFallback() {
    if (fallbackScreen) {
      fallbackScreen.classList.remove('hidden');
    }
  }

  function hideFallback() {
    if (fallbackScreen) {
      fallbackScreen.classList.add('hidden');
    }
  }

  if (aiServiceFrame) {
    aiServiceFrame.onload = () => {
      if (aiServiceFrame.src !== 'about:blank') {
        hideLoading();
        hideFallback();
      }
    };

    aiServiceFrame.onerror = () => {
      hideLoading();
      showFallback();
    };
  }

  // --- 2. Interactive Custom Dropdown Logic ---

  function updateCustomTriggerUI(item) {
    if (!item) return;

    const icon = item.getAttribute('data-icon') || '⚡';
    const name = item.getAttribute('data-name') || 'ChatGPT';
    const title = item.getAttribute('data-title') || 'الساموراي';

    if (triggerIcon) triggerIcon.textContent = icon;
    if (triggerModelName) triggerModelName.textContent = name;
    if (triggerNinjaTitle) triggerNinjaTitle.textContent = title;

    menuItems.forEach(el => el.classList.remove('active'));
    item.classList.add('active');

    favPills.forEach(pill => {
      if (pill.getAttribute('data-value') === item.getAttribute('data-value')) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  function selectModelByUrl(url) {
    let matchedItem = Array.from(menuItems).find(item => item.getAttribute('data-value') === url);
    if (!matchedItem) {
      matchedItem = menuItems[0];
    }

    const value = matchedItem.getAttribute('data-value');
    if (aiServiceSelector) {
      aiServiceSelector.value = value;
    }

    updateCustomTriggerUI(matchedItem);
    loadService(value);
  }

  if (customSelectTrigger && customSelectMenu) {
    customSelectTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isClosed = customSelectMenu.classList.contains('closed');
      if (isClosed) {
        customSelectMenu.classList.remove('closed');
        customSelectTrigger.classList.add('active');
      } else {
        customSelectMenu.classList.add('closed');
        customSelectTrigger.classList.remove('active');
      }
    });

    document.addEventListener('click', (e) => {
      if (!customSelectTrigger.contains(e.target) && !customSelectMenu.contains(e.target)) {
        customSelectMenu.classList.add('closed');
        customSelectTrigger.classList.remove('active');
      }
    });

    menuItems.forEach((item) => {
      item.addEventListener('click', () => {
        const url = item.getAttribute('data-value');
        if (aiServiceSelector) {
          aiServiceSelector.value = url;
        }

        updateCustomTriggerUI(item);
        customSelectMenu.classList.add('closed');
        customSelectTrigger.classList.remove('active');
        loadService(url);
      });
    });
  }

  favPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const url = pill.getAttribute('data-value');
      selectModelByUrl(url);
    });
  });

  if (favoriteModelsBtn && favoritesBar) {
    favoriteModelsBtn.addEventListener('click', () => {
      favoritesBar.classList.toggle('closed');
    });
  }

  chrome.storage?.local?.get([STORAGE_KEY_SERVICE], (result) => {
    const savedService = result[STORAGE_KEY_SERVICE] || 'https://chatgpt.com/';
    selectModelByUrl(savedService);
  });

  // --- 3. User Personal Prompt Vault Manager ---

  function loadUserPrompts() {
    chrome.storage?.local?.get([STORAGE_KEY_PROMPTS], (result) => {
      if (result[STORAGE_KEY_PROMPTS] && Array.isArray(result[STORAGE_KEY_PROMPTS]) && result[STORAGE_KEY_PROMPTS].length > 0) {
        userPrompts = result[STORAGE_KEY_PROMPTS];
      } else {
        userPrompts = [...DEFAULT_PROMPTS];
        saveUserPrompts();
      }
      renderUserPrompts();
    });
  }

  function saveUserPrompts() {
    chrome.storage?.local?.set({ [STORAGE_KEY_PROMPTS]: userPrompts }, () => {
      console.log('Saved user prompts to storage.');
    });
  }

  function renderUserPrompts(filter = '') {
    if (!userPromptsContainer) return;

    userPromptsContainer.innerHTML = '';
    const query = filter.toLowerCase().trim();

    const filtered = userPrompts.filter(p => 
      p.title.toLowerCase().includes(query) || p.text.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      userPromptsContainer.innerHTML = '<div style="text-align:center; padding: 20px; font-size: 12px; color: var(--ninja-text-dim);">لا توجد تعاويذ مضافة بحافظتك حتى الآن. 🥷</div>';
      return;
    }

    filtered.forEach((p, index) => {
      const card = document.createElement('div');
      card.className = 'user-prompt-card';
      card.style.animationDelay = `${index * 0.05}s`;
      card.innerHTML = `
        <div class="card-top">
          <div class="card-title-group">
            <span class="card-icon">${p.icon || '⚡'}</span>
            <span class="card-title-text">${escapeHtml(p.title)}</span>
          </div>
          <div class="card-actions">
            <button class="card-btn card-edit-btn" title="تعديل">✏️</button>
            <button class="card-btn card-delete-btn" title="حذف">🗑️</button>
          </div>
        </div>
        <div class="card-preview">${escapeHtml(p.text)}</div>
      `;

      // Copy on click card
      card.addEventListener('click', (e) => {
        // Prevent trigger if clicking action buttons
        if (e.target.closest('.card-actions')) return;

        copyToClipboard(p.text, `تم نسخ "${p.title}" بنجاح! ⚡`);
        if (promptLibraryDrawer) promptLibraryDrawer.classList.add('closed');
      });

      // Edit Button
      const editBtn = card.querySelector('.card-edit-btn');
      if (editBtn) {
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openEditPromptForm(p);
        });
      }

      // Delete Button
      const deleteBtn = card.querySelector('.card-delete-btn');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deletePrompt(p.id);
        });
      }

      userPromptsContainer.appendChild(card);
    });
  }

  function openAddPromptForm() {
    editingPromptId = null;
    if (formTitle) formTitle.textContent = '✨ إضافة تعويذة جديدة';
    if (newPromptTitleInput) newPromptTitleInput.value = '';
    if (newPromptTextInput) newPromptTextInput.value = '';
    if (addPromptForm) addPromptForm.classList.remove('closed');
    if (newPromptTitleInput) newPromptTitleInput.focus();
  }

  function openEditPromptForm(prompt) {
    editingPromptId = prompt.id;
    if (formTitle) formTitle.textContent = '✏️ تعديل التعويذة';
    if (newPromptTitleInput) newPromptTitleInput.value = prompt.title;
    if (newPromptTextInput) newPromptTextInput.value = prompt.text;
    if (addPromptForm) addPromptForm.classList.remove('closed');
    if (newPromptTitleInput) newPromptTitleInput.focus();
  }

  function closePromptForm() {
    if (addPromptForm) addPromptForm.classList.add('closed');
    editingPromptId = null;
  }

  function savePrompt() {
    const title = newPromptTitleInput ? newPromptTitleInput.value.trim() : '';
    const text = newPromptTextInput ? newPromptTextInput.value.trim() : '';

    if (!title || !text) {
      showToast('يرجى ملء العنوان ونص التعويذة.');
      return;
    }

    if (editingPromptId) {
      // Update existing
      const index = userPrompts.findIndex(p => p.id === editingPromptId);
      if (index !== -1) {
        userPrompts[index].title = title;
        userPrompts[index].text = text;
        showToast('تم تحديث التعويذة بنجاح! ⚡');
      }
    } else {
      // Add new
      const icons = ['⚡', '💡', '🛠️', '🎯', '🚀', '✍️', '🧠', '🌐', '📌'];
      const randomIcon = icons[Math.floor(Math.random() * icons.length)];

      const newPrompt = {
        id: 'p_' + Date.now(),
        title,
        icon: randomIcon,
        text
      };
      userPrompts.unshift(newPrompt);
      showToast('تمت إضافة التعويذة للحافظة! ✨');
    }

    saveUserPrompts();
    renderUserPrompts(promptSearchInput ? promptSearchInput.value : '');
    closePromptForm();
  }

  function deletePrompt(id) {
    userPrompts = userPrompts.filter(p => p.id !== id);
    saveUserPrompts();
    renderUserPrompts(promptSearchInput ? promptSearchInput.value : '');
    showToast('تم حذف التعويذة. 🗑️');
  }

  // Event Listeners for Prompt Vault
  if (addPromptBtn) addPromptBtn.addEventListener('click', openAddPromptForm);
  if (cancelPromptBtn) cancelPromptBtn.addEventListener('click', closePromptForm);
  if (savePromptBtn) savePromptBtn.addEventListener('click', savePrompt);

  if (promptSearchInput) {
    promptSearchInput.addEventListener('input', (e) => {
      renderUserPrompts(e.target.value);
    });
  }

  if (togglePromptLibBtn) {
    togglePromptLibBtn.addEventListener('click', () => {
      if (promptLibraryDrawer) {
        promptLibraryDrawer.classList.toggle('closed');
      }
    });
  }

  if (closePromptDrawerBtn) {
    closePromptDrawerBtn.addEventListener('click', () => {
      if (promptLibraryDrawer) {
        promptLibraryDrawer.classList.add('closed');
      }
    });
  }

  // Load User Prompts on Start
  loadUserPrompts();

  // --- 4. Action Buttons & Helpers ---

  if (refreshFrameBtn) {
    refreshFrameBtn.addEventListener('click', () => {
      const currentUrl = aiServiceSelector ? aiServiceSelector.value : 'https://chatgpt.com/';
      loadService(currentUrl);
      showToast('تمت إعادة استدعاء الحليف! 🔄');
    });
  }

  if (openInNewTabButton) {
    openInNewTabButton.addEventListener('click', () => {
      const url = aiServiceSelector ? aiServiceSelector.value : 'https://chatgpt.com/';
      openTab(url);
    });
  }

  if (openLoginTabBtn) {
    openLoginTabBtn.addEventListener('click', () => {
      const currentUrl = aiServiceSelector ? aiServiceSelector.value : 'https://chatgpt.com/';
      openTab(currentUrl);
    });
  }

  if (retryFrameBtn) {
    retryFrameBtn.addEventListener('click', () => {
      const currentUrl = aiServiceSelector ? aiServiceSelector.value : 'https://chatgpt.com/';
      loadService(currentUrl);
    });
  }

  function openTab(url) {
    try {
      chrome.tabs.create({ url });
    } catch (e) {
      window.open(url, '_blank');
    }
  }

  function copyToClipboard(text, successMessage) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMessage);
    }).catch((err) => {
      console.error('Clipboard copy failed:', err);
      showToast('تعذر النسخ للحافظة تلقائياً.');
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!ninjaToast || !toastMsg) return;

    toastMsg.textContent = msg;
    ninjaToast.classList.remove('hidden');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      ninjaToast.classList.add('hidden');
    }, 2800);
  }
});
