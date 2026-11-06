import { BLOG_POSTS } from '../src/data/blog.ts';

function countWords(str) {
  // strip HTML tags
  const clean = str.replace(/<[^>]*>/g, ' ');
  return clean.trim().split(/\s+/).filter(Boolean).length;
}

console.log('=== BLOG POST WORD COUNTS ===');
BLOG_POSTS.forEach((post, i) => {
  const contentWords = countWords(post.content);
  const summaryWords = countWords(post.summary);
  const faqWords = (post.faqs || []).reduce((acc, f) => acc + countWords(f.question) + countWords(f.answer), 0);
  const total = contentWords + summaryWords + faqWords;
  console.log(`${i + 1}. [${post.slug}] -> Total words: ${total} (Content: ${contentWords}, Summary: ${summaryWords}, FAQs: ${faqWords})`);
});

