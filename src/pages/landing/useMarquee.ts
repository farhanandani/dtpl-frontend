import { useEffect, useRef, useState } from "react";
import type { FocusEvent, MouseEvent, PointerEvent } from "react";

// Kecepatan geser otomatis (px per detik).
const SPEED = 40;
// Geseran mouse sejauh ini baru dianggap drag, bukan klik.
const DRAG_THRESHOLD = 5;
// Jeda sebelum jalan sendiri lagi setelah digeser manual (biar momentum swipe selesai).
const RESUME_DELAY_MS = 2000;

// Marquee yang berjalan sendiri sekaligus bisa digeser: swipe di HP dan trackpad
// memakai scroll bawaan browser (scrollbar disembunyikan lewat CSS .ph-marquee),
// drag mouse ditangani di sini. Berhenti selama di-hover, difokus, atau digeser. Isi track harus dua salinan daftar yang sama,
// supaya posisi bisa dilompatkan setengah lebar tanpa terlihat.
export function useMarquee(itemCount: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const state = useRef({
    hover: false,
    focus: false,
    touch: false,
    pointerDown: false,
    moved: false,
    startX: 0,
    startScroll: 0,
    pos: 0,
    last: 0,
    resumeAt: 0,
  });

  // Ujung kiri hanya dilompati kalau pengguna sendiri yang menggeser: geseran otomatis
  // sesekali menyentuh 0 saat berputar, dan itu tidak boleh dianggap mentok.
  const userInteracting = () => {
    const s = state.current;
    return s.hover || s.touch || s.pointerDown || performance.now() < s.resumeAt;
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || itemCount === 0) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = state.current;
    // Mulai 1px dari ujung: di posisi 0 tepat, swipe/trackpad ke kanan tidak memicu event
    // scroll, jadi onScroll tidak pernah sempat melompat ke salinan kedua.
    if (el.scrollLeft === 0) el.scrollLeft = 1;
    s.pos = el.scrollLeft;
    s.last = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const dt = Math.min(now - s.last, 100) / 1000;
      s.last = now;
      const half = el.scrollWidth / 2;
      const paused = reduceMotion || s.hover || s.focus || s.touch || s.pointerDown || now < s.resumeAt;
      if (paused || half <= 0) {
        // Ikuti posisi yang digeser pengguna, supaya jalan lagi dari situ.
        s.pos = el.scrollLeft;
      } else {
        // Posisi disimpan pecahan di sini: scrollLeft bisa dibulatkan browser dan
        // geseran kecil per frame akan hilang kalau dibaca ulang dari sana.
        s.pos += SPEED * dt;
        if (s.pos >= half) s.pos -= half;
        el.scrollLeft = s.pos;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [itemCount]);

  // Swipe dan trackpad: lompat setengah lebar di kedua ujung supaya tidak pernah mentok.
  // Kedua salinan identik, jadi lompatannya tidak terlihat.
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const half = el.scrollWidth / 2;
    if (half <= 0) return;
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
    } else if (el.scrollLeft <= 0 && userInteracting()) {
      el.scrollLeft += half;
    }
  };

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") state.current.hover = true;
  };

  const onPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") state.current.hover = false;
  };

  // Sentuhan memakai scroll bawaan; mouse digeser manual di sini.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const s = state.current;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    s.pointerDown = true;
    s.moved = false;
    s.startX = event.clientX;
    s.startScroll = el.scrollLeft;
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const s = state.current;
    if (!el || !s.pointerDown) return;
    const dx = event.clientX - s.startX;
    if (!s.moved && Math.abs(dx) > DRAG_THRESHOLD) {
      s.moved = true;
      setIsDragging(true);
      // Baru ditangkap setelah benar-benar drag; kalau sejak awal, klik biasa ke kartu ikut hilang.
      el.setPointerCapture(event.pointerId);
    }
    if (!s.moved) return;
    // Hitung berputar di [1, half) sendiri: kalau dibiarkan negatif, browser memotongnya
    // ke 0 dan drag ke kanan mentok di awal daftar.
    const half = el.scrollWidth / 2;
    const target = s.startScroll - dx;
    el.scrollLeft = half > 0 ? ((((target - 1) % half) + half) % half) + 1 : target;
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    const s = state.current;
    if (event.pointerType !== "mouse" || !s.pointerDown) return;
    s.pointerDown = false;
    s.resumeAt = performance.now() + RESUME_DELAY_MS;
    setIsDragging(false);
  };

  // Sentuhan dilacak lewat touch event, bukan pointer: begitu browser mengambil alih
  // swipe, pointer langsung "cancel" padahal jari masih menempel.
  const onTouchStart = () => {
    state.current.touch = true;
  };

  const onTouchEnd = () => {
    state.current.touch = false;
    state.current.resumeAt = performance.now() + RESUME_DELAY_MS;
  };

  // Habis drag, browser tetap mengirim klik ke kartu di bawah kursor: batalkan.
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!state.current.moved) return;
    state.current.moved = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onFocus = () => {
    state.current.focus = true;
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) state.current.focus = false;
  };

  return {
    marqueeRef: ref,
    isDragging,
    marqueeHandlers: {
      onScroll,
      onPointerEnter,
      onPointerLeave,
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onTouchStart,
      onTouchEnd,
      onTouchCancel: onTouchEnd,
      onClickCapture,
      onFocus,
      onBlur,
      // Cegah browser menyeret gambar/tautan sebagai file saat drag.
      onDragStart: (event: MouseEvent<HTMLDivElement>) => event.preventDefault(),
    },
  };
}
