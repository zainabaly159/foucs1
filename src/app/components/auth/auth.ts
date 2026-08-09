import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-auth',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-[#FDFBF9] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <!-- Logo -->
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#8A9A5B]/15 text-[#8A9A5B] mb-4 border border-[#8A9A5B]/20 shadow-xs">
          <span class="material-icons text-3xl">spa</span>
        </div>
        <h2 class="text-3xl font-bold font-serif text-[#3D3833] tracking-tight">
          FocusSpace
        </h2>
        <p class="mt-2 text-sm text-[#A69F96] max-w-sm mx-auto">
          Your soothing, distraction-free study sanctuary for deep focus, task rewards, and AI assistance.
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div class="bg-white py-8 px-6 shadow-xs rounded-[32px] border border-[#E5DFD3]">
          
          <!-- Mode Toggle Tabs -->
          <div class="flex p-1 bg-[#F2EDE4] rounded-full mb-6">
            <button
              (click)="isRegister.set(false)"
              [class]="!isRegister() ? 'bg-white text-[#3D3833] shadow-2xs font-bold' : 'text-[#A69F96] font-medium'"
              class="flex-1 py-2 text-xs rounded-full transition-all text-center cursor-pointer"
            >
              Sign In
            </button>
            <button
              (click)="isRegister.set(true)"
              [class]="isRegister() ? 'bg-white text-[#3D3833] shadow-2xs font-bold' : 'text-[#A69F96] font-medium'"
              class="flex-1 py-2 text-xs rounded-full transition-all text-center cursor-pointer"
            >
              Create Account
            </button>
          </div>

          <!-- Auth Form -->
          <form [formGroup]="authForm" (ngSubmit)="onSubmit()" class="space-y-4">
            @if (isRegister()) {
              <div>
                <label for="auth_name" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">Full Name</label>
                <div class="relative">
                  <span class="material-icons absolute left-3 top-2.5 text-[#A69F96] text-lg">person_outline</span>
                  <input
                    id="auth_name"
                    type="text"
                    formControlName="name"
                    placeholder="e.g. Alex Rivera"
                    class="w-full pl-10 pr-4 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                  />
                </div>
              </div>
            }

            <div>
              <label for="auth_email" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">Email Address</label>
              <div class="relative">
                <span class="material-icons absolute left-3 top-2.5 text-[#A69F96] text-lg">mail_outline</span>
                <input
                  id="auth_email"
                  type="email"
                  formControlName="email"
                  placeholder="student@university.edu"
                  class="w-full pl-10 pr-4 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>
            </div>

            <div>
              <label for="auth_password" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">Password</label>
              <div class="relative">
                <span class="material-icons absolute left-3 top-2.5 text-[#A69F96] text-lg">lock_outline</span>
                <input
                  id="auth_password"
                  type="password"
                  formControlName="password"
                  placeholder="••••••••"
                  class="w-full pl-10 pr-4 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>
            </div>

            <button
              type="submit"
              [disabled]="authForm.invalid"
              class="w-full py-3 px-4 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full shadow-xs transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 mt-6 cursor-pointer"
            >
              <span>{{ isRegister() ? 'Start Focusing Free' : 'Sign In to FocusSpace' }}</span>
              <span class="material-icons text-sm">arrow_forward</span>
            </button>
          </form>

          <div class="relative my-6">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-[#E5DFD3]"></div></div>
            <div class="relative flex justify-center text-xs uppercase"><span class="bg-white px-2 text-[#A69F96] font-bold">Or Quick Start</span></div>
          </div>

          <!-- Quick Demo Access -->
          <button
            (click)="quickDemo()"
            type="button"
            class="w-full py-2.5 px-4 bg-[#FDFBF9] hover:bg-[#F2EDE4] text-[#3D3833] border border-[#E5DFD3] font-bold text-xs rounded-full transition-colors flex items-center justify-center space-x-2 cursor-pointer"
          >
            <span class="material-icons text-[#8A9A5B] text-lg">bolt</span>
            <span>Enter as Student (Demo Mode)</span>
          </button>
        </div>

        <!-- Features summary footer -->
        <div class="mt-8 grid grid-cols-3 gap-2 text-center">
          <div class="p-3 bg-white rounded-2xl border border-[#E5DFD3]">
            <span class="material-icons text-[#8A9A5B] text-xl block mb-1">timer</span>
            <span class="text-[11px] font-bold text-[#3D3833]">Focus Timers</span>
          </div>
          <div class="p-3 bg-white rounded-2xl border border-[#E5DFD3]">
            <span class="material-icons text-[#8A9A5B] text-xl block mb-1">water_drop</span>
            <span class="text-[11px] font-bold text-[#3D3833]">Ambient Audio</span>
          </div>
          <div class="p-3 bg-white rounded-2xl border border-[#E5DFD3]">
            <span class="material-icons text-[#D27D56] text-xl block mb-1">stars</span>
            <span class="text-[11px] font-bold text-[#3D3833]">Streak Points</span>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AuthComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  isRegister = signal(false);

  authForm = this.fb.group({
    name: ['Alex Rivera'],
    email: ['alex.rivera@study.edu', [Validators.required, Validators.email]],
    password: ['password123', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit(): void {
    if (this.authForm.valid) {
      const email = this.authForm.value.email || 'student@university.edu';
      const name = this.isRegister()
        ? this.authForm.value.name || 'Alex Rivera'
        : email.split('@')[0];
      this.store.login(name, email);
    }
  }

  quickDemo(): void {
    this.store.login('Alex Rivera', 'alex.rivera@study.edu');
  }
}
