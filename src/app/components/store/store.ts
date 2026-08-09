import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { StoreStateService, RewardItem } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-store',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <!-- Store Header & Balance Card -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-6 sm:p-8 text-white shadow-lg shadow-[#8A9A5B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative overflow-hidden">
        <div class="space-y-2 relative z-10 max-w-xl">
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/20 uppercase tracking-widest">
            Rewards Sanctuary
          </span>
          <h1 class="text-2xl sm:text-3xl font-bold font-serif tracking-tight">
            Virtual Rewards Store
          </h1>
          <p class="text-white/85 text-xs sm:text-sm leading-relaxed">
            Exchange your hard-earned study focus points for custom themes, guilt-free breaks, and special student perks!
          </p>
        </div>

        <!-- Balance Pill -->
        <div class="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-center sm:text-right min-w-[200px] relative z-10">
          <span class="text-[10px] font-bold text-white/80 uppercase tracking-widest block">Your Points Balance</span>
          <div class="text-3xl sm:text-4xl font-bold font-serif text-white flex items-center justify-center sm:justify-end space-x-1 my-1">
            <span>💎 {{ store.user().points }}</span>
          </div>
          <span class="text-[11px] text-white/70 font-medium">Keep focusing to earn more!</span>
        </div>

        <div class="absolute top-[-50px] right-[-50px] w-64 h-64 bg-[#99AA6C] rounded-full blur-3xl opacity-50 pointer-events-none"></div>
      </div>

      <!-- Controls Bar: Category Filter & Create Custom Reward -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E5DFD3] shadow-xs">
        
        <!-- Filter Tabs -->
        <div class="flex flex-wrap gap-1.5">
          @for (cat of filterCategories; track cat.id) {
            <button
              (click)="selectedCategory.set(cat.id)"
              [class]="selectedCategory() === cat.id ? 'bg-[#E5DFD3] text-[#3D3833] font-bold border-[#D8D0C3]' : 'text-[#4A443F] hover:bg-[#F2EDE4]'"
              class="px-4 py-2 rounded-xl text-xs font-semibold border border-transparent transition-all cursor-pointer"
            >
              {{ cat.label }}
            </button>
          }
        </div>

        <!-- Custom Reward Creator Button -->
        <button
          (click)="showCustomModal.set(true)"
          class="px-5 py-2.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold text-xs rounded-full shadow-xs transition-all flex items-center space-x-1.5 self-start sm:self-auto cursor-pointer"
        >
          <span class="material-icons text-base">add_circle</span>
          <span>Create Custom Reward</span>
        </button>
      </div>

      <!-- Notification Message -->
      @if (redeemFeedback()) {
        <div [class]="redeemFeedback()?.success ? 'bg-[#8A9A5B]/15 border-[#8A9A5B]/30 text-[#8A9A5B]' : 'bg-[#D27D56]/15 border-[#D27D56]/30 text-[#D27D56]'" class="p-4 rounded-2xl border text-xs font-bold flex items-center justify-between transition-all">
          <div class="flex items-center space-x-2">
            <span class="material-icons text-base">{{ redeemFeedback()?.success ? 'check_circle' : 'error' }}</span>
            <span>{{ redeemFeedback()?.message }}</span>
          </div>
          <button (click)="redeemFeedback.set(null)" class="text-xs underline cursor-pointer">Dismiss</button>
        </div>
      }

      <!-- Rewards Cards Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (item of filteredRewards(); track item.id) {
          <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#8A9A5B]/40 transition-all">
            
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="w-12 h-12 rounded-2xl bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-2xl border border-[#8A9A5B]/20">
                  <span class="material-icons">{{ item.icon }}</span>
                </div>

                <div class="text-right">
                  <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#D27D56]/15 text-[#D27D56] border border-[#D27D56]/20">
                    {{ item.cost }} 💎
                  </span>
                </div>
              </div>

              <div>
                <h3 class="font-bold text-[#3D3833] text-base leading-snug">
                  {{ item.title }}
                </h3>
                <p class="text-xs text-[#A69F96] leading-relaxed mt-1">
                  {{ item.description }}
                </p>
              </div>
            </div>

            <div class="pt-3 border-t border-[#E5DFD3] flex items-center justify-between">
              <span class="text-[10px] font-bold text-[#A69F96] uppercase tracking-widest">
                {{ item.category }}
              </span>

              @if (item.unlocked) {
                <span class="px-3 py-1 bg-[#8A9A5B]/10 text-[#8A9A5B] font-bold text-xs rounded-full border border-[#8A9A5B]/30 flex items-center space-x-1">
                  <span class="material-icons text-sm">verified</span>
                  <span>Claimed</span>
                </span>
              } @else {
                <button
                  (click)="onRedeem(item)"
                  [disabled]="store.user().points < item.cost"
                  class="px-4 py-2 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center space-x-1 cursor-pointer"
                >
                  <span class="material-icons text-sm">shopping_cart</span>
                  <span>Redeem Now</span>
                </button>
              }
            </div>
          </div>
        }
      </div>

      <!-- Modal: Create Custom Reward -->
      @if (showCustomModal()) {
        <div class="fixed inset-0 z-50 bg-[#3D3833]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5DFD3] shadow-2xl max-w-md w-full space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
              <h3 class="font-bold font-serif text-[#3D3833] text-lg">Create Custom Reward</h3>
              <button (click)="showCustomModal.set(false)" class="text-[#A69F96] hover:text-[#3D3833] cursor-pointer">
                <span class="material-icons">close</span>
              </button>
            </div>

            <form [formGroup]="customForm" (ngSubmit)="onCreateCustom()" class="space-y-4">
              <div>
                <label for="rew_title" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Reward Title <span class="text-[#D27D56]">*</span>
                </label>
                <input
                  id="rew_title"
                  type="text"
                  formControlName="title"
                  placeholder="e.g. 1 Cup of Boba Tea / 1 Episode of Anime"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>

              <div>
                <label for="rew_desc" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  id="rew_desc"
                  rows="2"
                  formControlName="description"
                  placeholder="e.g. Treat myself after earning 300 focus points!"
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                ></textarea>
              </div>

              <div>
                <label for="rew_cost" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Point Cost <span class="text-[#D27D56]">*</span>
                </label>
                <input
                  id="rew_cost"
                  type="number"
                  min="10"
                  max="5000"
                  formControlName="cost"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>

              <div class="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  (click)="showCustomModal.set(false)"
                  class="px-4 py-2.5 rounded-full border border-[#E5DFD3] text-[#3D3833] hover:bg-[#F2EDE4] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="customForm.invalid"
                  class="px-5 py-2.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  Save Reward
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class StoreComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  selectedCategory = signal<string>('all');
  showCustomModal = signal<boolean>(false);
  redeemFeedback = signal<{ success: boolean; message: string } | null>(null);

  filterCategories = [
    { id: 'all', label: 'All Rewards' },
    { id: 'theme', label: 'App Themes' },
    { id: 'badge', label: 'Scholar Badges' },
    { id: 'pass', label: 'Study Passes' },
    { id: 'custom', label: 'Custom Perks' },
  ];

  customForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    cost: [200, [Validators.required, Validators.min(10)]],
  });

  filteredRewards = computed(() => {
    const cat = this.selectedCategory();
    const list = this.store.rewards();
    if (cat === 'all') return list;
    return list.filter((r) => r.category === cat);
  });

  onRedeem(item: RewardItem): void {
    const success = this.store.redeemReward(item.id);
    if (success) {
      this.redeemFeedback.set({
        success: true,
        message: `Successfully redeemed "${item.title}"! Enjoy your reward.`,
      });
    } else {
      this.redeemFeedback.set({
        success: false,
        message: `Insufficient points! You need ${item.cost - this.store.user().points} more points to unlock "${item.title}".`,
      });
    }
  }

  onCreateCustom(): void {
    if (this.customForm.valid) {
      const val = this.customForm.value;
      this.store.addCustomReward(
        val.title!,
        val.description || 'Personal custom reward perk.',
        val.cost || 200,
        'card_giftcard'
      );
      this.showCustomModal.set(false);
      this.customForm.reset({ cost: 200 });
      this.redeemFeedback.set({
        success: true,
        message: 'Your custom reward was created successfully!',
      });
    }
  }
}
