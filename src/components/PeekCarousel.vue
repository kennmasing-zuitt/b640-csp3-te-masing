<script setup>
    import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
    import { RouterLink } from "vue-router";
    import { formatPrice } from "../lib/money.js";
    import TinImage from "./TinImage.vue";

    // A hand-built "peek" carousel: a horizontal scroll-snap track, the centre slide at about 70% of
    // the track and a slice of its neighbours on each side. Two slides are cloned at both ends so the
    // loop is endless; after a scroll lands on a clone the track jumps (instantly) to the real slide.
    const props = defineProps({
        products: { type: Array, required: true },
    });

    const INTERVAL = 5000;
    const SETTLE_DELAY = 200;
    const NEW_BADGES = 3;

    const count = computed(() => props.products.length);
    const multi = computed(() => count.value > 1);
    const cloneCount = computed(() => (multi.value ? Math.min(2, count.value) : 0));

    // Real slides plus the clones at both ends. `real` is the index among the real products.
    const slides = computed(() => {
        const n = count.value;
        const k = cloneCount.value;
        const entry = (real, clone, key) => ({ product: props.products[real], real, clone, key });

        return [
            ...Array.from({ length: k }, (_, i) =>
                entry(n - k + i, true, `before-${props.products[n - k + i]._id}`),
            ),
            ...props.products.map((product, real) => entry(real, false, product._id)),
            ...Array.from({ length: k }, (_, i) =>
                entry(i, true, `after-${props.products[i]._id}`),
            ),
        ];
    });

    const root = ref(null);
    const track = ref(null);
    const centre = ref(0); // index of the slide nearest the middle of the track, clones included
    const activeReal = computed(() => realOf(centre.value));

    const reduceMotion =
        typeof window !== "undefined" && window.matchMedia
            ? window.matchMedia("(prefers-reduced-motion: reduce)")
            : null;

    let timer = null;
    let settleTimer = null;
    let frame = 0;
    let stopped = false; // a visitor interaction stops auto-play for this page view
    let hovering = false;
    let focusInside = false;
    let touching = false;

    function realOf(dom) {
        const n = count.value;

        return (((dom - cloneCount.value) % n) + n) % n;
    }

    function isClone(dom) {
        return dom < cloneCount.value || dom >= cloneCount.value + count.value;
    }

    function slideEls() {
        return Array.from(track.value?.children ?? []);
    }

    function offsetFor(dom) {
        const el = track.value.children[dom];

        return el.offsetLeft + el.offsetWidth / 2 - track.value.clientWidth / 2;
    }

    function scrollToDom(dom, smooth) {
        if (!track.value?.children[dom]) {
            return;
        }

        track.value.scrollTo({
            left: offsetFor(dom),
            behavior: smooth && !reduceMotion?.matches ? "smooth" : "auto",
        });
    }

    function measureCentre() {
        const el = track.value;

        if (!el) {
            return;
        }

        const middle = el.scrollLeft + el.clientWidth / 2;
        let best = 0;
        let bestDistance = Infinity;

        slideEls().forEach((slide, dom) => {
            const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);

            if (distance < bestDistance) {
                best = dom;
                bestDistance = distance;
            }
        });

        centre.value = best;
    }

    // Landed on a clone: put the track on the identical real slide, without animation.
    function settle() {
        clearTimeout(settleTimer);

        if (touching || !track.value) {
            return;
        }

        measureCentre();

        if (multi.value && isClone(centre.value)) {
            const target = realOf(centre.value) + cloneCount.value;

            scrollToDom(target, false);
            centre.value = target;
        }
    }

    function onScroll() {
        if (!frame) {
            frame = requestAnimationFrame(() => {
                frame = 0;
                measureCentre();
            });
        }

        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, SETTLE_DELAY);
    }

    function step(delta) {
        settle();
        scrollToDom(centre.value + delta, true);
    }

    function stopAutoplay() {
        stopped = true;
        syncTimer();
    }

    function previous() {
        stopAutoplay();
        step(-1);
    }

    function next() {
        stopAutoplay();
        step(1);
    }

    function goTo(real) {
        stopAutoplay();
        settle();
        scrollToDom(real + cloneCount.value, true);
    }

    // Slides that are not in the middle are `inert`, so a click on a neighbour lands on the track:
    // find the slide under the pointer and centre it. Its Details link is never followed.
    function onTrackClick(event) {
        stopAutoplay();

        const hit = slideEls().findIndex((slide) => {
            const rect = slide.getBoundingClientRect();

            return event.clientX >= rect.left && event.clientX <= rect.right;
        });

        if (hit !== -1 && hit !== centre.value) {
            settle();
            scrollToDom(hit, true);
        }
    }

    function onTouchStart() {
        touching = true;
        stopAutoplay();
    }

    function onTouchEnd() {
        touching = false;
        clearTimeout(settleTimer);
        settleTimer = setTimeout(settle, SETTLE_DELAY);
    }

    function onWheel(event) {
        // A sideways wheel or trackpad swipe scrolls the track; a vertical one scrolls the page.
        if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            stopAutoplay();
        }
    }

    function tick() {
        if (document.hidden) {
            return;
        }

        step(1);
    }

    function syncTimer() {
        clearInterval(timer);
        timer = null;

        const canPlay =
            multi.value &&
            !stopped &&
            !hovering &&
            !focusInside &&
            !document.hidden &&
            !reduceMotion?.matches;

        if (canPlay) {
            timer = setInterval(tick, INTERVAL);
        }
    }

    function onMouseEnter() {
        hovering = true;
        syncTimer();
    }

    function onMouseLeave() {
        hovering = false;
        syncTimer();
    }

    function onFocusIn() {
        focusInside = true;
        syncTimer();
    }

    function onFocusOut(event) {
        if (root.value?.contains(event.relatedTarget)) {
            return;
        }

        focusInside = false;
        syncTimer();
    }

    function onResize() {
        if (track.value?.children[centre.value]) {
            scrollToDom(centre.value, false);
        }
    }

    onMounted(async () => {
        await nextTick();

        if (multi.value) {
            scrollToDom(cloneCount.value, false);
            centre.value = cloneCount.value;
        }

        track.value?.addEventListener("scrollend", settle);
        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", syncTimer);
        reduceMotion?.addEventListener("change", syncTimer);
        syncTimer();
    });

    onBeforeUnmount(() => {
        clearInterval(timer);
        clearTimeout(settleTimer);
        cancelAnimationFrame(frame);
        track.value?.removeEventListener("scrollend", settle);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", syncTimer);
        reduceMotion?.removeEventListener("change", syncTimer);
    });
</script>

<template>
    <section
        ref="root"
        class="cm-peek"
        :aria-roledescription="multi ? 'carousel' : null"
        aria-label="Featured Products"
        @mouseenter="onMouseEnter"
        @mouseleave="onMouseLeave"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
    >
        <div class="cm-peek-stage">
            <div
                ref="track"
                class="cm-peek-track"
                :class="{ 'cm-peek-single': !multi }"
                tabindex="-1"
                @scroll.passive="onScroll"
                @click="onTrackClick"
                @touchstart.passive="onTouchStart"
                @touchend.passive="onTouchEnd"
                @touchcancel.passive="onTouchEnd"
                @wheel.passive="onWheel"
            >
                <div
                    v-for="(slide, dom) in slides"
                    :key="slide.key"
                    class="cm-peek-slide"
                    :class="{ 'is-active': !multi || slide.real === activeReal }"
                    :role="slide.clone ? null : 'group'"
                    :aria-roledescription="slide.clone ? null : 'slide'"
                    :aria-label="slide.clone ? null : `${slide.real + 1} of ${count}`"
                    :aria-hidden="slide.clone ? 'true' : null"
                    :inert="multi && (slide.clone || slide.real !== activeReal)"
                    :data-dom="dom"
                >
                    <article class="cm-peek-panel">
                        <div class="cm-peek-well"><TinImage :name="slide.product.name" /></div>
                        <div class="cm-peek-text">
                            <span v-if="slide.real < NEW_BADGES" class="cm-peek-badge">New</span>
                            <h2 class="cm-peek-name">{{ slide.product.name }}</h2>
                            <p class="cm-peek-description">{{ slide.product.description }}</p>
                            <p class="cm-peek-price">{{ formatPrice(slide.product.price) }}</p>
                            <RouterLink
                                class="btn btn-secondary cm-peek-details"
                                :to="{ name: 'Product', params: { productId: slide.product._id } }"
                                >Details</RouterLink
                            >
                        </div>
                    </article>
                </div>
            </div>
            <template v-if="multi">
                <button type="button" class="cm-peek-arrow cm-peek-prev" @click="previous">
                    <i class="bi bi-chevron-left" aria-hidden="true"></i>
                    <span class="visually-hidden">Previous</span>
                </button>
                <button type="button" class="cm-peek-arrow cm-peek-next" @click="next">
                    <i class="bi bi-chevron-right" aria-hidden="true"></i>
                    <span class="visually-hidden">Next</span>
                </button>
            </template>
        </div>
        <div v-if="multi" class="cm-peek-dots">
            <button
                v-for="(product, real) in products"
                :key="product._id"
                type="button"
                class="cm-peek-dot"
                :class="{ 'is-active': real === activeReal }"
                :aria-label="`Slide ${real + 1}`"
                :aria-current="real === activeReal ? 'true' : null"
                @click="goTo(real)"
            ></button>
        </div>
    </section>
</template>
