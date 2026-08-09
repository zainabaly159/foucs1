import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
} from '@angular/core';
import { StoreStateService } from '../../services/store-state';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-community',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <!-- Community Header -->
      <div class="bg-[#8A9A5B] rounded-[32px] p-6 sm:p-8 text-white shadow-lg shadow-[#8A9A5B]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative overflow-hidden">
        <div class="space-y-2 relative z-10 max-w-xl">
          <span class="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-white border border-white/20 uppercase tracking-widest">
            Student Lounge
          </span>
          <h1 class="text-2xl sm:text-3xl font-bold font-serif tracking-tight">
            Community Study Forum
          </h1>
          <p class="text-white/85 text-xs sm:text-sm leading-relaxed">
            Connect with fellow students, share active recall tips, join study sprints, and motivate each other!
          </p>
        </div>

        <button
          (click)="showNewPostModal.set(true)"
          class="px-5 py-3 bg-white text-[#3D3833] font-bold rounded-full shadow-md hover:bg-slate-50 transition-all flex items-center space-x-2 text-sm self-start sm:self-auto cursor-pointer"
        >
          <span class="material-icons text-base">create</span>
          <span>New Discussion Post</span>
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- Main Feed Column -->
        <div class="lg:col-span-8 space-y-4">
          
          <!-- Category Filter Bar -->
          <div class="flex items-center space-x-2 overflow-x-auto pb-1">
            @for (cat of categories; track cat) {
              <button
                (click)="selectedCategory.set(cat)"
                [class]="selectedCategory() === cat ? 'bg-[#E5DFD3] text-[#3D3833] font-bold border-[#D8D0C3]' : 'bg-white text-[#4A443F] hover:bg-[#F2EDE4] border-[#E5DFD3]'"
                class="px-4 py-2 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer"
              >
                {{ cat }}
              </button>
            }
          </div>

          <!-- Posts List -->
          <div class="space-y-4">
            @for (post of filteredPosts(); track post.id) {
              <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
                
                <!-- Post Header -->
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-full bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-sm border border-[#8A9A5B]/20">
                      <span class="material-icons text-lg">face</span>
                    </div>
                    <div>
                      <h4 class="text-xs font-bold text-[#3D3833]">{{ post.author }}</h4>
                      <p class="text-[10px] text-[#A69F96]">{{ post.createdAt }} • <span class="text-[#8A9A5B] font-bold">{{ post.category }}</span></p>
                    </div>
                  </div>

                  <span class="px-3 py-1 rounded-full text-[10px] font-bold bg-[#F2EDE4] text-[#4A443F]">
                    Thread
                  </span>
                </div>

                <!-- Post Title & Content -->
                <div class="space-y-1.5">
                  <h3 class="text-base font-bold font-serif text-[#3D3833] leading-snug">
                    {{ post.title }}
                  </h3>
                  <p class="text-xs sm:text-sm text-[#4A443F] leading-relaxed whitespace-pre-line">
                    {{ post.content }}
                  </p>
                </div>

                <!-- Post Actions Bar -->
                <div class="pt-3 border-t border-[#E5DFD3] flex items-center space-x-4 text-xs font-bold">
                  <button
                    (click)="store.toggleLikePost(post.id)"
                    [class]="post.hasLiked ? 'text-[#8A9A5B] bg-[#8A9A5B]/10' : 'text-[#A69F96] hover:bg-[#F2EDE4]'"
                    class="px-3 py-1.5 rounded-full border border-transparent transition-all flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span class="material-icons text-sm">{{ post.hasLiked ? 'favorite' : 'favorite_border' }}</span>
                    <span>{{ post.likes }} Likes</span>
                  </button>

                  <button
                    (click)="activeCommentPostId.set(activeCommentPostId() === post.id ? null : post.id)"
                    class="text-[#A69F96] hover:bg-[#F2EDE4] px-3 py-1.5 rounded-full transition-all flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span class="material-icons text-sm">chat_bubble_outline</span>
                    <span>{{ post.comments.length }} Replies</span>
                  </button>
                </div>

                <!-- Expandable Comments Section -->
                @if (activeCommentPostId() === post.id || post.comments.length > 0) {
                  <div class="pt-3 space-y-3 bg-[#FDFBF9] p-4 rounded-2xl border border-[#E5DFD3]">
                    
                    <!-- Comment Input -->
                    <div class="flex items-center space-x-2">
                      <input
                        #commentInput
                        type="text"
                        placeholder="Write a supportive reply..."
                        (keyup.enter)="addComment(post.id, commentInput.value); commentInput.value = ''"
                        class="w-full px-3.5 py-2 bg-white border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-xs text-[#3D3833]"
                      />
                      <button
                        (click)="addComment(post.id, commentInput.value); commentInput.value = ''"
                        class="px-4 py-2 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs cursor-pointer"
                      >
                        Reply
                      </button>
                    </div>

                    <!-- Existing Comments -->
                    <div class="space-y-2">
                      @for (c of post.comments; track c.id) {
                        <div class="p-3 bg-white rounded-2xl border border-[#E5DFD3] text-xs space-y-1">
                          <div class="flex items-center justify-between font-bold text-[#3D3833]">
                            <span>{{ c.author }}</span>
                            <span class="text-[10px] text-[#A69F96] font-normal">{{ c.createdAt }}</span>
                          </div>
                          <p class="text-[#4A443F]">{{ c.text }}</p>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <!-- Right Column: Active Study Buddies -->
        <div class="lg:col-span-4 space-y-6">
          <div class="bg-white rounded-[32px] p-6 border border-[#E5DFD3] shadow-xs space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
              <h3 class="font-bold font-serif text-[#3D3833] text-sm flex items-center space-x-1.5">
                <span class="material-icons text-[#8A9A5B] text-lg">group</span>
                <span>Active Study Buddies</span>
              </h3>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#8A9A5B]/15 text-[#8A9A5B]">5 Online</span>
            </div>

            <div class="space-y-3">
              @for (buddy of studyBuddies; track buddy.name) {
                <div class="flex items-center justify-between p-3 rounded-2xl bg-[#FDFBF9] border border-[#E5DFD3]">
                  <div class="flex items-center space-x-2.5">
                    <div class="relative">
                      <div class="w-8 h-8 rounded-full bg-[#8A9A5B]/15 text-[#8A9A5B] flex items-center justify-center font-bold text-xs">
                        <span class="material-icons text-sm">face</span>
                      </div>
                      <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#8A9A5B] ring-2 ring-white"></span>
                    </div>
                    <div>
                      <h4 class="text-xs font-bold text-[#3D3833]">{{ buddy.name }}</h4>
                      <p class="text-[10px] text-[#A69F96]">{{ buddy.status }}</p>
                    </div>
                  </div>
                  <span class="text-[10px] font-bold text-[#D27D56]">{{ buddy.streak }}d 🔥</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- New Post Modal -->
      @if (showNewPostModal()) {
        <div class="fixed inset-0 z-50 bg-[#3D3833]/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="bg-white rounded-[32px] p-6 sm:p-8 border border-[#E5DFD3] shadow-2xl max-w-md w-full space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-[#E5DFD3]">
              <h3 class="font-bold font-serif text-[#3D3833] text-lg">New Community Discussion</h3>
              <button (click)="showNewPostModal.set(false)" class="text-[#A69F96] hover:text-[#3D3833] cursor-pointer">
                <span class="material-icons">close</span>
              </button>
            </div>

            <form [formGroup]="postForm" (ngSubmit)="onCreatePost()" class="space-y-4">
              <div>
                <label for="post_title" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Post Title <span class="text-[#D27D56]">*</span>
                </label>
                <input
                  id="post_title"
                  type="text"
                  formControlName="title"
                  placeholder="e.g. Best technique for memorizing organic chemistry mechanisms?"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                />
              </div>

              <div>
                <label for="post_category" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  id="post_category"
                  formControlName="category"
                  class="w-full px-3.5 py-2.5 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                >
                  <option value="Study Techniques">Study Techniques</option>
                  <option value="Exam Prep">Exam Prep</option>
                  <option value="Pomodoro Sprints">Pomodoro Sprints</option>
                  <option value="General Chat">General Chat</option>
                </select>
              </div>

              <div>
                <label for="post_content" class="block text-xs font-bold text-[#3D3833] uppercase tracking-wider mb-1">
                  Content / Details <span class="text-[#D27D56]">*</span>
                </label>
                <textarea
                  id="post_content"
                  rows="4"
                  formControlName="content"
                  placeholder="Share your thoughts, study questions, or advice..."
                  class="w-full px-3.5 py-2 bg-[#FDFBF9] border border-[#E5DFD3] focus:border-[#8A9A5B] focus:outline-none rounded-2xl text-sm text-[#3D3833]"
                ></textarea>
              </div>

              <div class="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  (click)="showNewPostModal.set(false)"
                  class="px-4 py-2.5 rounded-full border border-[#E5DFD3] text-[#3D3833] hover:bg-[#F2EDE4] font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="postForm.invalid"
                  class="px-5 py-2.5 bg-[#8A9A5B] hover:bg-[#7B8B4F] text-white font-bold rounded-full text-xs shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  Publish Post
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
})
export class CommunityComponent {
  readonly store = inject(StoreStateService);
  private fb = inject(FormBuilder);

  selectedCategory = signal<string>('All');
  showNewPostModal = signal<boolean>(false);
  activeCommentPostId = signal<string | null>(null);

  categories = ['All', 'Study Techniques', 'Exam Prep', 'Pomodoro Sprints', 'General Chat'];

  studyBuddies = [
    { name: 'Sophia Lin', status: 'Focusing on CS Algorithms', streak: 12 },
    { name: 'Marcus Vance', status: 'Studying Quantum Physics', streak: 8 },
    { name: 'Elena Rostova', status: 'Reading Modern History', streak: 15 },
    { name: 'David Kim', status: 'In 45m Pomodoro Sprint', streak: 5 },
  ];

  postForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    category: ['Study Techniques'],
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  filteredPosts = computed(() => {
    const cat = this.selectedCategory();
    const list = this.store.communityPosts();
    if (cat === 'All') return list;
    return list.filter((p) => p.category === cat);
  });

  addComment(postId: string, text: string): void {
    if (text && text.trim()) {
      this.store.addCommentToPost(postId, text.trim());
    }
  }

  onCreatePost(): void {
    if (this.postForm.valid) {
      const val = this.postForm.value;
      this.store.addPost(val.title!, val.category || 'General Chat', val.content!);
      this.showNewPostModal.set(false);
      this.postForm.reset({ category: 'Study Techniques' });
    }
  }
}
