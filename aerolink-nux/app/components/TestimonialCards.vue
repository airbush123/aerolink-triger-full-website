<template>
  <section class="section testimonials" aria-labelledby="testimonials-title">
    <div class="text-center">
      <span class="badge badge--blue">BUKTI NYATA</span>
      <h2 id="testimonials-title" class="mt-3">
        Testimoni Pengguna
      </h2>
      <p class="text-sm text-muted mt-1">
        Sinyal stabil, mabar lancar, dan jangkauan sampai teras depan
      </p>
    </div>

    <!-- Testimonial carousel -->
    <div 
      class="testimonials__carousel" 
      role="region" 
      aria-roledescription="carousel" 
      aria-label="Testimoni pelanggan"
    >
      <div class="testimonials__track">
        <article 
          v-for="(t, i) in testimonials" 
          :key="i" 
          class="testi-card"
          role="group"
          :aria-roledescription="'slide'"
          :aria-label="'Testimoni ' + (i + 1) + ' dari ' + testimonials.length"
        >
          <!-- WhatsApp-style frame -->
          <div class="wa-frame">
            <div class="wa-frame__header">
              <div class="wa-frame__avatar" aria-hidden="true">
                <span>{{ t.name.charAt(0) }}</span>
              </div>
              <div>
                <div class="wa-frame__name">{{ t.name }}</div>
                <div class="wa-frame__status text-xs">online</div>
              </div>
              <div class="wa-frame__icons" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11 18.31 19.5 19.5 0 0 1 5.69 13 19.79 19.79 0 0 1 2.1 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91"/></svg>
              </div>
            </div>
            <div class="wa-frame__body">
              <div 
                v-for="(msg, mi) in t.messages" 
                :key="mi" 
                class="wa-bubble"
                :class="{ 'wa-bubble--sent': msg.sent }"
              >
                <p class="wa-bubble__text">{{ msg.text }}</p>
                <span class="wa-bubble__time">{{ msg.time }}</span>
              </div>
            </div>
          </div>

          <!-- Star rating -->
          <div class="testi-card__rating" aria-label="Rating 5 dari 5 bintang">
            <span v-for="s in 5" :key="s" class="star" aria-hidden="true">⭐</span>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const testimonials = [
  {
    name: 'Mas Fikri',
    messages: [
      { text: 'Gan, AeroLink nya udah sampe', sent: false, time: '10:15' },
      { text: 'Alhamdulillah, gimana gampang kan pasangnya?', sent: true, time: '10:17' },
      { text: 'Gampang bgt, lgsg sinkron sama wifi indihome saya', sent: false, time: '10:18' },
      { text: 'Skrg mabar ML di kamar blkg ping ijo terus 🔥', sent: false, time: '10:19' },
    ],
  },
  {
    name: 'Pak Herman',
    messages: [
      { text: 'AeroLink ini beneran tembus tembok ya', sent: false, time: '13:05' },
      { text: 'Sinyal wifi yg tdnya 1 bar jd full di lantai 2', sent: false, time: '13:06' },
      { text: 'Mantap pak, cocok buat WFH ya 👍', sent: true, time: '13:10' },
      { text: 'Iya, meeting zoom jd lancar ga putus2 lg', sent: false, time: '13:12' },
    ],
  },
  {
    name: 'Mbak Dewi',
    messages: [
      { text: 'Makasih ya seler, barangnya mungil tapi kuat', sent: false, time: '09:40' },
      { text: 'Sama-sama mbak, berkah ya', sent: true, time: '09:45' },
      { text: 'CCTV garasi jd lgsg online terus skrg 🥰', sent: false, time: '09:47' },
    ],
  },
]
</script>

<style scoped>
.testimonials {
  background: #f8fafc;
}
.badge--blue {
  background: #dbeafe;
  color: #1e40af;
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 700;
}
.testimonials h2 {
  margin-bottom: 0;
  font-weight: 900;
  color: #0f172a;
}
.mt-3 { margin-top: var(--space-3); }
.mt-1 { margin-top: var(--space-1); }

.testimonials__carousel {
  margin-top: var(--space-6);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: var(--space-4);
}
.testimonials__carousel::-webkit-scrollbar {
  display: none;
}
.testimonials__track {
  display: flex;
  gap: var(--space-4);
  padding: 0 var(--space-4);
}

/* ── Testi Card ── */
.testi-card {
  flex: 0 0 280px;
  scroll-snap-align: center;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.testi-card__rating {
  text-align: center;
  font-size: 0.75rem;
  letter-spacing: 2px;
}

/* ── WhatsApp Frame ── */
.wa-frame {
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  border: 1px solid rgba(0,0,0,0.05);
}
.wa-frame__header {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #075E54;
  color: #fff;
  padding: 10px 14px;
}
.wa-frame__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #128C7E;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.75rem;
}
.wa-frame__name {
  font-weight: 600;
  font-size: 0.8125rem;
}
.wa-frame__status {
  color: rgba(255,255,255,.7);
  font-size: 0.625rem;
}
.wa-frame__icons {
  margin-left: auto;
  color: rgba(255,255,255,.8);
}
.wa-frame__body {
  background: #ECE5DD;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 160px;
}

/* ── WA Bubble ── */
.wa-bubble {
  max-width: 85%;
  background: #fff;
  border-radius: 8px 8px 8px 0;
  padding: 6px 8px 2px;
  position: relative;
  align-self: flex-start;
  box-shadow: 0 1px 1px rgba(0,0,0,.1);
}
.wa-bubble--sent {
  background: #DCF8C6;
  border-radius: 8px 8px 0 8px;
  align-self: flex-end;
}
.wa-bubble__text {
  font-size: 0.75rem;
  line-height: 1.4;
  color: #303030;
  margin-bottom: 2px;
}
.wa-bubble__time {
  display: block;
  text-align: right;
  font-size: 0.5rem;
  color: #999;
  margin-top: 1px;
}

.star {
  font-size: 0.75rem;
}
</style>
