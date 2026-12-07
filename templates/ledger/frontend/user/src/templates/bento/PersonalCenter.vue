<template>
  <StandardPersonalCenter v-if="useStandard" :section="section" />
  <template v-else>

        <div class="space-y-6">
          <!-- 移动端专属：左上角「账户菜单」唤起抽屉按钮 (内容区占满手机屏宽) -->
          <div class="lg:hidden flex items-center justify-between pb-3 border-b border-[#E6E8EC]">
            <button
              @click="openDrawer('account', tab)"
              class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#0B0D12] bg-[#0B0D12] text-white text-xs font-bold active:scale-95 transition-transform"
            >
              <span><Menu :size="14" class="inline-block align-middle" aria-hidden="true" /></span>
              <span>{{ $t('bento.prototype.accountMenu') }}</span>
            </button>
            <span class="text-xs text-[#64748B] font-mono">{{ accountEmail }}</span>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- 桌面端左侧菜单 (lg:col-span-3, 手机端隐藏) -->
            <div class="hidden lg:block lg:col-span-3">
              <div class="rounded-[18px] border border-[#E6E8EC] bg-white p-4 shadow-bento space-y-1">
                <div class="px-3 py-2 border-b border-[#E6E8EC] mb-2">
                  <div class="text-xs font-bold text-[#0B0D12] truncate">{{ accountEmail }}</div>
                  <div class="text-[10px] text-emerald-600 font-mono"><span class="inline-block size-1.5 rounded-full bg-current align-middle" aria-hidden="true"></span> {{ $t('bento.prototype.memberActive') }}</div>
                </div>
                <template v-for="t in tabs" :key="t.key">
                  <button
                    @click="navTo('user-center', {tab: t.key})"
                    :class="'w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ' + (tab === t.key ? 'bg-[#0B0D12] text-white' : 'hover:bg-[#F1F3F5] text-[#0B0D12]')"
                  >
                    <span class="flex items-center gap-2.5">
                      <span><component :size="16" class="inline-block align-middle" :is="t.icon" aria-hidden="true" /></span>
                      <span>{{ t.name }}</span>
                    </span>
                    <span class="text-[10px] opacity-60"><ArrowRight :size="12" class="inline-block align-middle" aria-hidden="true" /></span>
                  </button>
                </template>

                <div class="pt-3 mt-3 border-t border-[#E6E8EC]">
                  <button
                    @click="logout()"
                    class="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 rounded-xl"
                  >
                    {{ $t('bento.prototype.logout') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- 右侧完整内容区 (手机端占满屏宽: col-span-12) -->
            <div class="lg:col-span-9">
              <ProfileContent v-if="tab === 'profile'" /><OrderHistory v-else-if="tab === 'orders'" /><WalletContent v-else-if="tab === 'wallet'" /><SecurityContent v-else />
            </div>
          </div>
        </div>
  </template>
</template>

<script setup lang="ts">
import { ArrowRight, Menu } from 'lucide-vue-next'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useUserAuthStore } from '../../stores/userAuth'
import { usePersonalCenter, type PersonalSection } from '../../composables/usePersonalCenter'
import { toast } from '../../composables/useToast'
import StandardPersonalCenter from '../../views/PersonalCenter.vue'
import ProfileContent from './account/ProfileContent.vue'
import OrderHistory from './account/OrderHistory.vue'
import WalletContent from './account/WalletContent.vue'
import SecurityContent from './account/SecurityContent.vue'
import { useBentoAccountMenu } from './useBentoAccountMenu'
import { useBentoDrawer, useBentoNavigation } from './useBentoNavigation'
const props = defineProps<{ section: PersonalSection }>()
const route = useRoute()
const { t } = useI18n()
const authStore = useUserAuthStore()
const { userProfileStore } = usePersonalCenter(() => props.section)
const { menus: tabs } = useBentoAccountMenu()
const { openDrawer } = useBentoDrawer()
const navTo = useBentoNavigation()
const tab = computed(() => props.section === 'overview' ? 'profile' : props.section)
const useStandard = computed(() => route.query.standard === '1' || !tabs.value.some(item => item.key === tab.value))
const accountEmail = computed(() => userProfileStore.profile?.email ?? authStore.user?.email ?? '')
function logout() {
  authStore.logout('/')
  toast.success(t('bento.prototype.logoutSuccess'))
}
</script>
