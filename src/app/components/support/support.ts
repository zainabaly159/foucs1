import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
} from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-support',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6">
      
      <!-- Support Header -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-6 sm:p-8 text-white shadow-lg shadow-[#8A9A5B]/20 space-y-2">
        <div class="flex items-center space-x-2">
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white border border-white/20 uppercase tracking-wider">
            Help Center & Feedback
          </span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-bold font-serif tracking-tight">FocusSpace App Support</h1>
        <p class="text-xs sm:text-sm text-white/85 leading-relaxed max-w-xl font-medium">
          Have questions about streaks, bonus points calculation, or focus mode? Browse our FAQs or submit a support inquiry.
        </p>
      </div>

      <!-- Main Layout Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- FAQs Section -->
        <div class="lg:col-span-7 bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
          <h2 class="font-bold font-serif text-[#3D3833] text-base flex items-center space-x-2 pb-3 border-b border-[#E5DFD3]">
            <span class="material-icons text-[#8A9A5B]">help</span>
            <span>Frequently Asked Questions</span>
          </h2>

          <div class="space-y-3">
            @for (faq of faqs; track faq.id) {
              <div class="p-4 rounded-2xl border border-[#E5DFD3] bg-[#FDFBF9] space-y-2">
                <button
                  (click)="toggleFaq(faq.id)"
                  class="w-full text-left font-bold text-[#3D3833] text-xs sm:text-sm flex items-center justify-between cursor-pointer"
                >
                  <span>{{ faq.question }}</span>
                  <span class="material-icons text-[#A69F96] text-base">{{ openFaqId() === faq.id ? 'expand_less' : 'expand_more' }}</span>
                </button>

                @if (openFaqId() === faq.id) {
                  <p class="text-xs text-[#4A443F] leading-relaxed pt-2 border-t border-[#E5DFD3]">
                    {{ faq.answer }}
                  </p>
                }
              </div>
            }
          </div>
        </div>

        <!-- Contact Support Form -->
        <div class="lg:col-span-5 bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
          <h2 class="font-bold font-serif text-[#3D3833] text-base flex items-center space-x-2 pb-3 border-b border-[#E5DFD3]">
            <span class="material-icons text-[#8A9A5B]">mail</span>
            <span>Send Support Ticket</span>
          </h2>

          @if (submittedSuccess()) {
            <div class="p-4 bg-[#8A9A5B]/15 border border-[#8A9A5B]/30 text-[#3D3833] rounded-2xl text-xs space-y-2">
              <div class="flex items-center space-x-2 font-bold text-[#8A9A5B]">
                <span class="material-icons text-base">check_circle</span>
                <span>Ticket Sent Successfully!</span>
              </div>
              <p>Our study support team will review your message and reply via email shortly.</p>
              <button (click)="submittedSuccess.set(false)" class="text-xs font-bold underline cursor-pointer">Send Another Message</button>
            </div>
          } @else {
            <form [formGroup]="contactForm" (ngSubmit)="onSubmitTicket()" class="space-y-3">
              <div>
                <label for="supp_cat" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Subject Category
                </label>
                <select
                  id="supp_cat"
                  formControlName="category"
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-xs text-[#3D3833]"
                >
                  <option value="Focus Timer / Sound">Focus Timer & Soundscapes</option>
                  <option value="Points & Store">Points Balance & Rewards Store</option>
                  <option value="AI Assistant">AI Study Assistant</option>
                  <option value="Feature Suggestion">Feature Suggestion</option>
                </select>
              </div>

              <div>
                <label for="supp_sub" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Subject Title <span class="text-[#D27D56]">*</span>
                </label>
                <input
                  id="supp_sub"
                  type="text"
                  formControlName="subject"
                  placeholder="e.g. Question about rain soundscape"
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-xs text-[#3D3833]"
                />
              </div>

              <div>
                <label for="supp_msg" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Message Details <span class="text-[#D27D56]">*</span>
                </label>
                <textarea
                  id="supp_msg"
                  rows="4"
                  formControlName="message"
                  placeholder="Describe your question or feedback..."
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-xs text-[#3D3833]"
                ></textarea>
              </div>

              <button
                type="submit"
                [disabled]="contactForm.invalid"
                class="w-full py-3 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                Submit Support Message
              </button>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class SupportComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  openFaqId = signal<string | null>('faq-1');
  submittedSuccess = signal(false);

  faqs = [
    {
      id: 'faq-1',
      question: 'How are Bonus Points calculated for tasks?',
      answer: 'Bonus points are calculated automatically based on task difficulty (Easy = 50 pts, Medium = 100 pts, Hard = 200 pts) plus a duration multiplier (+10 pts for every 15 minutes of target focus duration).',
    },
    {
      id: 'faq-2',
      question: 'How do Daily Streaks work?',
      answer: 'Completing at least one study focus session per day keeps your streak alive! The streak counter increments every consecutive day of active focus.',
    },
    {
      id: 'faq-3',
      question: 'How do Ambient Soundscapes work without internet lag?',
      answer: 'All ambient soundscapes (Gentle Rain, Ocean Waves, Pink Noise, Forest Wind, Fireplace) are synthesized in real-time right in your browser using Web Audio API nodes. They never buffer or cut out!',
    },
    {
      id: 'faq-4',
      question: 'Can I create my own real-life store rewards?',
      answer: 'Yes! Navigate to the Virtual Store and click "Create Custom Reward". You can define your own real-life incentives (e.g. 1 Cup of Coffee, 30 min Gaming Pass) and set a custom point cost to redeem them.',
    },
    {
      id: 'faq-5',
      question: 'How does the AI Study Assistant help?',
      answer: 'The AI Study Coach uses Google Gemini 3.6 Flash to explain difficult academic concepts, create custom study schedules, provide active recall quiz questions, and suggest productivity techniques.',
    },
  ];

  contactForm = this.fb.group({
    category: ['Focus Timer / Sound'],
    subject: ['', [Validators.required, Validators.minLength(3)]],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  toggleFaq(id: string): void {
    this.openFaqId.set(this.openFaqId() === id ? null : id);
  }

  onSubmitTicket(): void {
    if (this.contactForm.valid) {
      this.submittedSuccess.set(true);
      this.contactForm.reset({ category: 'Focus Timer / Sound' });
    }
  }
}
