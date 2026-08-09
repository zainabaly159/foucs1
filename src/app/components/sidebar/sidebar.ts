import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { StoreStateService, AppView } from '../../services/store-state';

interface NavItem {
  view: AppView;
  label: string;
  icon: string;
  badge?: string;
}

@Component({
  selector: 'app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <!-- Desktop Sidebar -->
    <aside class="hidden lg:flex flex-col w-64 border-r border-[#E5DFD3] bg-[#F2EDE4] h-screen sticky top-0 z-30 transition-colors">
      <!-- Brand Logo -->
      <div class="p-6 border-b border-[#E5DFD3] flex items-center justify-between">
        <button (click)="navigate('dashboard')" class="flex items-center space-x-3 text-left focus:outline-none cursor-pointer">
          <div class="w-10 h-10 rounded-2xl bg-[#8A9A5B] text-white flex items-center justify-center font-bold text-xl shadow-sm">
            <span class="material-icons text-xl">spa</span>
          </div>
          <div>
            <h1 class="font-bold text-[#3D3833] text-lg leading-tight tracking-tight">FocusHaven</h1>
            <p class="text-[11px] text-[#A69F96] font-medium">Study & Productivity</p>
          </div>
        </button>
      </div>

      <!-- User Stats Pill -->
      <div class="p-4 mx-4 my-3 bg-[#FDFBF9] rounded-2xl border border-[#E5DFD3] shadow-xs">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center space-x-1.5 text-[#D27D56] font-bold text-xs bg-[#D27D56]/10 px-2.5 py-1 rounded-xl border border-[#D27D56]/20">
            <span class="material-icons text-sm">local_fire_department</span>
            <span>{{ store.user().streak }} Day Streak</span>
          </div>
          <div class="flex items-center space-x-1.5 text-[#8A9A5B] font-bold text-xs bg-[#8A9A5B]/10 px-2.5 py-1 rounded-xl border border-[#8A9A5B]/20">
            <span class="material-icons text-sm">stars</span>
            <span>{{ store.user().points }} Pts</span>
          </div>
        </div>
        <div class="text-[11px] text-[#A69F96] flex justify-between items-center pt-1 border-t border-[#E5DFD3]">
          <span>Rank: <strong class="text-[#3D3833] font-semibold">{{ store.userRank() }}</strong></span>
        </div>
      </div>

      <!-- Navigation Menu -->
      <nav class="flex-1 px-4 space-y-1.5 overflow-y-auto py-2">
        @for (item of navItems; track item.view) {
          <button
            (click)="navigate(item.view)"
            [class]="getItemClasses(item.view)"
            class="w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left cursor-pointer"
          >
            <span class="material-icons text-lg opacity-80">{{ item.icon }}</span>
            <span class="flex-1 text-[#3D3833]">{{ item.label }}</span>
            @if (item.badge) {
              <span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#8A9A5B] text-white shadow-xs">{{ item.badge }}</span>
            }
          </button>
        }
      </nav>

      <!-- User Profile Quick Card & Logout -->
      <div class="p-4 border-t border-[#E5DFD3]">
        <div class="flex items-center justify-between p-2.5 rounded-2xl bg-[#FDFBF9] border border-[#E5DFD3] hover:bg-[#EAE4D9] transition-colors">
          <button (click)="navigate('profile')" class="flex items-center space-x-2.5 flex-1 text-left focus:outline-none cursor-pointer">
            <div class="w-9 h-9 rounded-full bg-[#E5DFD3] text-[#8A9A5B] flex items-center justify-center font-bold text-sm border-2 border-white shadow-xs">
              <span class="material-icons text-base">face</span>
            </div>
            <div class="overflow-hidden pr-1">
              <p class="text-xs font-bold text-[#3D3833] truncate leading-tight">{{ store.user().name }}</p>
              <p class="text-[10px] text-[#A69F96] truncate">{{ store.user().email }}</p>
            </div>
          </button>
          <button
            (click)="store.logout()"
            title="Sign out"
            class="p-1.5 text-[#A69F96] hover:text-[#D27D56] hover:bg-[#D27D56]/10 rounded-xl transition-colors cursor-pointer"
          >
            <span class="material-icons text-lg">logout</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Mobile Top Bar & Drawer -->
    <div class="lg:hidden sticky top-0 z-40 bg-[#F2EDE4] border-b border-[#E5DFD3] px-4 py-3 flex items-center justify-between">
      <button (click)="navigate('dashboard')" class="flex items-center space-x-2 text-left focus:outline-none">
        <div class="w-8 h-8 rounded-xl bg-[#8A9A5B] text-white flex items-center justify-center font-bold">
          <span class="material-icons text-lg">spa</span>
        </div>
        <span class="font-bold text-[#3D3833] text-base">FocusHaven</span>
      </button>

      <div class="flex items-center space-x-2">
        <div class="flex items-center space-x-1 text-[#D27D56] font-bold text-xs bg-[#D27D56]/10 px-2 py-0.5 rounded-lg border border-[#D27D56]/20">
          <span class="material-icons text-xs">local_fire_department</span>
          <span>{{ store.user().streak }}d</span>
        </div>
        <div class="flex items-center space-x-1 text-[#8A9A5B] font-bold text-xs bg-[#8A9A5B]/10 px-2 py-0.5 rounded-lg border border-[#8A9A5B]/20">
          <span class="material-icons text-xs">stars</span>
          <span>{{ store.user().points }}</span>
        </div>
        <button
          (click)="mobileOpen = !mobileOpen"
          class="p-1.5 rounded-xl text-[#3D3833] hover:bg-[#EAE4D9]"
        >
          <span class="material-icons">{{ mobileOpen ? 'close' : 'menu' }}</span>
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Menu Overlay -->
    @if (mobileOpen) {
      <div class="lg:hidden fixed inset-0 top-14 bg-[#3D3833]/40 backdrop-blur-sm z-30 flex flex-col justify-between p-4 bg-[#F2EDE4] transition-all border-b border-[#E5DFD3]">
        <nav class="space-y-1.5 py-2">
          @for (item of navItems; track item.view) {
            <button
              (click)="navigate(item.view); mobileOpen = false"
              [class]="getItemClasses(item.view)"
              class="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium text-left"
            >
              <span class="material-icons text-xl opacity-80">{{ item.icon }}</span>
              <span class="text-[#3D3833] font-medium">{{ item.label }}</span>
            </button>
          }
        </nav>
        <div class="pt-4 border-t border-[#E5DFD3] flex items-center justify-between">
          <span class="text-xs text-[#A69F96]">Logged in as {{ store.user().name }}</span>
          <button (click)="store.logout()" class="text-xs text-[#D27D56] font-bold flex items-center space-x-1">
            <span class="material-icons text-sm">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    }
  `,
})
export class Sidebar {
  readonly store = inject(StoreStateService);
  mobileOpen = false;

  readonly navItems: NavItem[] = [
    { view: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { view: 'tasks', label: 'Tasks & Planning', icon: 'task_alt' },
    { view: 'focus', label: 'Focus Mode', icon: 'timer', badge: 'Active' },
    { view: 'store', label: 'Virtual Store', icon: 'shopping_bag' },
    { view: 'community', label: 'Community Forum', icon: 'forum' },
    { view: 'ai', label: 'AI Study Assistant', icon: 'smart_toy', badge: 'AI' },
    { view: 'profile', label: 'Profile & Stats', icon: 'person' },
    { view: 'settings', label: 'Settings', icon: 'settings' },
    { view: 'support', label: 'Support & FAQs', icon: 'help_outline' },
  ];

  navigate(view: AppView): void {
    this.store.setView(view);
  }

  getItemClasses(view: AppView): string {
    const isSelected = this.store.activeView() === view;
    if (isSelected) {
      return 'bg-[#E5DFD3] text-[#3D3833] font-bold shadow-2xs border border-[#D8D0C3]';
    }
    return 'text-[#4A443F] hover:bg-[#EAE4D9] hover:text-[#3D3833]';
  }
}
