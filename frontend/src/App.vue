<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import LoginView from './components/LoginView.vue';
import AppSidebar from './components/AppSidebar.vue';
import BoardView from './components/BoardView.vue';
import AffairFormDrawer from './components/AffairFormDrawer.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';
import ToastStack from './components/ToastStack.vue';
import { affairsApi, authApi, systemApi } from './api/affairs.js';
import { TOKEN_KEY, USER_KEY } from './constants.js';

/* ============================================================
   全局状态：登录用户、事务列表、筛选条件、抽屉 / 弹窗、提示
   ============================================================ */
const booting = ref(true);
const user = ref(readUser());
const token = ref(localStorage.getItem(TOKEN_KEY) || '');

// 登录页
const loginUsers = ref([]);
const loginLoading = ref(false);
const loginError = ref('');
const loginSubmittingId = ref(null);

// 主界面
const affairs = ref([]);
const total = ref(0);
const listLoading = ref(false);
const listError = ref('');
const filterType = ref('all');
const filterStatus = ref('all');
const keyword = ref('');
const health = ref('checking');

// 抽屉表单
const drawerOpen = ref(false);
const drawerMode = ref('create');
const drawerAffair = ref(null);
const drawerSubmitting = ref(false);
const drawerErrors = ref({});

// 删除确认
const confirmOpen = ref(false);
const confirmAffair = ref(null);
const confirmBusy = ref(false);
const confirmError = ref('');

// 提示
const toasts = ref([]);
let toastSeq = 0;
let listController = null;

const isLoggedIn = computed(() => Boolean(user.value && token.value));

function toast(message, type = 'success') {
  const id = ++toastSeq;
  toasts.value.push({ id, message, type });
  if (toasts.value.length > 4) toasts.value.shift();
}

function dismissToast(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

/* ============================================================
   登录态持久化
   ============================================================ */
function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
}

function saveSession(nextUser, nextToken) {
  user.value = nextUser;
  token.value = nextToken;
  localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  localStorage.setItem(TOKEN_KEY, nextToken);
}

function clearSession() {
  user.value = null;
  token.value = '';
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

/** 令牌过期或失效时回到登录页，并提示原因 */
function handleAuthExpired(message = '登录已过期，请重新选择账号') {
  if (!token.value) return;
  clearSession();
  closeDrawer();
  loginError.value = '';
  toast(message, 'info');
}

/* ============================================================
   启动：检查本地令牌是否仍有效
   ============================================================ */
onMounted(async () => {
  if (token.value) {
    try {
      const { user: me } = await authApi.me();
      user.value = me;
      localStorage.setItem(USER_KEY, JSON.stringify(me));
    } catch (err) {
      if (err.status === 401) clearSession();
      // 网络错误时保留本地登录态，进入主界面后由列表请求给出错误提示
    }
  }
  booting.value = false;
  if (isLoggedIn.value) {
    refreshAffairs();
    checkHealth();
  } else {
    loadLoginUsers();
  }
});

/* ============================================================
   登录页
   ============================================================ */
async function loadLoginUsers() {
  loginLoading.value = true;
  loginError.value = '';
  try {
    loginUsers.value = await authApi.users();
  } catch (err) {
    loginError.value = err.message;
  } finally {
    loginLoading.value = false;
  }
}

async function handleLogin(target) {
  if (loginSubmittingId.value !== null) return;
  loginSubmittingId.value = target.id;
  loginError.value = '';
  try {
    const data = await authApi.login(target.id);
    saveSession(data.user, data.token);
    await refreshAffairs();
    checkHealth();
    toast(`欢迎，${data.user.displayName}`, 'success');
  } catch (err) {
    loginError.value = err.message;
  } finally {
    loginSubmittingId.value = null;
  }
}

async function handleLogout() {
  try {
    await authApi.logout();
  } catch {
    // 即使请求失败（如令牌已失效）也在本地退出
  }
  clearSession();
  affairs.value = [];
  total.value = 0;
  keyword.value = '';
  filterType.value = 'all';
  filterStatus.value = 'all';
  loadLoginUsers();
}

/* ============================================================
   列表查询：GET /api/affairs?type=&status=&keyword=
   ============================================================ */
async function refreshAffairs() {
  if (!token.value) return;
  listController?.abort();
  const controller = new AbortController();
  listController = controller;

  listLoading.value = true;
  listError.value = '';
  try {
    const params = {};
    if (filterType.value !== 'all') params.type = filterType.value;
    if (filterStatus.value !== 'all') params.status = filterStatus.value;
    if (keyword.value) params.keyword = keyword.value;

    const data = await affairsApi.list(params, controller.signal);
    if (controller.signal.aborted) return;
    affairs.value = data.items;
    total.value = data.total;
  } catch (err) {
    if (err.name === 'AbortError') return;
    if (err.status === 401) return handleAuthExpired();
    listError.value = err.message;
    if (affairs.value.length > 0) toast(`刷新失败：${err.message}`, 'error');
  } finally {
    if (listController === controller) listLoading.value = false;
  }
}

async function checkHealth() {
  health.value = 'checking';
  try {
    const data = await systemApi.health();
    health.value = data.status === 'ok' && data.db === 'connected' ? 'ok' : 'down';
  } catch {
    health.value = 'down';
  }
}

function setType(type) {
  if (filterType.value === type) return;
  filterType.value = type;
  refreshAffairs();
}

function setStatus(status) {
  if (filterStatus.value === status) return;
  filterStatus.value = status;
  refreshAffairs();
}

function setKeyword(value) {
  keyword.value = value;
  refreshAffairs();
}

/* ============================================================
   新增 / 编辑抽屉
   ============================================================ */
function openCreate() {
  drawerMode.value = 'create';
  drawerAffair.value = null;
  drawerErrors.value = {};
  drawerOpen.value = true;
}

function openEdit(affair) {
  drawerMode.value = 'edit';
  drawerAffair.value = { ...affair };
  drawerErrors.value = {};
  drawerOpen.value = true;
}

function closeDrawer() {
  if (drawerSubmitting.value) return;
  drawerOpen.value = false;
}

function closeDrawerAfterSubmit() {
  drawerSubmitting.value = false;
  drawerOpen.value = false;
  drawerErrors.value = {};
}

async function handleDrawerSubmit(values) {
  if (drawerSubmitting.value) return;
  drawerSubmitting.value = true;
  drawerErrors.value = {};

  const isEdit = drawerMode.value === 'edit';
  const editingId = drawerAffair.value?.id;

  try {
    if (isEdit) {
      await affairsApi.update(editingId, values);
      toast('修改已保存');
    } else {
      await affairsApi.create(values);
      toast('新事务已发布');
    }
    closeDrawerAfterSubmit();
    filterType.value = 'all';
    filterStatus.value = 'all';
    await refreshAffairs();
    await checkHealth();
  } catch (err) {
    if (err.status === 401) {
      closeDrawerAfterSubmit();
      return handleAuthExpired('登录已过期，请重新登录后再试');
    }
    if (err.status === 404) {
      closeDrawerAfterSubmit();
      await refreshAffairs();
      return toast('这条事务已不存在，列表已刷新', 'error');
    }
    if (err.status === 403) {
      closeDrawerAfterSubmit();
      return toast(err.message || '没有权限执行该操作', 'error');
    }
    if (err.errors) {
      // 后端字段级校验错误 → 回显到对应输入框
      drawerErrors.value = { ...err.errors };
      toast(err.message || '参数校验失败，请检查表单', 'error');
    } else {
      drawerErrors.value = { _form: err.message || '保存失败，请稍后重试' };
    }
    drawerSubmitting.value = false;
  }
}

/* ============================================================
   删除：二次确认 → DELETE /api/affairs/:id
   ============================================================ */
function askRemove(affair) {
  confirmAffair.value = affair;
  confirmError.value = '';
  confirmOpen.value = true;
}

function cancelRemove() {
  if (confirmBusy.value) return;
  confirmOpen.value = false;
}

async function confirmRemove() {
  if (!confirmAffair.value || confirmBusy.value) return;
  confirmBusy.value = true;
  confirmError.value = '';
  const target = confirmAffair.value;
  try {
    await affairsApi.remove(target.id);
    confirmOpen.value = false;
    toast(`已删除「${target.title}」`);
    await refreshAffairs();
  } catch (err) {
    if (err.status === 401) {
      confirmOpen.value = false;
      return handleAuthExpired('登录已过期，请重新登录后再试');
    }
    if (err.status === 404) {
      confirmOpen.value = false;
      await refreshAffairs();
      return toast('这条事务已不存在，列表已刷新', 'error');
    }
    confirmError.value = err.message || '删除失败，请稍后重试';
  } finally {
    confirmBusy.value = false;
  }
}

watch(confirmOpen, (open) => {
  if (!open) confirmAffair.value = null;
});
</script>

<template>
  <!-- 首屏：恢复会话中，避免闪一下登录页 -->
  <div v-if="booting" class="boot" aria-busy="true" aria-label="正在加载">
    <span class="boot__seal">班</span>
    <p class="boot__text">正在翻开班务簿…</p>
  </div>

  <template v-else>
    <!-- 未登录：选择演示账号 -->
    <LoginView
      v-if="!isLoggedIn"
      :users="loginUsers"
      :loading="loginLoading"
      :submitting-id="loginSubmittingId"
      :error="loginError"
      @login="handleLogin"
      @retry="loadLoginUsers"
    />

    <!-- 已登录：侧栏 + 事务看板 -->
    <div v-else class="shell">
      <div class="shell__side">
        <AppSidebar
          :items="affairs"
          :type="filterType"
          :status="filterStatus"
          :health="health"
          @change-type="setType"
          @change-status="setStatus"
          @create="openCreate"
          @check-health="checkHealth"
        />
      </div>
      <BoardView
        :items="affairs"
        :total="total"
        :loading="listLoading"
        :error="listError"
        :user="user"
        :type="filterType"
        :status="filterStatus"
        :keyword="keyword"
        @change-type="setType"
        @change-status="setStatus"
        @search="setKeyword"
        @refresh="refreshAffairs"
        @create="openCreate"
        @edit="openEdit"
        @remove="askRemove"
        @logout="handleLogout"
      />
    </div>

    <!-- 新增 / 编辑抽屉 -->
    <AffairFormDrawer
      v-if="drawerOpen"
      :mode="drawerMode"
      :affair="drawerAffair"
      :current-user-name="user?.displayName || ''"
      :submitting="drawerSubmitting"
      :server-errors="drawerErrors"
      @submit="handleDrawerSubmit"
      @cancel="closeDrawer"
      @clear-errors="drawerErrors = {}"
    />

    <!-- 删除确认 -->
    <ConfirmDialog
      :open="confirmOpen"
      title="确定删除这条事务吗？"
      :message="confirmAffair ? `「${confirmAffair.title}」删除后将无法恢复，数据库中的记录会一并移除。` : ''"
      confirm-text="确认删除"
      danger
      :busy="confirmBusy"
      :error="confirmError"
      @confirm="confirmRemove"
      @cancel="cancelRemove"
    />

    <!-- 全局提示 -->
    <ToastStack :toasts="toasts" @dismiss="dismissToast" />
  </template>
</template>

<style scoped>
.boot {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  min-height: 100vh;
  background: var(--paper);
}

.boot__seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 14px;
  background: var(--accent);
  color: #fbf3e4;
  font-family: var(--font-serif);
  font-size: 29px;
  font-weight: 700;
  animation: pulse 1.4s ease infinite;
}

.boot__text {
  font-size: 13.5px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}

.shell {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  height: 100vh;
  overflow: hidden;
}

.shell__side {
  min-width: 0;
  height: 100%;
  overflow-y: auto;
}

@media (max-width: 960px) {
  .shell {
    grid-template-columns: 1fr;
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }

  .shell__side {
    height: auto;
    overflow: visible;
  }

  .shell__side :deep(.side) {
    padding-bottom: 18px;
  }

  .shell__side :deep(.side__foot) {
    display: none;
  }

  .shell__side :deep(.side__group) {
    margin-top: 16px;
  }

  .shell__side :deep(.side__list) {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .shell__side :deep(.side__list li) {
    flex: 1 1 150px;
  }
}
</style>
